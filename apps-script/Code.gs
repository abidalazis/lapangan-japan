// ============================================================
// Code.gs — Entry point & routing
// Lapangan Bulutangkis Japan — Google Apps Script Web App
// Timezone: Asia/Jakarta
// ============================================================

// ── Spreadsheet ID ──────────────────────────────────────────
// Ganti nilai ini dengan ID Google Spreadsheet Anda setelah
// membuat spreadsheet baru.
const SPREADSHEET_ID = 'GANTI_DENGAN_ID_SPREADSHEET_ANDA';

// ── Sheet names ─────────────────────────────────────────────
const SHEET = {
  BOOKINGS:        'Bookings',
  MONTHLY_BOOKINGS:'MonthlyBookings',
  ADMINS:          'Admins',
  SETTINGS:        'Settings',
  CLOSURES:        'Closures',
  ACTIVITY_LOG:    'ActivityLog',
};

// ── Constants ───────────────────────────────────────────────
const STATUS = {
  PENDING:   'PENDING',
  BOOKED:    'BOOKED',
  REJECTED:  'REJECTED',
  CANCELLED: 'CANCELLED',
  ACTIVE:    'ACTIVE',
  INACTIVE:  'INACTIVE',
};

const COURT  = { COURT_1: 'COURT_1', COURT_2: 'COURT_2', ALL: 'ALL' };
const SESSION = { MORNING: 'MORNING', AFTERNOON: 'AFTERNOON', NIGHT: 'NIGHT', ALL: 'ALL' };
const SOURCE  = { CUSTOMER: 'CUSTOMER', MANUAL: 'MANUAL', MONTHLY: 'MONTHLY' };

const SESSION_LABEL = { MORNING: 'Pagi', AFTERNOON: 'Siang', NIGHT: 'Malam' };
const COURT_LABEL   = { COURT_1: 'Lapangan 1', COURT_2: 'Lapangan 2' };
const WEEKDAY_ID    = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];

// ── doGet ────────────────────────────────────────────────────
function doGet(e) {
  const page = e && e.parameter && e.parameter.page ? e.parameter.page : 'public';
  if (page === 'admin') {
    return HtmlService.createTemplateFromFile('admin')
      .evaluate()
      .setTitle('Admin — Lapangan Bulutangkis Japan')
      .addMetaTag('viewport', 'width=device-width, initial-scale=1')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('Lapangan Bulutangkis Japan')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// ── include helper ───────────────────────────────────────────
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

// ── doPost (not used — semua lewat google.script.run) ────────
function doPost(e) {
  return ContentService.createTextOutput('OK');
}

// ── Spreadsheet helper ───────────────────────────────────────
function getSpreadsheet() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function getSheet(name) {
  return getSpreadsheet().getSheetByName(name);
}

// ── Unique ID ────────────────────────────────────────────────
function generateId(prefix) {
  return prefix + '_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2,6).toUpperCase();
}

// ── Timestamp helpers ────────────────────────────────────────
function nowJakarta() {
  return Utilities.formatDate(new Date(), 'Asia/Jakarta', "yyyy-MM-dd'T'HH:mm:ss");
}

function todayJakarta() {
  return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');
}

// ── Log activity ─────────────────────────────────────────────
function logActivity(actor, action, targetId, description) {
  try {
    const sheet = getSheet(SHEET.ACTIVITY_LOG);
    if (!sheet) return;
    sheet.appendRow([
      generateId('LOG'),
      actor,
      action,
      targetId || '',
      description || '',
      nowJakarta()
    ]);
  } catch(err) {
    // silent — logging gagal tidak boleh menghentikan operasi utama
  }
}

