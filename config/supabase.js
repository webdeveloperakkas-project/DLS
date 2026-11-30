/* Add your Supabase project URL and publishable (anon) key here. Never put service_role keys in frontend code. */
window.DLA_SUPABASE_CONFIG = Object.freeze({
  url: "https://uzfmvslckikdwlxfsoqm.supabase.co",
  anonKey: "sb_publishable_Mq7p9tQgUH0Moy9w32weaA_yp5FcmNE"
});
window.dlaSupabaseReady = Boolean(window.DLA_SUPABASE_CONFIG.url && window.DLA_SUPABASE_CONFIG.anonKey && window.supabase);
window.dlaCreateClient = function () {
  if (!window.dlaSupabaseReady) return null;
  return window.supabase.createClient(window.DLA_SUPABASE_CONFIG.url, window.DLA_SUPABASE_CONFIG.anonKey);
};
