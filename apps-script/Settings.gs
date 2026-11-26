// ============================================================
// Settings.gs — Pengaturan aplikasi
// ============================================================

// ── Kolom Settings ───────────────────────────────────────────
// Row format: [ key, value ]

function getSetting(key) {
  const sheet = getSheet(SHEET.SETTINGS);
  const data  = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === key) return data[i][1] ? String(data[i][1]) : '';
  }
  return '';
}

function setSetting(key, value) {
  const sheet = getSheet(SHEET.SETTINGS);
  const data  = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === key) {
      sheet.getRange(i + 1, 2).setValue(value);
      return;
    }
  }
  sheet.appendRow([key, value]);
}

// ── Public API ───────────────────────────────────────────────

/** Ambil semua pengaturan publik (aman untuk frontend). */
function getPublicSettings() {
  return {
    businessName:   getSetting('business_name')   || 'Lapangan Bulutangkis Japan',
    adminWhatsapp:  getSetting('admin_whatsapp')   || '',
    operatingDays:  getSetting('operating_days')   || '0,1,2,3,4,5,6',
    timezone:       getSetting('timezone')         || 'Asia/Jakarta',
  };
}

/** Ambil semua pengaturan (hanya untuk Admin). */
function getAllSettings(token) {
  requireAdmin(token);
  return {
    businessName:   getSetting('business_name')   || 'Lapangan Bulutangkis Japan',
    adminWhatsapp:  getSetting('admin_whatsapp')   || '',
    operatingDays:  getSetting('operating_days')   || '0,1,2,3,4,5,6',
    timezone:       getSetting('timezone')         || 'Asia/Jakarta',
  };
}

/** Simpan pengaturan (Admin). */
function saveSettings(token, settings) {
  try {
    const username = requireAdmin(token);
    if (settings.businessName !== undefined)  setSetting('business_name',   settings.businessName);
    if (settings.adminWhatsapp !== undefined)  setSetting('admin_whatsapp',  settings.adminWhatsapp);
    if (settings.operatingDays !== undefined)  setSetting('operating_days',  settings.operatingDays);
    logActivity(username, 'SAVE_SETTINGS', '', 'Pengaturan diperbarui');
    return { ok: true };
  } catch(err) {
    return { ok: false, error: err.message };
  }
}

/** Hanya memperbarui nomor WhatsApp Admin. */
function updateAdminWhatsapp(token, number) {
  try {
    const username = requireAdmin(token);
    const clean = String(number).replace(/\D/g, '');
    if (!clean) return { ok: false, error: 'Nomor WhatsApp tidak valid.' };
    setSetting('admin_whatsapp', clean);
    logActivity(username, 'UPDATE_WHATSAPP', '', 'Nomor WhatsApp diperbarui ke ' + clean);
    return { ok: true };
  } catch(err) {
    return { ok: false, error: err.message };
  }
}

