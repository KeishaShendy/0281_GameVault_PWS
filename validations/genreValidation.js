const validateGenrePayload = (body = {}) => {
  const errors = [];
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description =
    body.description === undefined || body.description === null
      ? null
      : String(body.description).trim() || null;

  if (!name) {
    errors.push('name wajib diisi.');
  } else if (name.length > 50) {
    errors.push('name maksimal 50 karakter.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: { name, description },
  };
};

module.exports = {
  validateGenrePayload,
};