const { parsePositiveIntId } = require('./userValidation');

const validateGamePayload = (body = {}) => {
  const errors = [];
  const currentMaxYear = new Date().getFullYear() + 1;

  const genreId = parsePositiveIntId(body.genre_id);
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const platform =
    typeof body.platform === 'string' ? body.platform.trim() : '';
  const developer =
    typeof body.developer === 'string' ? body.developer.trim() : '';
  const synopsis =
    body.synopsis === undefined || body.synopsis === null
      ? null
      : String(body.synopsis).trim() || null;

  const rawYear = body.release_year;
  const releaseYear =
    rawYear !== undefined && rawYear !== null && String(rawYear).trim() !== ''
      ? Number(rawYear)
      : NaN;

  if (!genreId) {
    errors.push('genre_id wajib diisi dengan bilangan bulat positif.');
  }

  if (!title) {
    errors.push('title wajib diisi.');
  } else if (title.length > 120) {
    errors.push('title maksimal 120 karakter.');
  }

  if (!platform) {
    errors.push('platform wajib diisi.');
  } else if (platform.length > 60) {
    errors.push('platform maksimal 60 karakter.');
  }

  if (
    !Number.isInteger(releaseYear) ||
    releaseYear < 1970 ||
    releaseYear > currentMaxYear
  ) {
    errors.push(
      `release_year harus bilangan bulat 4 digit antara 1970 sampai ${currentMaxYear}.`
    );
  }

  if (!developer) {
    errors.push('developer wajib diisi.');
  } else if (developer.length > 100) {
    errors.push('developer maksimal 100 karakter.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      genre_id: genreId,
      title,
      platform,
      release_year: releaseYear,
      developer,
      synopsis,
    },
  };
};

module.exports = {
  validateGamePayload,
};