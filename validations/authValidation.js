const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateRegister = (body = {}) => {
  const errors = [];
  const fullName =
    typeof body.full_name === 'string' ? body.full_name.trim() : '';
  const username =
    typeof body.username === 'string' ? body.username.trim() : '';
  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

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

  return {
    isValid: errors.length === 0,
    errors,
    data: { full_name: fullName, username, email, password },
  };
};

const validateLogin = (body = {}) => {
  const errors = [];
  const identifier =
    typeof body.identifier === 'string' ? body.identifier.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!identifier) {
    errors.push('identifier (email atau username) wajib diisi.');
  }

  if (!password) {
    errors.push('password wajib diisi.');
  } else if (password.length < 8) {
    errors.push('password minimal 8 karakter.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { identifier, password },
  };
};

const validateRefreshTokenBody = (body = {}) => {
  const refreshToken =
    typeof body.refresh_token === 'string' ? body.refresh_token.trim() : '';
  if (!refreshToken) {
    return {
      isValid: false,
      errors: ['refresh_token wajib diisi.'],
      data: null,
    };
  }

  return {
    isValid: true,
    errors: [],
    data: { refresh_token: refreshToken },
  };
};

module.exports = {
  validateRegister,
  validateLogin,
  validateRefreshTokenBody,
};