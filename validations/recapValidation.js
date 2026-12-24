const ILLEGAL_FILENAME_CHARS = /[\\/:*?"<>|]/;

const sanitizeAndValidateFileName = (rawName) => {
  if (typeof rawName !== 'string') {
    return { isValid: false, error: 'Nama berkas wajib diisi.' };
  }

  const trimmed = rawName.trim();
  if (!trimmed) {
    return { isValid: false, error: 'Nama berkas tidak boleh kosong.' };
  }

  // REQ-40: Anti path traversal ('..') dan karakter ilegal
  if (trimmed.includes('..')) {
    return {
      isValid: false,
      error: "Nama berkas tidak diperbolehkan mengandung pola path traversal ('..').",
    };
  }

  if (ILLEGAL_FILENAME_CHARS.test(trimmed)) {
    return {
      isValid: false,
      error: 'Nama berkas mengandung karakter ilegal (/ \\ : * ? " < > |).',
    };
  }

  const fileName = trimmed.toLowerCase().endsWith('.txt')
    ? trimmed
    : `${trimmed}.txt`;

  const baseName = fileName.slice(0, -4).trim();
  if (!baseName) {
    return { isValid: false, error: 'Nama berkas sebelum ekstensi .txt tidak boleh kosong.' };
  }

  if (fileName.length > 100) {
    return { isValid: false, error: 'Nama berkas maksimal 100 karakter.' };
  }

  return { isValid: true, fileName };
};

const validateCreateRecap = (body = {}) => {
  const result = sanitizeAndValidateFileName(body.file_name);
  if (!result.isValid) {
    return { isValid: false, errors: [result.error], data: null };
  }

  return {
    isValid: true,
    errors: [],
    data: { file_name: result.fileName },
  };
};

const validateUpdateRecap = (body = {}) => {
  const errors = [];
  const data = {};

  if (body.new_file_name !== undefined && String(body.new_file_name).trim() !== '') {
    const result = sanitizeAndValidateFileName(body.new_file_name);
    if (!result.isValid) {
      errors.push(result.error);
    } else {
      data.new_file_name = result.fileName;
    }
  }

  if (body.content !== undefined) {
    if (typeof body.content !== 'string' || !body.content.trim()) {
      errors.push('content harus berupa teks dan tidak boleh kosong.');
    } else {
      data.content = body.content;
    }
  }

  if (Object.keys(data).length === 0 && errors.length === 0) {
    errors.push(
      'Minimal satu field (new_file_name atau content) harus diisi.'
    );
  }

  return { isValid: errors.length === 0, errors, data };
};

module.exports = {
  sanitizeAndValidateFileName,
  validateCreateRecap,
  validateUpdateRecap,
};