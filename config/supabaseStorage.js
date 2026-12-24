const { createClient } = require('@supabase/supabase-js');

let cachedClient = null;

const getRecapBucket = () => {
  return process.env.SUPABASE_RECAP_BUCKET || 'gamevault-recaps';
};

const getSupabaseClient = () => {
  if (cachedClient) return cachedClient;

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (
    !supabaseUrl ||
    !supabaseKey ||
    supabaseUrl.includes('PROJECT_REF') ||
    supabaseKey.includes('ganti_dengan')
  ) {
    const err = new Error(
      'Konfigurasi SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum diatur dengan benar di .env.'
    );
    err.statusCode = 500;
    throw err;
  }

  cachedClient = createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return cachedClient;
};

module.exports = {
  getSupabaseClient,
  getRecapBucket,
};