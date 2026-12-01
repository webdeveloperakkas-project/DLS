/* One shared browser Supabase client for the public DLA site. Keep the project on Supabase Free unless the owner explicitly changes the plan. */
window.DLA_SUPABASE_CONFIG = Object.freeze({
  url: "https://uzfmvslckikdwlxfsoqm.supabase.co",
  anonKey: "sb_publishable_Mq7p9tQgUH0Moy9w32weaA_yp5FcmNE"
});
window.dlaSupabaseReady = Boolean(window.DLA_SUPABASE_CONFIG.url && window.DLA_SUPABASE_CONFIG.anonKey && window.supabase);
let dlaSharedClient = null;
window.dlaGetClient = function () {
  if (!window.dlaSupabaseReady) return null;
  if (!dlaSharedClient) {
    dlaSharedClient = window.supabase.createClient(
      window.DLA_SUPABASE_CONFIG.url,
      window.DLA_SUPABASE_CONFIG.anonKey,
      { auth: { storageKey: "dla-user-auth-v1", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
    );
  }
  return dlaSharedClient;
};
/* Backward-compatible alias for any existing public-page code. */
window.dlaCreateClient = window.dlaGetClient;
