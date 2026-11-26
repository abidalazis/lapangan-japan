// ============================================================
// Bookings.gs — CRUD booking (pelanggan & admin)
// ============================================================

// ── Booking pelanggan ────────────────────────────────────────

/**
 * Buat pengajuan booking dari pelanggan (status PENDING).
 */
function createCustomerBooking(params) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    // Validasi input
    const { name, phone, date, court, session, notes } = params;
    if (!name || !phone || !date || !court || !session) {
      return { ok: false, error: 'Semua data wajib diisi.' };
    }

    // Validasi tanggal: harus bulan berjalan dan belum lewat
    const today  = todayJakarta();
    const todayD = new Date(today);
    const bookD  = new Date(date);
    const tMonth = today.substring(0,7);
    const bMonth = date.substring(0,7);
    if (bookD < todayD)       return { ok: false, error: 'Tidak dapat memesan tanggal yang sudah lewat.' };
    if (bMonth !== tMonth)    return { ok: false, error: 'Pemesanan hanya untuk bulan kalender berjalan.' };

    // Validasi court & session
    if (!Object.values(COURT).includes(court) || court === COURT.ALL)       return { ok: false, error: 'Lapangan tidak valid.' };
    if (!Object.values(SESSION).includes(session) || session === SESSION.ALL) return { ok: false, error: 'Sesi tidak valid.' };

    // Validasi ketersediaan slot
    const bookings = readBookings();
    const closures = readClosures();
    const lockCheck = isSlotLocked(bookings, closures, date, court, session);
    if (lockCheck.locked) {
      return { ok: false, error: 'Slot sudah tidak tersedia. Silakan pilih slot lain.' };
    }

    // Bersihkan phone
    const cleanPhone = String(phone).replace(/\D/g, '');

    const id = generateId('BK');
    const now = nowJakarta();
    getSheet(SHEET.BOOKINGS).appendRow([
      id, SOURCE.CUSTOMER, '', name, name, cleanPhone,
      date, court, session, STATUS.PENDING,
      notes || '', now, now, '', '',
    ]);

    logActivity('CUSTOMER', 'CREATE_BOOKING', id, `${name} mengajukan ${COURT_LABEL[court]} ${SESSION_LABEL[session]} ${date}`);
    return { ok: true, bookingId: id };
  } catch(err) {
    return { ok: false, error: 'Terjadi kesalahan: ' + err.message };
  } finally {
    lock.releaseLock();
  }
}

// ── Admin: approve / reject ──────────────────────────────────

function approveBooking(token, bookingId) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const username = requireAdmin(token);
    const row = findBookingRow(bookingId);
    if (row < 0) return { ok: false, error: 'Booking tidak ditemukan.' };

    const sheet = getSheet(SHEET.BOOKINGS);
    const data  = sheet.getRange(row, 1, 1, 15).getValues()[0];
    if (data[BK.STATUS] !== STATUS.PENDING) {
      return { ok: false, error: 'Pengajuan sudah diproses sebelumnya (status: ' + data[BK.STATUS] + ').' };
    }

    // Cek ulang ketersediaan slot
    const date = data[BK.DATE] instanceof Date
      ? Utilities.formatDate(data[BK.DATE], 'Asia/Jakarta', 'yyyy-MM-dd')
      : String(data[BK.DATE]);
    const court = data[BK.COURT];
    const session = data[BK.SESSION];
    const bookings = readBookings();
    const closures = readClosures();
    const conflict = bookings.find(b =>
      b.id !== bookingId && b.date === date && b.court === court && b.session === session &&
      (b.status === STATUS.PENDING || b.status === STATUS.BOOKED)
    );
    if (conflict) return { ok: false, error: 'Slot bentrok dengan booking lain.' };

    const now = nowJakarta();
    updateBookingRow(row, {
      [BK.STATUS]:     STATUS.BOOKED,
      [BK.UPDATED]:    now,
      [BK.DECIDED_AT]: now,
      [BK.DECIDED_BY]: username,
    });

    logActivity(username, 'APPROVE_BOOKING', bookingId, `Setujui booking ${data[BK.CUST_NAME]}`);
    return { ok: true };
  } catch(err) {
    return { ok: false, error: err.message };
  } finally {
    lock.releaseLock();
  }
}

