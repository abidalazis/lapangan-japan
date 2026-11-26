// ============================================================
// Auth.gs — Autentikasi Admin
// ============================================================

// Durasi sesi dalam milidetik (8 jam)
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

// ── Hash password dengan salt ────────────────────────────────
function hashPassword(password, salt) {
  const raw = password + salt;
  const bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    raw,
    Utilities.Charset.UTF_8
  );
  return bytes.map(b => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
}

function generateSalt() {
  return Utilities.getUuid().replace(/-/g, '');
}

// ── Token sesi (disimpan di PropertiesService) ───────────────
function createSession(username) {
  const token = Utilities.getUuid();
  const expires = new Date().getTime() + SESSION_DURATION_MS;
  const props = PropertiesService.getScriptProperties();
  props.setProperty('SESSION_' + token, JSON.stringify({ username, expires }));
  return token;
}

function validateSession(token) {
  if (!token) return null;
  const props = PropertiesService.getScriptProperties();
  const raw = props.getProperty('SESSION_' + token);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (new Date().getTime() > data.expires) {
      props.deleteProperty('SESSION_' + token);
      return null;
    }
    return data.username;
  } catch(e) {
    return null;
  }
}

function destroySession(token) {
  if (!token) return;
  PropertiesService.getScriptProperties().deleteProperty('SESSION_' + token);
}

function requireAdmin(token) {
  const user = validateSession(token);
  if (!user) throw new Error('Unauthorized: sesi tidak valid atau sudah kedaluwarsa. Silakan login kembali.');
  return user;
}

// ── Public API ───────────────────────────────────────────────

/**
 * Login Admin.
 * @param {string} username
 * @param {string} password
 * @returns {{ ok: boolean, token?: string, error?: string }}
 */
function adminLogin(username, password) {
  try {
    if (!username || !password) return { ok: false, error: 'Username dan password wajib diisi.' };

    const sheet = getSheet(SHEET.ADMINS);
    const data  = sheet.getDataRange().getValues();
    // Baris 0 = header
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const storedUsername = row[0];
      const storedHash     = row[1];
      const storedSalt     = row[2];
      if (storedUsername === username) {
        const inputHash = hashPassword(password, storedSalt);
        if (inputHash === storedHash) {
          const token = createSession(username);
          logActivity(username, 'LOGIN', '', 'Login berhasil');
          return { ok: true, token };
        }
        return { ok: false, error: 'Password salah.' };
      }
    }
    return { ok: false, error: 'Username tidak ditemukan.' };
  } catch(err) {
    return { ok: false, error: 'Terjadi kesalahan: ' + err.message };
  }
}

/**
 * Logout Admin.
 */
function adminLogout(token) {
  destroySession(token);
  return { ok: true };
}

/**
 * Periksa apakah token masih valid.
 */
function checkSession(token) {
  const user = validateSession(token);
  return { ok: !!user, username: user || null };
}

/**
 * Setup awal: buat akun Admin pertama.
 * Hanya bisa dijalankan sekali jika tabel Admins kosong.
 */
function setupInitialAdmin(username, password) {
  const sheet = getSheet(SHEET.ADMINS);
  const data  = sheet.getDataRange().getValues();
  if (data.length > 1) return { ok: false, error: 'Akun Admin sudah ada.' };

  const salt = generateSalt();
  const hash = hashPassword(password, salt);
  sheet.appendRow([username, hash, salt, nowJakarta()]);
  return { ok: true };
}

/**
 * Ubah password Admin.
 */
function changeAdminPassword(token, oldPassword, newPassword) {
  try {
    const username = requireAdmin(token);
    const sheet = getSheet(SHEET.ADMINS);
    const data  = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === username) {
        const oldHash = hashPassword(oldPassword, data[i][2]);
        if (oldHash !== data[i][1]) return { ok: false, error: 'Password lama salah.' };
        const salt = generateSalt();
        const hash = hashPassword(newPassword, salt);
        sheet.getRange(i + 1, 2, 1, 3).setValues([[hash, salt, nowJakarta()]]);
        logActivity(username, 'CHANGE_PASSWORD', '', 'Password diubah');
        return { ok: true };
      }
    }
    return { ok: false, error: 'Akun tidak ditemukan.' };
  } catch(err) {
    return { ok: false, error: err.message };
  }
}

