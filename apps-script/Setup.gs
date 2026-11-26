// ============================================================
// Setup.gs — Inisialisasi Google Sheets
// Jalankan fungsi setupSpreadsheet() SATU KALI dari Apps Script
// editor untuk membuat semua tab dan data awal.
// ============================================================

function setupSpreadsheet() {
  const ss = getSpreadsheet();
  _ensureSheet(ss, SHEET.BOOKINGS, [
    'booking_id','source','monthly_booking_id','customer_name','public_name',
    'phone','booking_date','court','session','status','notes',
    'created_at','updated_at','decided_at','decided_by'
  ]);
  _ensureSheet(ss, SHEET.MONTHLY_BOOKINGS, [
    'monthly_booking_id','customer_name','public_name','phone',
    'court','weekday','session','month','year','notes','status','created_at','updated_at'
  ]);
  _ensureSheet(ss, SHEET.ADMINS, [
    'username','password_hash','password_salt','updated_at'
  ]);
  _ensureSheet(ss, SHEET.SETTINGS, ['key','value']);
  _ensureSheet(ss, SHEET.CLOSURES, [
    'closure_id','closure_date','court','session','reason','status','created_at','created_by'
  ]);
  _ensureSheet(ss, SHEET.ACTIVITY_LOG, [
    'log_id','actor','action','target_id','description','created_at'
  ]);

  // Default settings
  const settSheet = ss.getSheetByName(SHEET.SETTINGS);
  const existingKeys = settSheet.getDataRange().getValues().slice(1).map(r => r[0]);
  const defaults = [
    ['business_name',  'Lapangan Bulutangkis Japan'],
    ['admin_whatsapp', ''],
    ['timezone',       'Asia/Jakarta'],
    ['operating_days', '0,1,2,3,4,5,6'],
  ];
  defaults.forEach(([k,v]) => {
    if (!existingKeys.includes(k)) settSheet.appendRow([k, v]);
  });

  Logger.log('✅ Spreadsheet setup selesai.');
}

function _ensureSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length)
      .setBackground('#4CAF50').setFontColor('#FFFFFF').setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
}

/**
 * Jalankan setelah setupSpreadsheet() untuk membuat akun Admin pertama.
 * Ubah username dan password sesuai kebutuhan.
 */
function setupFirstAdmin() {
  const result = setupInitialAdmin('admin', 'Admin1234!');
  Logger.log(JSON.stringify(result));
}