function rejectBooking(token, bookingId) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const username = requireAdmin(token);
    const row = findBookingRow(bookingId);
    if (row < 0) return { ok: false, error: 'Booking tidak ditemukan.' };

    const sheet = getSheet(SHEET.BOOKINGS);
    const data  = sheet.getRange(row, 1, 1, 15).getValues()[0];
    if (data[BK.STATUS] !== STATUS.PENDING) {
      return { ok: false, error: 'Pengajuan sudah diproses (status: ' + data[BK.STATUS] + ').' };
    }

    const now = nowJakarta();
    updateBookingRow(row, {
      [BK.STATUS]:     STATUS.REJECTED,
      [BK.UPDATED]:    now,
      [BK.DECIDED_AT]: now,
      [BK.DECIDED_BY]: username,
    });

    logActivity(username, 'REJECT_BOOKING', bookingId, `Tolak booking ${data[BK.CUST_NAME]}`);
    return { ok: true };
  } catch(err) {
    return { ok: false, error: err.message };
  } finally {
    lock.releaseLock();
  }
}

// ── Admin: booking manual ────────────────────────────────────

function createManualBooking(token, params) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const username = requireAdmin(token);
    const { name, publicName, phone, date, court, session, notes } = params;
    if (!name || !date || !court || !session) return { ok: false, error: 'Data tidak lengkap.' };

    if (!Object.values(COURT).includes(court) || court === COURT.ALL)       return { ok: false, error: 'Lapangan tidak valid.' };
    if (!Object.values(SESSION).includes(session) || session === SESSION.ALL) return { ok: false, error: 'Sesi tidak valid.' };

    const bookings = readBookings();
    const closures = readClosures();
    const lockCheck = isSlotLocked(bookings, closures, date, court, session);
    if (lockCheck.locked) return { ok: false, error: 'Slot sudah terisi atau ditutup.' };

    const id  = generateId('BK');
    const now = nowJakarta();
    getSheet(SHEET.BOOKINGS).appendRow([
      id, SOURCE.MANUAL, '', name, publicName || name,
      phone ? String(phone).replace(/\D/g,'') : '',
      date, court, session, STATUS.BOOKED,
      notes || '', now, now, now, username,
    ]);

    logActivity(username, 'MANUAL_BOOKING', id, `Manual booking ${name} ${COURT_LABEL[court]} ${SESSION_LABEL[session]} ${date}`);
    return { ok: true, bookingId: id };
  } catch(err) {
    return { ok: false, error: err.message };
  } finally {
    lock.releaseLock();
  }
}

// ── Admin: edit booking ──────────────────────────────────────

