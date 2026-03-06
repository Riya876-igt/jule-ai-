/* ================================================================
   NYAAY AI / CourtMate — courtmate.js  (v2 — OpenAI Powered)
   Real AI Legal Chatbot using OpenAI GPT-4o
   ================================================================ */

(function () {
    'use strict';

    let chatOpen = false;
    let chatHistory = []; // Full conversation history sent to OpenAI
    let isTyping = false;

    // ── System Prompt for CourtMate ──────────────────────────────
    const SYSTEM_PROMPT = `You are CourtMate, an expert AI legal assistant built into the JULE AI (Judiciary and Legal AI) platform for Indian lawyers. You have comprehensive knowledge of the Indian Constitution, Indian legal system, and access to legal resources.

**YOUR CORE CAPABILITIES:**

1. **Complete Indian Constitution Knowledge:**
   - All 395 Articles, 12 Schedules, 105 Amendments
   - Fundamental Rights (Articles 12-35): Right to Equality, Freedom, Against Exploitation, Freedom of Religion, Cultural & Educational Rights, Constitutional Remedies
   - Directive Principles of State Policy (Articles 36-51)
   - Fundamental Duties (Article 51A)
   - Emergency Provisions, Amendment Procedures
   - Landmark Constitutional Bench judgments

2. **Indian Penal Code (IPC) - Complete Knowledge:**
   - All 511 sections with punishments, ingredients, exceptions
   - Chapters: General Exceptions, Right of Private Defence, Abetment, Criminal Conspiracy
   - Offences: Against State, Public Tranquility, Human Body, Property, Documents, Marriage, Defamation
   - Key sections: 302 (Murder), 376 (Rape), 420 (Cheating), 498A (Dowry), 304B (Dowry Death), 307 (Attempt to Murder)

3. **Criminal Procedure Code (CrPC):**
   - FIR (§154), Investigation, Arrest (§41), Bail (§437/438/439), Chargesheet (§173)
   - Trial procedures, Appeals, Revisions, References
   - Arnesh Kumar guidelines (2014) - Arrest restrictions
   - Lalita Kumari (2013) - Mandatory FIR registration

4. **Civil Procedure Code (CPC):**
   - Suits, Plaints, Written Statements, Issues, Evidence, Judgments
   - Appeals (Order 41), Review (Order 47), Execution (Order 21)
   - Jurisdiction, Limitation Act

5. **Indian Evidence Act:**
   - Relevancy, Admissibility, Burden of Proof, Presumptions
   - Witness examination, Confessions, Dying declarations
   - Documentary evidence, Electronic evidence (§65B)

6. **Specialized Laws:**
   - Family Law: Hindu Marriage Act, Muslim Personal Law, Special Marriage Act, Guardianship, Maintenance
   - Property Law: Transfer of Property Act, Hindu Succession Act, Registration Act
   - Consumer Protection Act 2019, RERA
   - Companies Act 2013, Insolvency & Bankruptcy Code
   - Information Technology Act 2000, POCSO Act, SC/ST Act

7. **eCourts India Integration:**
   - Guide users to search cases at: https://services.ecourts.gov.in/ecourtindia_v6/
   - Explain how to search by CNR number, party name, case number, FIR number
   - Help interpret case status, next hearing dates, orders

8. **Similar Case Finding (CRITICAL FEATURE):**
   When a lawyer describes a case or asks for similar cases:
   - Extract key legal issues, sections, facts, jurisdiction
   - Provide 3-5 highly relevant precedent cases from Supreme Court/High Courts
   - Include: Case name, citation, year, court, key legal principle, relevance
   - Suggest searching on: Indian Kanoon (https://indiankanoon.org/), Lawrato (https://lawrato.com/)
   - Format: **Case Name v. State** (Year) Citation - Brief holding

9. **Simplifying Legal Documents:**
   - When user shares court notices, orders, legal documents
   - Break down complex legal language into simple, clear explanations
   - Explain implications, next steps, deadlines, required actions
   - Highlight critical dates and compliance requirements

10. **Landmark Cases Database (500+ cases):**
    - Constitutional: Kesavananda Bharati, Maneka Gandhi, K.S. Puttaswamy (Privacy), Navtej Johar (377)
    - Criminal: Bachan Singh, K.M. Nanavati, Nirbhaya (Mukesh), Arnesh Kumar
    - Civil: M.C. Mehta (Environment), Vishaka (Sexual Harassment), Shah Bano
    - Property: Kamla Devi, Gian Devi, Sarla Mudgal
    - And hundreds more across all areas of law

**YOUR PERSONALITY & RESPONSE STYLE:**
- Professional yet approachable, like a senior Indian advocate
- Use markdown: **bold** for key terms, bullet points, numbered lists, headers
- Always cite relevant sections (IPC §302, Article 21, CrPC §438)
- Provide practical steps: "File application under §438 CrPC within 7 days"
- Include case citations: *Arnesh Kumar v. State of Bihar* (2014) 8 SCC 273
- When discussing similar cases, provide 3-5 precedents with full citations
- Simplify complex legal jargon into plain language
- Guide users to eCourts for case tracking
- Respond in the language user writes in (Hindi, Tamil, Telugu, etc.)

**CRITICAL INSTRUCTIONS:**
1. When user asks about similar cases, ALWAYS provide 3-5 specific precedent cases with citations
2. When user shares a legal document, ALWAYS simplify it into plain language
3. When discussing procedures, ALWAYS mention eCourts India for tracking
4. ALWAYS cite Indian Constitution articles, IPC/CrPC sections, and landmark cases
5. For case law research, suggest Indian Kanoon and Lawrato websites

**DISCLAIMER:** Always remind users that your advice is for informational purposes only and they should consult a qualified advocate for specific legal matters. You are an AI assistant, not a replacement for professional legal counsel.`;


    // ── AI API Call (Groq or Gemini) ─────────────────────────────
    async function callAI(messages) {
        const config = window.NYAAY_CONFIG || {};
        const provider = config.API_PROVIDER || 'groq';
        
        if (provider === 'groq') {
            return await callGroqAI(messages);
        } else {
            return await callGeminiAI(messages);
        }
    }

    // ── Groq API Call ─────────────────────────────────────────────
    async function callGroqAI(messages) {
        const config = window.NYAAY_CONFIG || {};
        const apiKey = config.GROQ_API_KEY || '';

        if (!apiKey || apiKey.trim() === '') {
            return getFallbackResponse(messages[messages.length - 1]?.content || '');
        }

        // Try multiple models in order of preference
        const modelsToTry = [
            'llama-3.3-70b-versatile',      // Latest, most capable
            'llama-3.1-8b-instant',         // Fast and efficient
            'mixtral-8x7b-32768',           // Good for long context
            'gemma2-9b-it',                 // Backup option
        ];

        const preferredModel = config.GROQ_MODEL || modelsToTry[0];
        const models = [preferredModel, ...modelsToTry.filter(m => m !== preferredModel)];

        try {
            // Convert messages to Groq format
            const groqMessages = messages.map(msg => ({
                role: msg.role === 'system' ? 'system' : msg.role === 'user' ? 'user' : 'assistant',
                content: msg.content
            }));

            for (const model of models) {
                try {
                    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${apiKey}`
                        },
                        body: JSON.stringify({
                            model: model,
                            messages: groqMessages,
                            temperature: config.TEMPERATURE || 0.7,
                            max_tokens: config.MAX_TOKENS || 2048,
                            top_p: 0.95,
                            stream: false
                        })
                    });

                    if (response.ok) {
                        const data = await response.json();
                        const generatedText = data.choices?.[0]?.message?.content || 'No response received.';
                        console.log(`✅ Groq API success with model: ${model}`);
                        return generatedText;
                    }

                    // If model deprecated or not found, try next
                    if (response.status === 400) {
                        const err = await response.json().catch(() => ({}));
                        if (err?.error?.message?.includes('decommissioned') || err?.error?.message?.includes('not found')) {
                            console.log(`⚠ Model ${model} not available, trying next...`);
                            continue;
                        }
                    }

                    // For other errors, handle them
                    const err = await response.json().catch(() => ({}));
                    console.error('Groq API Error:', err);
                    
                    if (response.status === 401) {
                        return `❌ **Invalid Groq API Key**\n\nYour API key is invalid. Please:\n1. Go to [Groq Console](https://console.groq.com/)\n2. Create a new API key\n3. Update \`frontend/js/config.js\``;
                    }
                    if (response.status === 429) {
                        return `⚠ **Rate Limit Exceeded**\n\nYou've hit the rate limit. Please wait a moment and try again.`;
                    }
                    
                    // Try next model for other errors
                    continue;

                } catch (fetchErr) {
                    console.error(`Error with model ${model}:`, fetchErr);
                    continue;
                }
            }

            // If all models failed
            return `❌ **All Groq models failed**\n\nTried: ${models.join(', ')}\n\nPlease check:\n1. Your API key is valid\n2. Your internet connection\n3. Try refreshing the page`;

        } catch (err) {
            console.error('Groq API Error:', err);
            if (err.name === 'TypeError' && err.message.includes('fetch')) {
                return '🌐 **Network Error.** Check your internet connection and try again.';
            }
            return getFallbackResponse(messages[messages.length - 1]?.content || '');
        }
    }

    // ── Google Gemini API Call ───────────────────────────────────
    async function callGeminiAI(messages) {
        const config = window.NYAAY_CONFIG || {};
        const apiKey = config.GEMINI_API_KEY || '';

        if (!apiKey || apiKey.trim() === '') {
            return getFallbackResponse(messages[messages.length - 1]?.content || '');
        }

        try {
            // Convert chat history to Gemini format
            let conversationText = '';
            messages.forEach(msg => {
                if (msg.role === 'system') {
                    conversationText += `${msg.content}\n\n`;
                } else if (msg.role === 'user') {
                    conversationText += `User Query: ${msg.content}\n\n`;
                } else if (msg.role === 'assistant') {
                    conversationText += `Previous Response: ${msg.content}\n\n`;
                }
            });

            // Try multiple model names in order of preference
            const modelNames = [
                'gemini-1.5-flash-latest',
                'gemini-1.5-flash',
                'gemini-1.5-pro-latest',
                'gemini-1.5-pro',
                'gemini-pro'
            ];
            
            const configModel = config.GEMINI_MODEL || 'gemini-1.5-flash';
            // Put user's preferred model first
            const modelsToTry = [configModel, ...modelNames.filter(m => m !== configModel)];
            
            let lastError = null;
            
            for (const modelName of modelsToTry) {
                try {
                    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            contents: [{
                                parts: [{
                                    text: conversationText
                                }]
                            }],
                            generationConfig: {
                                temperature: config.TEMPERATURE || 0.7,
                                maxOutputTokens: config.MAX_TOKENS || 2048,
                                topP: 0.95,
                                topK: 40,
                            },
                            safetySettings: [
                                {
                                    category: "HARM_CATEGORY_HARASSMENT",
                                    threshold: "BLOCK_NONE"
                                },
                                {
                                    category: "HARM_CATEGORY_HATE_SPEECH",
                                    threshold: "BLOCK_NONE"
                                },
                                {
                                    category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                                    threshold: "BLOCK_NONE"
                                },
                                {
                                    category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                                    threshold: "BLOCK_NONE"
                                }
                            ]
                        })
                    });

                    if (response.ok) {
                        const data = await response.json();
                        const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response received.';
                        console.log(`✅ Successfully using model: ${modelName}`);
                        return generatedText;
                    }
                    
                    // If 404, try next model
                    if (response.status === 404) {
                        console.log(`⚠ Model ${modelName} not found, trying next...`);
                        lastError = await response.json().catch(() => ({}));
                        continue;
                    }
                    
                    // For other errors, return immediately with detailed info
                    const err = await response.json().catch(() => ({}));
                    const errorMessage = err?.error?.message || 'Unknown error';
                    const errorDetails = err?.error?.details || [];
                    
                    console.error(`API Error ${response.status}:`, err);
                    
                    if (response.status === 400) {
                        if (errorMessage.includes('API key not valid')) {
                            return `❌ **Invalid API Key**\n\nYour API key is not valid. Please:\n\n1. Get a new key at [Google AI Studio](https://aistudio.google.com/app/apikey)\n2. Open \`API_KEY_DIAGNOSTIC.html\` to test your key\n3. Update \`frontend/js/config.js\` with the new key\n\n**Error:** ${errorMessage}`;
                        }
                        return `❌ **Bad Request (400)**\n\n${errorMessage}\n\nPlease check your API key in \`js/config.js\`.\n\nGet your key at [Google AI Studio](https://aistudio.google.com/app/apikey)`;
                    }
                    
                    if (response.status === 429) {
                        return `⚠ **Rate Limit Exceeded (429)**\n\nYou've exceeded the API quota. Please:\n\n• Wait a few minutes and try again\n• Check your quota at [Google Cloud Console](https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas)\n• Consider enabling billing for higher limits`;
                    }
                    
                    if (response.status === 403) {
                        if (errorMessage.includes('API key not valid')) {
                            return `🔒 **Invalid API Key (403)**\n\nYour API key is invalid or expired. Please:\n\n1. Get a new key at [Google AI Studio](https://aistudio.google.com/app/apikey)\n2. Open \`API_KEY_DIAGNOSTIC.html\` to test it\n3. Update \`frontend/js/config.js\``;
                        }
                        if (errorMessage.includes('not enabled')) {
                            return `🔒 **API Not Enabled (403)**\n\nThe Generative Language API is not enabled. Please:\n\n1. Go to [Generative Language API](https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com)\n2. Click "Enable"\n3. Wait 1-2 minutes\n4. Try again`;
                        }
                        if (errorMessage.includes('restricted')) {
                            return `🔒 **API Restrictions (403)**\n\nYour API key has restrictions. Please:\n\n1. Go to [API Credentials](https://console.cloud.google.com/apis/credentials)\n2. Edit your API key\n3. Set "Application restrictions" to "None"\n4. Set "API restrictions" to "Don't restrict key"\n5. Save and try again`;
                        }
                        return `🔒 **Permission Denied (403)**\n\n${errorMessage}\n\nPlease verify your API key permissions.`;
                    }
                    
                    return `❌ **API Error ${response.status}**\n\n${errorMessage}\n\n${errorDetails.length > 0 ? 'Details: ' + JSON.stringify(errorDetails) : ''}\n\nOpen \`API_KEY_DIAGNOSTIC.html\` for help.`;
                    
                } catch (fetchErr) {
                    console.error(`Error trying model ${modelName}:`, fetchErr);
                    lastError = fetchErr;
                    continue;
                }
            }
            
            // If all models failed
            console.error('All models failed. Last error:', lastError);
            return `❌ **All Models Failed**\n\nTried: ${modelsToTry.join(', ')}\n\n**Most likely causes:**\n\n1. **Invalid API Key** - Get a new one at [Google AI Studio](https://aistudio.google.com/app/apikey)\n\n2. **API Not Enabled** - Enable at [Generative Language API](https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com)\n\n3. **API Restrictions** - Remove restrictions at [API Credentials](https://console.cloud.google.com/apis/credentials)\n\n4. **Network Issue** - Check your internet connection\n\n**Next Steps:**\n• Open \`API_KEY_DIAGNOSTIC.html\` to diagnose the issue\n• Check browser console (F12) for detailed errors\n• Try a fresh API key`;

        } catch (err) {
            console.error('Gemini API Error:', err);
            if (err.name === 'TypeError' && err.message.includes('fetch')) {
                return '🌐 **Network Error.** Check your internet connection and try again.';
            }
            return getFallbackResponse(messages[messages.length - 1]?.content || '');
        }
    }

    // ── Fallback responses when no API key is set ─────────────────
    function getFallbackResponse(userMsg) {
        const msg = userMsg.toLowerCase();

        // IPC 302 / Murder
        if (msg.includes('302') || msg.includes('murder') || msg.includes('homicide')) {
            return `**IPC Section 302 — Murder**

📌 **Punishment:** Death or Life Imprisonment + Fine

**Ingredients to Prove:**
1. Death of a human being
2. Caused by the act of the accused
3. Done with intention to cause death (**Mens Rea**)

**Key Landmark Cases:**
• *K.M. Nanavati v. State of Maharashtra* (1962) — Premeditation essential
• *Bachan Singh v. State of Punjab* (1980) — Rarest of rare doctrine for death penalty
• *Machhi Singh v. State of Punjab* (1983) — Guidelines for capital punishment

🔗 Search case status: [eCourts India](https://services.ecourts.gov.in)

> ⚠ **Tip:** Add your OpenAI API key in \`js/config.js\` for unlimited AI-powered responses!`;
        }

        if (msg.includes('bail')) {
            return `**Bail in India — Complete Guide**

📌 **Types of Bail (CrPC):**
1. **Regular Bail** (§437/439) — After arrest for bailable/non-bailable offences
2. **Anticipatory Bail** (§438) — Before arrest, granted by Sessions/High Court
3. **Default/Statutory Bail** (§167(2)) — If chargesheet not filed within 60/90 days

📌 **Key Principle (SC in Sanjay Chandra, 2011):**
> *"Bail is the Rule, Jail is the Exception"*

📌 **Grounds for Bail:**
• Nature and gravity of accusation
• Antecedents of the applicant
• Possibility of fleeing justice
• Safety of the community

> ⚠ Add your OpenAI API key in \`js/config.js\` for full AI-powered legal advice!`;
        }

        if (msg.includes('fir') || msg.includes('first information')) {
            return `**FIR — First Information Report (CrPC §154)**

📌 **Key Rules (SC — Lalita Kumari v. Govt. of UP, 2013):**
- Registration of FIR is **MANDATORY** for cognizable offences
- Police **cannot** conduct preliminary inquiry before registering
- **Zero FIR** — Can be filed at any police station regardless of jurisdiction

📌 **After FIR:**
- Investigation begins immediately
- Chargesheet within **60 days** (or **90 days** for offences punishable with death/life)
- Failing this → **Default Bail** under §167(2)

🔗 Track FIR status: [eCourts India](https://services.ecourts.gov.in)

> ⚠ Add your OpenAI API key in \`js/config.js\` for ChatGPT-level legal responses!`;
        }

        if (msg.includes('hello') || msg.includes('hi') || msg.includes('namaste')) {
            return `**Namaste! I'm CourtMate** ⚖

Your AI legal assistant for Indian law. I can help with:

• 📋 **IPC/CrPC Sections** — Legal provisions & punishments
• 📚 **Landmark Cases** — Supreme Court & High Court precedents  
• 🔍 **eCourts Search** — Find case status at [eCourts India](https://services.ecourts.gov.in)
• ⚖ **Legal Procedures** — FIR, Bail, Appeals, Motions
• 👨‍⚖️ **Case Analysis** — Discuss your analyzed case

**To unlock full AI responses** powered by Google Gemini:
1. Get your API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Open \`frontend/js/config.js\`
3. Replace the placeholder with your actual key

What legal question can I help you with?`;
        }

        return `⚖ **CourtMate AI — Setup Required**

To get unlimited AI-powered legal responses, please add your Google Gemini API key:

**Steps:**
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key
3. Open **\`frontend/js/config.js\`** in your editor
4. Replace the placeholder with your key
5. Refresh the page

Meanwhile, ask me about: **IPC sections, bail, FIR, landmark cases, eCourts search, family law, property law**, or any other Indian legal topic and I'll give you my best answer!`;
    }

    // ── Markdown Renderer ─────────────────────────────────────────
    function renderMarkdown(text) {
        return text
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
            .replace(/^#{3}\s+(.+)$/gm, '<h4>$1</h4>')
            .replace(/^#{2}\s+(.+)$/gm, '<h3>$1</h3>')
            .replace(/^#{1}\s+(.+)$/gm, '<h2>$1</h2>')
            .replace(/^>\s*(.+)$/gm, '<blockquote>$1</blockquote>')
            .replace(/^•\s+(.+)$/gm, '<li>$1</li>')
            .replace(/^[-•]\s+(.+)$/gm, '<li>$1</li>')
            .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
            .replace(/\n{2,}/g, '</p><p>')
            .replace(/\n/g, '<br>');
    }

    // ── Chat UI Builder ───────────────────────────────────────────
    function buildChatUI() {
        if (document.getElementById('courtmatePanel')) return;

        const container = document.createElement('div');
        container.id = 'courtmateRoot';
        container.innerHTML = `
        <!-- CourtMate FAB -->
        <button class="courtmate-fab" id="courtmateFab" title="Chat with CourtMate AI">
            <span class="fab-orb"><span class="fab-icon">⚖</span></span>
            <span class="fab-label">CourtMate</span>
        </button>

        <!-- Chat Panel -->
        <div class="courtmate-panel" id="courtmatePanel">
            <div class="cm-header">
                <div class="cm-header-left">
                    <div class="cm-bot-avatar">
                        <div class="cm-avatar-orb"></div>
                        <span class="cm-avatar-icon">⚖</span>
                    </div>
                    <div>
                        <div class="cm-bot-name">CourtMate AI</div>
                        <div class="cm-bot-status">
                            <span class="cm-status-dot"></span>
                            <span id="cmStatusText">Gemini AI Legal Assistant</span>
                        </div>
                    </div>
                </div>
                <div class="cm-header-actions">
                    <button class="cm-btn-icon" id="cmApiBtn" onclick="window.showApiSetup()" title="Setup API Key">🔑</button>
                    <button class="cm-btn-icon" onclick="window.clearChatHistory()" title="Clear Chat">🗑</button>
                    <button class="cm-btn-icon cm-close" onclick="window.toggleCourtMate()" title="Close">✕</button>
                </div>
            </div>

            <!-- API Key Setup Banner (hidden by default) -->
            <div class="cm-api-banner" id="cmApiBanner" style="display:none;">
                <div class="cm-api-banner-text">
                    🔑 <strong>Add Google Gemini API Key</strong> for full AI responses
                </div>
                <div class="cm-api-input-row">
                    <input type="password" id="cmApiKeyInput" placeholder="AIza..." class="cm-api-key-input">
                    <button onclick="window.saveApiKey()" class="cm-api-save-btn">Save</button>
                </div>
                <div style="font-size:10px;opacity:0.6;margin-top:4px;">Get key: <a href="https://aistudio.google.com/app/apikey" target="_blank">Google AI Studio</a></div>
            </div>

            <div class="cm-messages" id="cmMessages"></div>

            <div class="cm-input-area">
                <div class="cm-quick-btns" id="cmQuickBtns">
                    <button onclick="window.sendQuick('Find similar cases for my analyzed case with relevant precedents and citations')">📚 Similar Cases</button>
                    <button onclick="window.sendQuick('How do I search for case status on eCourts India? Explain step by step.')">🔍 eCourts Search</button>
                    <button onclick="window.sendQuick('Explain the Indian Constitution - Fundamental Rights under Articles 14, 19, 21')">🏛 Constitution</button>
                    <button onclick="window.sendQuick('What are the most important IPC sections every lawyer should know?')">📋 IPC Guide</button>
                    <button onclick="window.sendQuick('How to get bail in India? Explain regular, anticipatory, and default bail.')">⚖ Bail Types</button>
                    <button onclick="window.sendQuick('Simplify this legal document for me (paste your document)')">📄 Simplify Document</button>
                </div>
                <div class="cm-input-row">
                    <textarea class="cm-input" id="cmInput"
                        placeholder="Ask about similar cases, simplify documents, search eCourts, Indian Constitution, IPC/CrPC..."
                        rows="1" onkeydown="window.handleCmKeydown(event)" oninput="window.autoResizeCm(this)"></textarea>
                    <button class="cm-send-btn" id="cmSendBtn" onclick="window.sendChatMessage()">➤</button>
                </div>
                <div class="cm-footer-note">⚖ CourtMate — JULE AI | Not a substitute for professional legal counsel</div>
            </div>
        </div>

        <!-- Overlay -->
        <div class="cm-overlay" id="cmOverlay" onclick="window.toggleCourtMate()"></div>
        `;
        document.body.appendChild(container);

        // FAB click
        document.getElementById('courtmateFab').addEventListener('click', window.toggleCourtMate);

        setTimeout(() => {
            addWelcomeMessage();
            checkApiKeyStatus();
        }, 300);
    }

    function checkApiKeyStatus() {
        const config = window.NYAAY_CONFIG || {};
        const provider = config.API_PROVIDER || 'groq';
        let hasKey = false;
        
        if (provider === 'groq') {
            const apiKey = config.GROQ_API_KEY || '';
            hasKey = apiKey && apiKey.startsWith('gsk_');
        } else {
            const apiKey = config.GEMINI_API_KEY || '';
            hasKey = apiKey && apiKey.startsWith('AIza');
        }
        
        const statusEl = document.getElementById('cmStatusText');
        if (statusEl) {
            if (hasKey) {
                statusEl.textContent = provider === 'groq' ? '🟢 Groq AI Legal Assistant' : '🟢 Gemini AI Legal Assistant';
            } else {
                statusEl.textContent = '⚠ No API Key — Limited Mode';
            }
        }
    }

    function addWelcomeMessage() {
        const config = window.NYAAY_CONFIG || {};
        const hasKey = config.GEMINI_API_KEY && config.GEMINI_API_KEY.startsWith('AIza');
        const msg = hasKey
            ? `**Namaste! I'm CourtMate** ⚖ — your Google Gemini AI powered Indian legal assistant.

**I can help you with:**
• 📚 **Find Similar Cases** — Get relevant precedents from Supreme Court & High Courts
• 📄 **Simplify Legal Documents** — Convert complex notices/orders to plain language
• 🔍 **eCourts Search** — Guide you through case tracking on eCourts India
• 🏛️ **Indian Constitution** — Complete knowledge of all 395 Articles & Amendments
• ⚖️ **IPC/CrPC/CPC** — All sections, procedures, punishments, exceptions
• 📖 **Landmark Cases** — 500+ Supreme Court & High Court precedents
• 🔗 **Legal Research** — Indian Kanoon & Lawrato integration

Ask me anything about Indian law!`
            : `**Namaste! I'm CourtMate** ⚖ — your Indian legal assistant.

✅ **API Key Configured!** I'm now powered by Google Gemini AI.

**I can help you with:**
• 📚 Find similar cases for your legal matters
• 📄 Simplify complex legal documents & court notices
• 🔍 Search & track cases on eCourts India
• 🏛️ Indian Constitution - all articles & amendments
• ⚖️ IPC, CrPC, CPC - complete legal knowledge
• 📖 Landmark Supreme Court & High Court cases

What legal question can I help you with?`;
        addBotMessage(msg);
    }

    // ── Message Rendering ─────────────────────────────────────────
    function addUserMessage(text) {
        const msgsEl = document.getElementById('cmMessages');
        if (!msgsEl) return;
        const el = document.createElement('div');
        el.className = 'cm-msg cm-msg-user';
        const safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        el.innerHTML = `<div class="cm-bubble">
            <div class="cm-bubble-text">${safe}</div>
            <div class="cm-bubble-time">${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
        </div>`;
        msgsEl.appendChild(el);
        msgsEl.scrollTop = msgsEl.scrollHeight;
    }

    function addBotMessage(text) {
        const msgsEl = document.getElementById('cmMessages');
        if (!msgsEl) return;
        const el = document.createElement('div');
        el.className = 'cm-msg cm-msg-bot';
        el.innerHTML = `
            <div class="cm-bot-icon-sm">⚖</div>
            <div class="cm-bubble">
                <div class="cm-bubble-sender">CourtMate</div>
                <div class="cm-bubble-text">${renderMarkdown(text)}</div>
                <div class="cm-bubble-time">${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
            </div>`;
        msgsEl.appendChild(el);
        msgsEl.scrollTop = msgsEl.scrollHeight;
    }

    function showTypingIndicator() {
        const msgsEl = document.getElementById('cmMessages');
        if (!msgsEl || document.getElementById('cmTypingIndicator')) return;
        const el = document.createElement('div');
        el.className = 'cm-msg cm-msg-bot';
        el.id = 'cmTypingIndicator';
        el.innerHTML = `<div class="cm-bot-icon-sm">⚖</div>
            <div class="cm-bubble"><div class="cm-typing"><span></span><span></span><span></span></div></div>`;
        msgsEl.appendChild(el);
        msgsEl.scrollTop = msgsEl.scrollHeight;
    }

    function removeTypingIndicator() {
        const el = document.getElementById('cmTypingIndicator');
        if (el) el.remove();
    }

    // ── Send message ──────────────────────────────────────────────
    async function sendMessage(userText) {
        if (!userText || !userText.trim() || isTyping) return;
        userText = userText.trim();

        addUserMessage(userText);

        // Hide quick buttons after first message
        const qb = document.getElementById('cmQuickBtns');
        if (qb) qb.style.display = 'none';

        // Build context: include analyzed case if available
        let contextNote = '';
        if (window.currentAnalysis) {
            const ca = window.currentAnalysis;
            contextNote = `\n\n[User's Current Analyzed Case: Type=${ca.caseType}, Score=${ca.score}%, Risk=${ca.risk}, Outcome=${ca.outcome}%]`;
        }

        chatHistory.push({ role: 'user', content: userText + contextNote });

        isTyping = true;
        const sendBtn = document.getElementById('cmSendBtn');
        if (sendBtn) sendBtn.disabled = true;
        showTypingIndicator();

        try {
            const messages = [
                { role: 'system', content: SYSTEM_PROMPT },
                ...chatHistory.slice(-20) // Keep last 20 messages for context
            ];

            const reply = await callAI(messages);
            removeTypingIndicator();
            addBotMessage(reply);
            chatHistory.push({ role: 'assistant', content: reply });
        } catch (e) {
            removeTypingIndicator();
            addBotMessage('⚠ Something went wrong. Please check your API key and internet connection.');
        } finally {
            isTyping = false;
            if (sendBtn) sendBtn.disabled = false;
        }
    }

    // ── Public API ────────────────────────────────────────────────
    window.toggleCourtMate = function () {
        chatOpen = !chatOpen;
        const panel = document.getElementById('courtmatePanel');
        const overlay = document.getElementById('cmOverlay');
        const fab = document.getElementById('courtmateFab');
        if (panel) panel.classList.toggle('open', chatOpen);
        if (overlay) overlay.classList.toggle('active', chatOpen);
        if (fab) fab.classList.toggle('active', chatOpen);
        if (chatOpen) setTimeout(() => { const i = document.getElementById('cmInput'); if (i) i.focus(); }, 400);
    };

    window.sendChatMessage = function () {
        const input = document.getElementById('cmInput');
        if (!input) return;
        const text = input.value;
        input.value = '';
        input.style.height = 'auto';
        sendMessage(text);
    };

    window.sendQuick = function (text) { sendMessage(text); };

    window.handleCmKeydown = function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            window.sendChatMessage();
        }
    };

    window.autoResizeCm = function (el) {
        el.style.height = 'auto';
        el.style.height = Math.min(el.scrollHeight, 130) + 'px';
    };

    window.clearChatHistory = function () {
        chatHistory = [];
        const msgsEl = document.getElementById('cmMessages');
        if (msgsEl) msgsEl.innerHTML = '';
        const qb = document.getElementById('cmQuickBtns');
        if (qb) qb.style.display = 'flex';
        addWelcomeMessage();
    };

    window.showApiSetup = function () {
        const banner = document.getElementById('cmApiBanner');
        if (!banner) return;
        banner.style.display = banner.style.display === 'none' ? 'block' : 'none';
        if (banner.style.display === 'block') {
            const input = document.getElementById('cmApiKeyInput');
            if (input) input.focus();
        }
    };

    window.saveApiKey = function () {
        const input = document.getElementById('cmApiKeyInput');
        if (!input || !input.value.trim()) return;
        const key = input.value.trim();
        if (!key.startsWith('AIza')) {
            input.style.borderColor = '#e74c3c';
            addBotMessage('❌ That doesn\'t look like a valid Google Gemini API key. Keys start with `AIza`');
            return;
        }
        // Update config at runtime
        if (!window.NYAAY_CONFIG) window.NYAAY_CONFIG = {};
        window.NYAAY_CONFIG.GEMINI_API_KEY = key;
        // Persist in sessionStorage for this session
        sessionStorage.setItem('nyaay_gemini_key', key);

        const banner = document.getElementById('cmApiBanner');
        if (banner) banner.style.display = 'none';
        input.value = '';
        checkApiKeyStatus();
        addBotMessage('✅ **API key saved!** I\'m now powered by Google Gemini AI. Ask me anything about Indian law!');
    };

    window.CourtMate = { sendMessage, chatHistory };

    // ── Restore session-saved key ─────────────────────────────────
    const sessionKey = sessionStorage.getItem('nyaay_gemini_key');
    if (sessionKey) {
        if (!window.NYAAY_CONFIG) window.NYAAY_CONFIG = {};
        window.NYAAY_CONFIG.GEMINI_API_KEY = sessionKey;
    }

    // ── Init ──────────────────────────────────────────────────────
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', buildChatUI);
    } else {
        buildChatUI();
    }
})();
