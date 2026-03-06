/* ================================================================
   JULE AI / CourtMate — config.js
   API Configuration File
   ⚠ IMPORTANT: Never commit this file to public GitHub repositories
   ================================================================ */

window.NYAAY_CONFIG = {
    // ─── Groq API (Fast & Free) ───────────────────────────────────
    // Using Groq for ultra-fast AI responses
    API_PROVIDER: 'groq', // 'groq' or 'gemini'
    GROQ_API_KEY: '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',
    GROQ_MODEL: 'llama-3.3-70b-versatile', // Latest supported model
    
    // ─── Google Gemini API (Backup) ───────────────────────────────
    GEMINI_API_KEY: '',
    GEMINI_MODEL: 'gemini-1.5-flash-latest',

    // ─── AI Settings ──────────────────────────────────────────────
    MAX_TOKENS: 2048,
    TEMPERATURE: 0.7,

    // ─── eCourts India API ────────────────────────────────────────
    ECOURTS_BASE_URL: 'https://services.ecourts.gov.in/ecourtindia_v6/',
    
    // ─── Indian Legal Resources ───────────────────────────────────
    INDIAN_KANOON_URL: 'https://indiankanoon.org/',
    LAWRATO_URL: 'https://lawrato.com/',
};
