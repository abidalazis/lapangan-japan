// ============================================================
// MonthlyBookings.gs — Booking bulanan
// ============================================================

// Kolom MonthlyBookings:
// 0 monthly_booking_id  1 customer_name  2 public_name  3 phone
// 4 court  5 weekday (0=Minggu)  6 session  7 month  8 year
// 9 notes  10 status  11 created_at  12 updated_at

const MB = {
  ID:0, CUST:1, PUB:2, PHONE:3, COURT:4, WEEKDAY:5,
  SESSION:6, MONTH:7, YEAR:8, NOTES:9, STATUS:10,
  CREATED:11, UPDATED:12,
};

function readMonthlyBookings() {
  const sheet = getSheet(SHEET.MONTHLY_BOOKINGS);
  if (!sheet) return [];
  const data  = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  return data.slice(1).map(r => ({
    id:         String(r[MB.ID] || ''),
    name:       String(r[MB.CUST] || ''),
    publicName: String(r[MB.PUB] || ''),
    phone:      String(r[MB.PHONE] || ''),
    court:      String(r[MB.COURT] || ''),
    weekday:    Number(r[MB.WEEKDAY]),
    session:    String(r[MB.SESSION] || ''),
    month:      Number(r[MB.MONTH]),
    year:       Number(r[MB.YEAR]),
    notes:      String(r[MB.NOTES] || ''),
    status:     String(r[MB.STATUS] || ''),
    createdAt:  formatCellDateTime(r[MB.CREATED]),
    updatedAt:  formatCellDateTime(r[MB.UPDATED]),
  }));
}

/** Hitung semua tanggal dalam bulan/tahun tertentu yang jatuh pada weekday tertentu. */
function getDatesForWeekdayInMonth(weekday, month, year) {
  const dates = [];
  const d = new Date(year, month - 1, 1);
  while (d.getMonth() === month - 1) {
    if (d.getDay() === weekday) {
      dates.push(Utilities.formatDate(d, 'Asia/Jakarta', 'yyyy-MM-dd'));
    }
    d.setDate(d.getDate() + 1);
  }
  return dates;
}

/**
 * Buat booking bulanan berkelanjutan (Admin only).
 * Otomatis berlaku mulai bulan & tahun yang dipilih dan terus berlanjut
 * ke bulan-bulan berikutnya sampai dihapus Admin.
 */
