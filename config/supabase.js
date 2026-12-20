

/* =========================================
   PIE.AI — SUPABASE CONFIGURATION
   File: config/supabase.js
========================================= */

"use strict";

(() => {

    const SUPABASE_URL =
        "https://hzpabgynoghpldxmzeto.supabase.co";

    const SUPABASE_ANON_KEY =
        "sb_publishable_v4S0TmqkdkvmJxWvcD5ajA_XdwTy2cE";

    if (!window.supabase || !window.supabase.createClient) {
        console.error("Supabase library not loaded.");
        return;
    }

    try {

        window.supabaseClient = window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_ANON_KEY,
            {
                auth: {
                    autoRefreshToken: true,
                    persistSession: true,
                    detectSessionInUrl: true
                }
            }
        );

        console.log("pie.ai: Supabase connected successfully.");

    } catch (error) {

        console.error("Supabase initialization failed:", error.message);

    }

})();
