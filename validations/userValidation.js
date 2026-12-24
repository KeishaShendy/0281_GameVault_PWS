const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES = ['ADMIN', 'GAMER'];

const parsePositiveIntId = (rawId) => {
  if (typeof rawId !== 'string' && typeof rawId !== 'number') return null;
  const str = String(rawId).trim();
  if (!/^\d+$/.test(str)) return null;
  const parsed = Number(str);
  if (!Number.isSafeInteger(parsed) || parsed <= 0 || parsed > 2147483647) {
    return null;
  }
  return parsed;
};

const validateUpdateProfile = (body = {}) => {
  const errors = [];
  const data = {};

  if (body.full_name !== undefined) {
    const fullName =
      typeof body.full_name === 'string' ? body.full_name.trim() : '';
    if (!fullName) {
      errors.push('full_name tidak boleh kosong.');
    } else if (fullName.length > 100) {
      errors.push('full_name maksimal 100 karakter.');
    } else {
      data.full_name = fullName;
    }
  }

  if (body.username !== undefined) {
    const username =
      typeof body.username === 'string' ? body.username.trim() : '';
    if (!username) {
      errors.push('username tidak boleh kosong.');
    } else if (username.length < 3 || username.length > 50) {
      errors.push('username harus terdiri dari 3 sampai 50 karakter.');
    } else if (/\s/.test(username)) {
      errors.push('username tidak boleh mengandung spasi.');
    } else {
      data.username = username;
    }
  }

  if (body.password !== undefined && body.password !== '') {
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8) {
      errors.push('password minimal 8 karakter.');
    } else {
      data.password = password;
    }
  }

  if (Object.keys(data).length === 0 && errors.length === 0) {
    errors.push(
      'Minimal satu field (full_name, username, atau password) harus diisi.'
    );
  }

  return { isValid: errors.length === 0, errors, data };
};

const validateCreateUser = (body = {}) => {
  const errors = [];
  const fullName =
    typeof body.full_name === 'string' ? body.full_name.trim() : '';
  const username =
    typeof body.username === 'string' ? body.username.trim() : '';
  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const role =
    typeof body.role === 'string' ? body.role.trim().toUpperCase() : 'GAMER';

  if (!fullName) {
    errors.push('full_name wajib diisi.');
  } else if (fullName.length > 100) {
    errors.push('full_name maksimal 100 karakter.');
  }

  if (!username) {
    errors.push('username wajib diisi.');
  } else if (username.length < 3 || username.length > 50) {
    errors.push('username harus terdiri dari 3 sampai 50 karakter.');
  } else if (/\s/.test(username)) {
    errors.push('username tidak boleh mengandung spasi.');
  }

  if (!email) {
    errors.push('email wajib diisi.');
  } else if (email.length > 100 || !EMAIL_REGEX.test(email)) {
    errors.push('Format email tidak valid.');
  }

  if (!password) {
    errors.push('password wajib diisi.');
  } else if (password.length < 8) {
    errors.push('password minimal 8 karakter.');
  }

  if (!VALID_ROLES.includes(role)) {
    errors.push(`role harus salah satu dari: ${VALID_ROLES.join(', ')}.`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { full_name: fullName, username, email, password, role },
  };
};

const validateUpdateUserByAdmin = (body = {}) => {
  const errors = [];
  const fullName =
    typeof body.full_name === 'string' ? body.full_name.trim() : '';
  const username =
    typeof body.username === 'string' ? body.username.trim() : '';
  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const role =
    typeof body.role === 'string' ? body.role.trim().toUpperCase() : '';
  const password =
    body.password !== undefined && body.password !== ''
      ? String(body.password)
      : null;

  if (!fullName) {
    errors.push('full_name wajib diisi.');
  } else if (fullName.length > 100) {
    errors.push('full_name maksimal 100 karakter.');
  }

  if (!username) {
    errors.push('username wajib diisi.');
  } else if (username.length < 3 || username.length > 50) {
    errors.push('username harus terdiri dari 3 sampai 50 karakter.');
  } else if (/\s/.test(username)) {
    errors.push('username tidak boleh mengandung spasi.');
  }

  if (!email) {
    errors.push('email wajib diisi.');
  } else if (email.length > 100 || !EMAIL_REGEX.test(email)) {
    errors.push('Format email tidak valid.');
  }

  if (!VALID_ROLES.includes(role)) {
    errors.push(`role wajib diisi dan bernilai: ${VALID_ROLES.join(', ')}.`);
  }

  if (password !== null && password.length < 8) {
    errors.push('password baru minimal 8 karakter.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { full_name: fullName, username, email, role, password },
  };
};

module.exports = {
  VALID_ROLES,
  parsePositiveIntId,
  validateUpdateProfile,
  validateCreateUser,
  validateUpdateUserByAdmin,
};