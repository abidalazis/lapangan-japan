// ============================================================
// Closures.gs — Penutupan lapangan / sesi
// ============================================================

/**
 * Tambah penutupan slot (Admin only).
 * Jika ada booking BOOKED di slot yang hendak ditutup, tampilkan peringatan
 * dan batalkan operasi (Admin harus menangani booking tersebut lebih dulu).
 */
function addClosure(token, params) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const username = requireAdmin(token);
    const { date, court, session, reason } = params;
    if (!date || !court || !session) return { ok: false, error: 'Data penutupan tidak lengkap.' };

    // Periksa booking aktif (termasuk booking bulanan) di slot yang hendak ditutup
    const bookings = readBookings();
    const monthlyBookings = readMonthlyBookings();
    const affectedBookings = bookings.filter(b =>
      b.date === date &&
      (b.status === STATUS.PENDING || b.status === STATUS.BOOKED) &&
      (court === COURT.ALL || b.court === court) &&
      (session === SESSION.ALL || b.session === session)
    );

    const courtsToCheck   = court === COURT.ALL ? [COURT.COURT_1, COURT.COURT_2] : [court];
    const sessionsToCheck = session === SESSION.ALL ? [SESSION.MORNING, SESSION.AFTERNOON, SESSION.NIGHT] : [session];
    courtsToCheck.forEach(c => {
      sessionsToCheck.forEach(s => {
        const mb = getActiveMonthlyForSlot(monthlyBookings, date, c, s);
        if (mb) {
          affectedBookings.push({
            id: mb.id, name: mb.name + ' (Bulanan)', status: STATUS.BOOKED,
            court: c, session: s,
          });
        }
      });
    });

    if (affectedBookings.length > 0) {
      return {
        ok: false,
        error: `Masih ada ${affectedBookings.length} booking aktif pada slot yang hendak ditutup. ` +
               `Selesaikan booking tersebut terlebih dahulu sebelum menutup slot.`,
        affectedBookings: affectedBookings.map(b => ({
          id: b.id, name: b.name, status: b.status,
          courtLabel: COURT_LABEL[b.court], sessionLabel: SESSION_LABEL[b.session],
        })),
      };
    }

    const id  = generateId('CL');
    const now = nowJakarta();
    getSheet(SHEET.CLOSURES).appendRow([
      id, date, court, session, reason || '', STATUS.ACTIVE, now, username,
    ]);

    logActivity(username, 'ADD_CLOSURE', id, `Tutup ${court} ${session} ${date}: ${reason || '-'}`);
    return { ok: true, closureId: id };
  } catch(err) {
    return { ok: false, error: err.message };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Buka kembali slot / hapus penutupan (Admin only).
 */
function removeClosure(token, closureId) {
  try {
    const username = requireAdmin(token);
    const sheet = getSheet(SHEET.CLOSURES);
    const data  = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][CL.ID]) === String(closureId)) {
        sheet.getRange(i + 1, CL.STATUS + 1).setValue(STATUS.INACTIVE);
        logActivity(username, 'REMOVE_CLOSURE', closureId, 'Buka kembali slot');
        return { ok: true };
      }
    }
    return { ok: false, error: 'Penutupan tidak ditemukan.' };
  } catch(err) {
    return { ok: false, error: err.message };
  }
}

/** Daftar penutupan aktif (Admin). */
function getClosures(token) {
  try {
    requireAdmin(token);
    const closures = readClosures()
      .filter(c => c.status === STATUS.ACTIVE)
      .map(c => ({
        ...c,
        courtLabel:   c.court === COURT.ALL ? 'Semua Lapangan' : (COURT_LABEL[c.court] || c.court),
        sessionLabel: c.session === SESSION.ALL ? 'Semua Sesi' : (SESSION_LABEL[c.session] || c.session),
      }));
    return { ok: true, data: closures };
  } catch(err) {
    return { ok: false, error: err.message };
  }
}