function createMonthlyBooking(token, params) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const username = requireAdmin(token);
    const { name, publicName, phone, court, weekday, session, month, year, notes } = params;

    if (!name || court === undefined || weekday === undefined || !session || !month || !year) {
      return { ok: false, error: 'Data tidak lengkap.' };
    }
    if (!Object.values(COURT).includes(court) || court === COURT.ALL) return { ok: false, error: 'Lapangan tidak valid.' };
    if (!Object.values(SESSION).includes(session) || session === SESSION.ALL) return { ok: false, error: 'Sesi tidak valid.' };
    const wd = Number(weekday);
    const m  = Number(month);
    const y  = Number(year);
    if (wd < 0 || wd > 6) return { ok: false, error: 'Hari rutin tidak valid.' };

    // Cek bentrok dengan booking bulanan aktif lain pada kombinasi lapangan + hari + sesi yang sama
    const existingMonthly = readMonthlyBookings().filter(mb =>
      mb.status === STATUS.ACTIVE &&
      mb.court === court &&
      mb.weekday === wd &&
      mb.session === session
    );
    if (existingMonthly.length > 0) {
      const ex = existingMonthly[0];
      return {
        ok: false,
        error: `Slot ${COURT_LABEL[court]} ${SESSION_LABEL[session]} setiap ${WEEKDAY_ID[wd]} sudah dipakai booking bulanan atas nama ${ex.publicName || ex.name} (mulai ${ex.month}/${ex.year}).`,
      };
    }

    // Cek bentrok dengan booking reguler atau penutupan yang sudah ada mulai bulan/tahun tersebut ke depan
    const startStr = y + '-' + String(m).padStart(2, '0') + '-01';
    const bookings = readBookings();
    const closures = readClosures();
    const conflictDates = [];

    bookings.forEach(b => {
      if ((b.status === STATUS.PENDING || b.status === STATUS.BOOKED) &&
          b.court === court && b.session === session && b.date >= startStr) {
        const p = b.date.split('-').map(Number);
        const bd = new Date(p[0], p[1] - 1, p[2]);
        if (bd.getDay() === wd) conflictDates.push(b.date);
      }
    });

    closures.forEach(c => {
      if (c.status === STATUS.ACTIVE &&
          (c.court === court || c.court === COURT.ALL) &&
          (c.session === session || c.session === SESSION.ALL) &&
          c.date >= startStr) {
        const p = c.date.split('-').map(Number);
        const cd = new Date(p[0], p[1] - 1, p[2]);
        if (cd.getDay() === wd && conflictDates.indexOf(c.date) < 0) conflictDates.push(c.date);
      }
    });

    if (conflictDates.length > 0) {
      conflictDates.sort();
      return {
        ok: false,
        error: 'Terdapat bentrok pada tanggal berikut: ' + conflictDates.join(', ') + '. Tidak ada booking yang dibuat.',
        conflictDates,
      };
    }

    // Simpan induk MonthlyBooking (jadwal ke depan diselesaikan otomatis dari data ini)
    const mbId = generateId('MB');
    const now  = nowJakarta();
    getSheet(SHEET.MONTHLY_BOOKINGS).appendRow([
      mbId, name, publicName || name,
      phone ? String(phone).replace(/\D/g,'') : '',
      court, wd, session, m, y,
      notes || '', STATUS.ACTIVE, now, now,
    ]);

    const dates = getDatesForWeekdayInMonth(wd, m, y);
    logActivity(username, 'MONTHLY_BOOKING', mbId, `Booking bulanan berkelanjutan ${name} ${COURT_LABEL[court]} ${SESSION_LABEL[session]} ${WEEKDAY_ID[wd]} mulai ${m}/${y}`);
    return { ok: true, monthlyBookingId: mbId, dates };
  } catch(err) {
    return { ok: false, error: err.message };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Hapus booking bulanan beserta seluruh slot yang dihasilkan.
 */
function deleteMonthlyBooking(token, monthlyBookingId) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const username = requireAdmin(token);

    // Soft delete induk
    const mbSheet = getSheet(SHEET.MONTHLY_BOOKINGS);
    const mbData  = mbSheet.getDataRange().getValues();
    for (let i = 1; i < mbData.length; i++) {
      if (String(mbData[i][MB.ID]) === String(monthlyBookingId)) {
        mbSheet.getRange(i + 1, MB.STATUS + 1).setValue(STATUS.INACTIVE);
        mbSheet.getRange(i + 1, MB.UPDATED + 1).setValue(nowJakarta());
        break;
      }
    }

    // Soft delete semua booking terkait
    const bkSheet = getSheet(SHEET.BOOKINGS);
    const bkData  = bkSheet.getDataRange().getValues();
    const now = nowJakarta();
    for (let i = 1; i < bkData.length; i++) {
      if (String(bkData[i][BK.MONTHLY_ID]) === String(monthlyBookingId) &&
          (bkData[i][BK.STATUS] === STATUS.BOOKED || bkData[i][BK.STATUS] === STATUS.PENDING)) {
        bkSheet.getRange(i + 1, BK.STATUS  + 1).setValue(STATUS.CANCELLED);
        bkSheet.getRange(i + 1, BK.UPDATED + 1).setValue(now);
        bkSheet.getRange(i + 1, BK.DECIDED_AT + 1).setValue(now);
        bkSheet.getRange(i + 1, BK.DECIDED_BY + 1).setValue(username);
      }
    }

    logActivity(username, 'DELETE_MONTHLY_BOOKING', monthlyBookingId, 'Hapus booking bulanan');
    return { ok: true };
  } catch(err) {
    return { ok: false, error: err.message };
  } finally {
    lock.releaseLock();
  }
}

/** Daftar semua booking bulanan aktif (Admin). */
function getMonthlyBookings(token) {
  try {
    requireAdmin(token);
    const list = readMonthlyBookings()
      .filter(mb => mb.status === STATUS.ACTIVE)
      .map(mb => ({
        ...mb,
        courtLabel:   COURT_LABEL[mb.court],
        sessionLabel: SESSION_LABEL[mb.session],
        weekdayLabel: WEEKDAY_ID[mb.weekday],
      }));
    return { ok: true, data: list };
  } catch(err) {
    return { ok: false, error: err.message };
  }
}

