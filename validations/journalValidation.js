const { parsePositiveIntId } = require('./userValidation');

const VALID_PLAY_STATUSES = ['PLAYING', 'COMPLETED', 'ON_HOLD', 'DROPPED'];

const isValidDateOnly = (dateStr) => {
  if (typeof dateStr !== 'string') return false;
  const trimmed = dateStr.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return false;
  const [year, month, day] = trimmed.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() + 1 === month &&
    date.getUTCDate() === day
  );
};

const validateJournalPayload = (body = {}, { requireGameId = true } = {}) => {
  const errors = [];

  const gameId =
    body.game_id !== undefined ? parsePositiveIntId(body.game_id) : null;
  const entryTitle =
    typeof body.entry_title === 'string' ? body.entry_title.trim() : '';
  const reviewContent =
    typeof body.review_content === 'string' ? body.review_content.trim() : '';

  const rawRating = body.rating;
  const rating =
    rawRating !== undefined &&
    rawRating !== null &&
    String(rawRating).trim() !== ''
      ? Number(rawRating)
      : NaN;

  const playStatus =
    typeof body.play_status === 'string'
      ? body.play_status.trim().toUpperCase()
      : '';

  const rawHours = body.play_hours;
  const playHours =
    rawHours !== undefined && rawHours !== null && String(rawHours).trim() !== ''
      ? Number(rawHours)
      : NaN;

  const playedDate =
    typeof body.played_date === 'string' ? body.played_date.trim() : '';

  if (requireGameId && !gameId) {
    errors.push('game_id wajib diisi dengan bilangan bulat positif.');
  } else if (body.game_id !== undefined && !gameId) {
    errors.push('game_id harus berupa bilangan bulat positif.');
  }

  if (!entryTitle) {
    errors.push('entry_title wajib diisi.');
  } else if (entryTitle.length > 120) {
    errors.push('entry_title maksimal 120 karakter.');
  }

  if (!reviewContent) {
    errors.push('review_content wajib diisi.');
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push('rating harus bilangan bulat antara 1 sampai 5.');
  }

  if (!VALID_PLAY_STATUSES.includes(playStatus)) {
    errors.push(
      `play_status harus salah satu dari: ${VALID_PLAY_STATUSES.join(', ')}.`
    );
  }

  if (Number.isNaN(playHours) || playHours < 0 || playHours > 99999.9) {
    errors.push('play_hours harus berupa angka antara 0 sampai 99999.9.');
  }

  if (!isValidDateOnly(playedDate)) {
    errors.push('played_date wajib berformat tanggal valid YYYY-MM-DD.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      ...(gameId ? { game_id: gameId } : {}),
      entry_title: entryTitle,
      review_content: reviewContent,
      rating,
      play_status: playStatus,
      play_hours: Number(playHours.toFixed(1)),
      played_date: playedDate,
    },
  };
};

module.exports = {
  VALID_PLAY_STATUSES,
  isValidDateOnly,
  validateJournalPayload,
};