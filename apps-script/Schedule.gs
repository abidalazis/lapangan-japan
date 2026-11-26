// ============================================================
// Schedule.gs — Logika jadwal, slot, dan dashboard
// ============================================================

// ── Kolom Bookings ───────────────────────────────────────────
// 0  booking_id
// 1  source
// 2  monthly_booking_id
// 3  customer_name
// 4  public_name
// 5  phone
// 6  booking_date  (YYYY-MM-DD)
// 7  court
// 8  session
// 9  status
// 10 notes
// 11 created_at
// 12 updated_at
// 13 decided_at
// 14 decided_by

const BK = {
  ID:         0, SOURCE: 1, MONTHLY_ID: 2, CUST_NAME: 3,
  PUB_NAME:   4, PHONE: 5, DATE: 6, COURT: 7, SESSION: 8,
  STATUS:     9, NOTES: 10, CREATED: 11, UPDATED: 12,
  DECIDED_AT: 13, DECIDED_BY: 14,
};

// ── Kolom Closures ───────────────────────────────────────────
// 0 closure_id  1 closure_date  2 court  3 session  4 reason
// 5 status  6 created_at  7 created_by

const CL = { ID:0, DATE:1, COURT:2, SESSION:3, REASON:4, STATUS:5, CREATED:6, BY:7 };

// ── Helpers ──────────────────────────────────────────────────

function formatCellDate(val) {
  if (val instanceof Date) return Utilities.formatDate(val, 'Asia/Jakarta', 'yyyy-MM-dd');
  return String(val == null ? '' : val);
}

function formatCellDateTime(val) {
  if (val instanceof Date) return Utilities.formatDate(val, 'Asia/Jakarta', "yyyy-MM-dd'T'HH:mm:ss");
  return String(val == null ? '' : val);
}

function readBookings() {
  const sheet = getSheet(SHEET.BOOKINGS);
  if (!sheet) return [];
  const data  = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  return data.slice(1).map(r => ({
    id:          String(r[BK.ID] || ''),
    source:      String(r[BK.SOURCE] || ''),
    monthlyId:   String(r[BK.MONTHLY_ID] || ''),
    name:        String(r[BK.CUST_NAME] || ''),
    publicName:  String(r[BK.PUB_NAME] || ''),
    phone:       String(r[BK.PHONE] || ''),
    date:        formatCellDate(r[BK.DATE]),
    court:       String(r[BK.COURT] || ''),
    session:     String(r[BK.SESSION] || ''),
    status:      String(r[BK.STATUS] || ''),
    notes:       String(r[BK.NOTES] || ''),
    createdAt:   formatCellDateTime(r[BK.CREATED]),
    updatedAt:   formatCellDateTime(r[BK.UPDATED]),
    decidedAt:   formatCellDateTime(r[BK.DECIDED_AT]),
    decidedBy:   String(r[BK.DECIDED_BY] || ''),
  }));
}

function readClosures() {
  const sheet = getSheet(SHEET.CLOSURES);
  if (!sheet) return [];
  const data  = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  return data.slice(1).map(r => ({
    id:      String(r[CL.ID] || ''),
    date:    formatCellDate(r[CL.DATE]),
    court:   String(r[CL.COURT] || ''),
    session: String(r[CL.SESSION] || ''),
    reason:  String(r[CL.REASON] || ''),
    status:  String(r[CL.STATUS] || ''),
  }));
}

/** Cari baris booking di sheet berdasarkan booking_id, return nomor baris (1-indexed) atau -1. */
function findBookingRow(bookingId) {
  const sheet = getSheet(SHEET.BOOKINGS);
  const col   = sheet.getRange(1, BK.ID + 1, sheet.getLastRow(), 1).getValues();
  for (let i = 1; i < col.length; i++) {
    if (String(col[i][0]) === String(bookingId)) return i + 1;
  }
  return -1;
}

/** Update satu baris booking. */
function updateBookingRow(rowNum, fields) {
  const sheet = getSheet(SHEET.BOOKINGS);
  Object.entries(fields).forEach(([colIdx, val]) => {
    sheet.getRange(rowNum, Number(colIdx) + 1).setValue(val);
  });
}

/** Apakah slot dikunci? */
function isSlotLocked(bookings, closures, date, court, session) {
  const activeBooking = bookings.find(b =>
    b.date === date && b.court === court && b.session === session &&
    (b.status === STATUS.PENDING || b.status === STATUS.BOOKED)
  );
  if (activeBooking) return { locked: true, reason: activeBooking.status, booking: activeBooking };

  const activeClosure = closures.find(c =>
    c.status === STATUS.ACTIVE &&
    c.date === date &&
    (c.court === court || c.court === COURT.ALL) &&
    (c.session === session || c.session === SESSION.ALL)
  );
  if (activeClosure) return { locked: true, reason: 'CLOSED', closure: activeClosure };

  return { locked: false };
}

// ── Public API ───────────────────────────────────────────────

/**
 * Ambil data jadwal untuk satu tanggal (publik).
 * Tidak mengembalikan data sensitif (nomor HP pelanggan).
 */
