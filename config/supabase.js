
/* =========================================
   PIE.AI — SUPABASE CONFIGURATION
   File: config/supabase.js
========================================= */

(() => {
    "use strict";

    const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
    const SUPABASE_ANON_KEY = "YOUR_SUPABASE_PUBLISHABLE_KEY";

    if (
        SUPABASE_URL === "YOUR_SUPABASE_PROJECT_URL" ||
        SUPABASE_ANON_KEY === "YOUR_SUPABASE_PUBLISHABLE_KEY"
    ) {
        console.error("pie.ai: Supabase configuration is missing.");
        return;
    }

    if (!window.supabase || !window.supabase.createClient) {
        console.error("pie.ai: Supabase library has not loaded.");
        return;
    }

    const client = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY,
        {
            auth: {
                autoRefreshToken: true,
                persistSession: true,
                detectSessionInUrl: true,
                storage: window.localStorage
            }
        }
    );

    window.supabaseClient = client;

    console.log("pie.ai: Supabase client initialized.");
})();