function editBooking(token, bookingId, fields) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const username = requireAdmin(token);
    const row = findBookingRow(bookingId);
    if (row < 0) return { ok: false, error: 'Booking tidak ditemukan.' };

    const sheet = getSheet(SHEET.BOOKINGS);
    const data  = sheet.getRange(row, 1, 1, 15).getValues()[0];
    const curStatus = data[BK.STATUS];
    if (curStatus === STATUS.REJECTED || curStatus === STATUS.CANCELLED) {
      return { ok: false, error: 'Booking dengan status ' + curStatus + ' tidak dapat diedit.' };
    }

    // Jika pindah slot, validasi slot baru
    const newDate    = fields.date    || (data[BK.DATE] instanceof Date ? Utilities.formatDate(data[BK.DATE],'Asia/Jakarta','yyyy-MM-dd') : String(data[BK.DATE]));
    const newCourt   = fields.court   || data[BK.COURT];
    const newSession = fields.session || data[BK.SESSION];
    const curDate    = data[BK.DATE] instanceof Date ? Utilities.formatDate(data[BK.DATE],'Asia/Jakarta','yyyy-MM-dd') : String(data[BK.DATE]);
    const slotChanged = (newDate !== curDate || newCourt !== data[BK.COURT] || newSession !== data[BK.SESSION]);

    if (slotChanged) {
      const bookings = readBookings();
      const closures = readClosures();
      const conflict = bookings.find(b =>
        b.id !== bookingId &&
        b.date === newDate && b.court === newCourt && b.session === newSession &&
        (b.status === STATUS.PENDING || b.status === STATUS.BOOKED)
      );
      if (conflict) return { ok: false, error: 'Slot tujuan sudah terisi.' };
      const lockCheck = isSlotLocked(bookings, closures, newDate, newCourt, newSession);
      if (lockCheck.locked && lockCheck.reason === 'CLOSED') {
        return { ok: false, error: 'Slot tujuan ditutup.' };
      }
    }

    const now = nowJakarta();
    const updates = {};
    if (fields.name       !== undefined) updates[BK.CUST_NAME] = fields.name;
    if (fields.publicName !== undefined) updates[BK.PUB_NAME]  = fields.publicName;
    if (fields.phone      !== undefined) updates[BK.PHONE]     = String(fields.phone).replace(/\D/g,'');
    if (fields.date       !== undefined) updates[BK.DATE]      = fields.date;
    if (fields.court      !== undefined) updates[BK.COURT]     = fields.court;
    if (fields.session    !== undefined) updates[BK.SESSION]   = fields.session;
    if (fields.notes      !== undefined) updates[BK.NOTES]     = fields.notes;
    updates[BK.UPDATED] = now;

    updateBookingRow(row, updates);
    logActivity(username, 'EDIT_BOOKING', bookingId, 'Edit booking ' + bookingId);
    return { ok: true };
  } catch(err) {
    return { ok: false, error: err.message };
  } finally {
    lock.releaseLock();
  }
}

// ── Admin: hapus booking ─────────────────────────────────────

function deleteBooking(token, bookingId) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const username = requireAdmin(token);
    const row = findBookingRow(bookingId);
    if (row < 0) return { ok: false, error: 'Booking tidak ditemukan.' };

    const sheet = getSheet(SHEET.BOOKINGS);
    const data  = sheet.getRange(row, 1, 1, 15).getValues()[0];

    // Soft delete: ubah status ke CANCELLED
    const now = nowJakarta();
    updateBookingRow(row, {
      [BK.STATUS]:     STATUS.CANCELLED,
      [BK.UPDATED]:    now,
      [BK.DECIDED_AT]: now,
      [BK.DECIDED_BY]: username,
    });

    logActivity(username, 'DELETE_BOOKING', bookingId, 'Hapus booking ' + data[BK.CUST_NAME]);
    return { ok: true };
  } catch(err) {
    return { ok: false, error: err.message };
  } finally {
    lock.releaseLock();
  }
}

// ── Admin: daftar pengajuan ──────────────────────────────────

function getPendingBookings(token) {
  try {
    requireAdmin(token);
    const bookings = readBookings();
    return {
      ok: true,
      data: bookings
        .filter(b => b.status === STATUS.PENDING)
        .sort((a,b) => String(a.createdAt).localeCompare(String(b.createdAt)))
        .map(b => ({
          id: b.id, name: b.name, publicName: b.publicName,
          phone: b.phone, date: b.date,
          court: b.court, courtLabel: COURT_LABEL[b.court],
          session: b.session, sessionLabel: SESSION_LABEL[b.session],
          notes: b.notes, createdAt: b.createdAt, source: b.source,
        }))
    };
  } catch(err) {
    return { ok: false, error: err.message };
  }
}

function getAllBookings(token) {
  try {
    requireAdmin(token);
    const bookings = readBookings();
    return {
      ok: true,
      data: bookings
        .filter(b => b.status !== STATUS.CANCELLED)
        .sort((a,b) => String(b.createdAt).localeCompare(String(a.createdAt)))
        .map(b => ({
          id: b.id, source: b.source, monthlyId: b.monthlyId,
          name: b.name, publicName: b.publicName, phone: b.phone,
          date: b.date, court: b.court, courtLabel: COURT_LABEL[b.court],
          session: b.session, sessionLabel: SESSION_LABEL[b.session],
          status: b.status, notes: b.notes,
          createdAt: b.createdAt, updatedAt: b.updatedAt,
          decidedAt: b.decidedAt, decidedBy: b.decidedBy,
        }))
    };
  } catch(err) {
    return { ok: false, error: err.message };
  }
}