function getScheduleForDate(dateStr) {
  try {
    const bookings = readBookings();
    const closures = readClosures();
    const courts   = [COURT.COURT_1, COURT.COURT_2];
    const sessions = [SESSION.MORNING, SESSION.AFTERNOON, SESSION.NIGHT];
    const slots = [];

    courts.forEach(court => {
      sessions.forEach(session => {
        const activeBooking = bookings.find(b =>
          b.date === dateStr && b.court === court && b.session === session &&
          (b.status === STATUS.PENDING || b.status === STATUS.BOOKED)
        );
        const activeClosure = closures.find(c =>
          c.status === STATUS.ACTIVE &&
          c.date === dateStr &&
          (c.court === court || c.court === COURT.ALL) &&
          (c.session === session || c.session === SESSION.ALL)
        );

        let status = 'AVAILABLE';
        let publicName = '';
        let closureReason = '';

        if (activeClosure) {
          status = 'CLOSED';
          closureReason = activeClosure.reason || '';
        } else if (activeBooking) {
          status = activeBooking.status; // PENDING atau BOOKED
          if (activeBooking.status === STATUS.BOOKED) {
            publicName = activeBooking.publicName || activeBooking.name;
          }
        }

        slots.push({
          date:          dateStr,
          court,
          courtLabel:    COURT_LABEL[court],
          session,
          sessionLabel:  SESSION_LABEL[session],
          status,
          publicName,
          closureReason,
        });
      });
    });

    return { ok: true, date: dateStr, slots };
  } catch(err) {
    return { ok: false, error: err.message };
  }
}

/**
 * Ambil data jadwal untuk range tanggal (admin view).
 */
function getScheduleForDateAdmin(token, dateStr) {
  try {
    requireAdmin(token);
    const bookings = readBookings();
    const closures = readClosures();
    const courts   = [COURT.COURT_1, COURT.COURT_2];
    const sessions = [SESSION.MORNING, SESSION.AFTERNOON, SESSION.NIGHT];
    const slots = [];

    courts.forEach(court => {
      sessions.forEach(session => {
        const activeBooking = bookings.find(b =>
          b.date === dateStr && b.court === court && b.session === session &&
          (b.status === STATUS.PENDING || b.status === STATUS.BOOKED)
        );
        const activeClosure = closures.find(c =>
          c.status === STATUS.ACTIVE &&
          c.date === dateStr &&
          (c.court === court || c.court === COURT.ALL) &&
          (c.session === session || c.session === SESSION.ALL)
        );

        let status = 'AVAILABLE';
        let publicName = '';
        let bookingData = null;
        let closureData = null;

        if (activeClosure) {
          status = 'CLOSED';
          closureData = { id: activeClosure.id, reason: activeClosure.reason };
        } else if (activeBooking) {
          status = activeBooking.status;
          publicName = activeBooking.publicName || activeBooking.name;
          // Admin boleh lihat detail lengkap
          bookingData = {
            id: activeBooking.id, name: activeBooking.name,
            publicName: activeBooking.publicName, phone: activeBooking.phone,
            source: activeBooking.source, notes: activeBooking.notes,
            createdAt: activeBooking.createdAt, monthlyId: activeBooking.monthlyId,
          };
        }

        slots.push({
          date:         dateStr,
          court, courtLabel: COURT_LABEL[court],
          session, sessionLabel: SESSION_LABEL[session],
          status, publicName, bookingData, closureData,
        });
      });
    });

    return { ok: true, date: dateStr, slots };
  } catch(err) {
    return { ok: false, error: err.message };
  }
}

/**
 * Dashboard summary untuk Admin.
 */
function getAdminDashboardSummary(token, dateStr) {
  try {
    requireAdmin(token);
    const today = dateStr || todayJakarta();
    const bookings = readBookings();
    const closures = readClosures();
    const courts   = [COURT.COURT_1, COURT.COURT_2];
    const sessions = [SESSION.MORNING, SESSION.AFTERNOON, SESSION.NIGHT];
    const totalSlots = courts.length * sessions.length;

    let available=0, pending=0, booked=0, closed=0;

    courts.forEach(court => {
      sessions.forEach(session => {
        const lock = isSlotLocked(bookings, closures, today, court, session);
        if (!lock.locked) { available++; return; }
        if (lock.reason === STATUS.PENDING)  { pending++; return; }
        if (lock.reason === STATUS.BOOKED)   { booked++;  return; }
        if (lock.reason === 'CLOSED')        { closed++;  return; }
        available++;
      });
    });

    const pendingList = bookings
      .filter(b => b.status === STATUS.PENDING)
      .sort((a,b) => String(a.createdAt).localeCompare(String(b.createdAt)))
      .map(b => ({
        id: b.id, name: b.name, publicName: b.publicName,
        date: b.date, court: b.court, courtLabel: COURT_LABEL[b.court],
        session: b.session, sessionLabel: SESSION_LABEL[b.session],
        phone: b.phone, notes: b.notes, createdAt: b.createdAt,
      }));

    return { ok: true, date: today, available, pending, booked, closed, pendingList };
  } catch(err) {
    return { ok: false, error: err.message };
  }
}

