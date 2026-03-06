/* ================================================================
   NYAAY AI — auth.js  (Login Page — Full Multi-Step Auth)
   ================================================================
   FLOW:
     A) Returning user  → username + password → dashboard
     B) New user        → enrollment verify → create pwd → create username → dashboard
   Storage: localStorage  (key: 'nyaay_users')
   Session:  sessionStorage (key: 'nyaay_lawyer')
   ================================================================ */

'use strict';

// ── Allowed enrollment numbers ─────────────────────────────────────
// Generate array of TS/0000/2022 through TS/0099/2022
const ALLOWED_ENROLLMENTS = Array.from({ length: 100 }, (_, i) => {
    const num = String(i).padStart(4, '0');
    return `TS/${num}/2022`;
});

// ── Storage helpers ────────────────────────────────────────────────
const STORE_KEY = 'nyaay_users';

function getUsers() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch { return {}; }
}

function saveUsers(users) {
    localStorage.setItem(STORE_KEY, JSON.stringify(users));
}

function getUser(username) {
    return getUsers()[username.toLowerCase()] || null;
}

function saveUser(username, data) {
    const users = getUsers();
    users[username.toLowerCase()] = data;
    saveUsers(users);
}

// ── Temp state for the new-user flow ──────────────────────────────
let tempEnrollment = '';
let tempPassword   = '';

// ── Panel navigation ───────────────────────────────────────────────
function showPanel(id) {
    document.querySelectorAll('.step-panel').forEach(p => p.classList.remove('active'));
    const panel = document.getElementById(id);
    if (panel) panel.classList.add('active');
}

function setDots(step) {
    // step: 1, 2, or 3  (for new-user flow)
    const dots = document.getElementById('stepDots');
    if (!dots) return;
    if (step === 0) { dots.style.display = 'none'; return; }
    dots.style.display = 'flex';
    for (let i = 1; i <= 3; i++) {
        const d = document.getElementById(`dot${i}`);
        if (!d) continue;
        d.className = 'step-dot';
        if (i < step)  d.classList.add('done');
        if (i === step) d.classList.add('active');
    }
}

function showMsg(id, type, text) {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = `msg-box ${type} show`;
    el.innerHTML = (type === 'error' ? '❌ ' : type === 'success' ? '✅ ' : 'ℹ️ ') + text;
}

function clearMsg(id) {
    const el = document.getElementById(id);
    if (el) { el.className = 'msg-box'; el.textContent = ''; }
}

// ── Called by "New User / Forgot?" link ──────────────────────────
function showEnrollmentEntry(e) {
    e && e.preventDefault();
    clearMsg('enrollMsg');
    document.getElementById('enrollmentNo').value = '';
    setDots(1);
    showPanel('panelEnrollment');
}

// ── Called by "← Back to Login" link ─────────────────────────────
function showReturnPanel(e) {
    e && e.preventDefault();
    setDots(0);
    showPanel('panelReturn');
    tempEnrollment = '';
    tempPassword = '';
}

// ══════════════════════════════════════════════════════════════════
//  PANEL 0 — Returning user login
// ══════════════════════════════════════════════════════════════════
function handleReturnLogin(event) {
    event.preventDefault();
    clearMsg('returnMsg');

    const username = document.getElementById('retUsername').value.trim();
    const password = document.getElementById('retPassword').value;
    const btn      = document.getElementById('returnBtn');
    const btnText  = document.getElementById('return-btn-text');

    if (!username || !password) {
        showMsg('returnMsg', 'error', 'Please enter both username and password.');
        return;
    }

    btn.disabled = true;
    btnText.textContent = '🔄 Authenticating...';
    btn.style.opacity = '0.8';

    setTimeout(() => {
        const user = getUser(username);

        if (!user) {
            showMsg('returnMsg', 'error', 'Username not found. Please register first.');
            resetBtn(btn, btnText, '⚖ Access Legal Dashboard');
            return;
        }

        if (user.password !== hashPwd(password)) {
            showMsg('returnMsg', 'error', 'Incorrect password. Please try again.');
            resetBtn(btn, btnText, '⚖ Access Legal Dashboard');
            return;
        }

        // ✅ Authenticated
        const remember = document.getElementById('rememberMe').checked;
        const session = {
            name:       user.fullName,
            username:   user.username,
            enrollment: user.enrollment,
            loginTime:  new Date().toISOString()
        };
        sessionStorage.setItem('nyaay_lawyer', JSON.stringify(session));
        if (remember) localStorage.setItem('nyaay_last_user', username.toLowerCase());

        btnText.textContent = '✅ Access Granted — Redirecting...';
        btn.style.background = 'linear-gradient(135deg, #27ae60, #2ecc71)';

        setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
    }, 1200);
}

// ══════════════════════════════════════════════════════════════════
//  PANEL 1 — Enrollment number verification
// ══════════════════════════════════════════════════════════════════
function handleEnrollment(event) {
    event.preventDefault();
    clearMsg('enrollMsg');

    const raw      = document.getElementById('enrollmentNo').value.trim();
    const btn      = document.getElementById('enrollBtn');
    const btnText  = document.getElementById('enroll-btn-text');

    if (!raw) {
        showMsg('enrollMsg', 'error', 'Please enter your Enrollment Number.');
        return;
    }

    btn.disabled = true;
    btnText.textContent = '🔄 Verifying...';
    btn.style.opacity = '0.8';

    setTimeout(() => {
        const normalized = raw.trim().toUpperCase();

        if (!ALLOWED_ENROLLMENTS.includes(normalized)) {
            showMsg('enrollMsg', 'error', 'Access Denied. Not Found');
            resetBtn(btn, btnText, '🔍 Verify Enrollment');
            return;
        }

        // Check if this enrollment already has an account 
        const users = getUsers();
        const existing = Object.values(users).find(u => u.enrollment === normalized);
        if (existing) {
            showMsg('enrollMsg', 'info', 'Account already exists for this enrollment. Please login with your username.');
            resetBtn(btn, btnText, '🔍 Verify Enrollment');
            return;
        }

        // ✅ Valid enrollment → proceed
        tempEnrollment = normalized;
        showMsg('enrollMsg', 'success', 'Enrollment verified! Set your password next.');

        setTimeout(() => {
            clearMsg('enrollMsg');
            setDots(2);
            showPanel('panelPassword');
        }, 900);

    }, 1200);
}

// ══════════════════════════════════════════════════════════════════
//  PANEL 2 — Create password
// ══════════════════════════════════════════════════════════════════
function handleCreatePassword(event) {
    event.preventDefault();
    clearMsg('pwdMsg');

    const pwd     = document.getElementById('newPwd').value;
    const confirm = document.getElementById('confirmPwd').value;
    const btn     = document.getElementById('pwdBtn');
    const btnText = document.getElementById('pwd-btn-text');

    // Validate: ≥6 chars + at least one special symbol
    const specialRe = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/;
    if (pwd.length < 6) {
        showMsg('pwdMsg', 'error', 'Password must be at least 6 characters.');
        return;
    }
    if (!specialRe.test(pwd)) {
        showMsg('pwdMsg', 'error', 'Password must contain at least one special symbol (e.g. @, #, !).');
        return;
    }
    if (pwd !== confirm) {
        showMsg('pwdMsg', 'error', 'Passwords do not match. Please re-enter.');
        return;
    }

    btn.disabled = true;
    btnText.textContent = '🔄 Saving...';
    btn.style.opacity = '0.8';

    setTimeout(() => {
        tempPassword = hashPwd(pwd);
        showMsg('pwdMsg', 'success', 'Password set! Now create your username.');
        setTimeout(() => {
            clearMsg('pwdMsg');
            setDots(3);
            showPanel('panelUsername');
        }, 900);
    }, 600);
}

// ══════════════════════════════════════════════════════════════════
//  PANEL 3 — Create username
// ══════════════════════════════════════════════════════════════════
function handleCreateUsername(event) {
    event.preventDefault();
    clearMsg('userMsg');

    const fullName   = document.getElementById('fullName').value.trim();
    const username   = document.getElementById('newUsername').value.trim();
    const btn        = document.getElementById('userBtn');
    const btnText    = document.getElementById('user-btn-text');

    if (fullName.length < 5) {
        showMsg('userMsg', 'error', 'Full name must be at least 5 characters.');
        return;
    }
    if (username.length < 5) {
        showMsg('userMsg', 'error', 'Username must be at least 5 characters.');
        return;
    }
    if (getUser(username)) {
        showMsg('userMsg', 'error', 'This username is already taken. Choose another.');
        return;
    }

    btn.disabled = true;
    btnText.textContent = '🔄 Creating account...';
    btn.style.opacity = '0.8';

    setTimeout(() => {
        const newUser = {
            fullName:   fullName,
            username:   username.toLowerCase(),
            password:   tempPassword,
            enrollment: tempEnrollment,
            createdAt:  new Date().toISOString()
        };
        saveUser(username, newUser);

        // Start session
        sessionStorage.setItem('nyaay_lawyer', JSON.stringify({
            name:       fullName,
            username:   username.toLowerCase(),
            enrollment: tempEnrollment,
            loginTime:  new Date().toISOString()
        }));

        btnText.textContent = '✅ Account Created — Entering Dashboard...';
        btn.style.background = 'linear-gradient(135deg, #27ae60, #2ecc71)';

        tempEnrollment = '';
        tempPassword   = '';

        setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
    }, 800);
}

// ══════════════════════════════════════════════════════════════════
//  Password strength evaluator
// ══════════════════════════════════════════════════════════════════
function evalPwdStrength(val) {
    const fill  = document.getElementById('pwdFill');
    const label = document.getElementById('pwdStrengthLabel');
    if (!fill || !label) return;

    let score = 0;
    if (val.length >= 6) score++;
    if (val.length >= 10) score++;
    if (/[A-Z]/.test(val)) score++;
    if (/[0-9]/.test(val)) score++;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(val)) score++;

    const levels = [
        { pct: '0%',   color: '#e74c3c', label: 'Enter a password' },
        { pct: '20%',  color: '#e74c3c', label: 'Weak' },
        { pct: '40%',  color: '#e67e22', label: 'Fair' },
        { pct: '60%',  color: '#f1c40f', label: 'Good' },
        { pct: '80%',  color: '#2ecc71', label: 'Strong' },
        { pct: '100%', color: '#27ae60', label: '💪 Very Strong' },
    ];
    const lv = levels[Math.min(score, 5)];
    fill.style.width    = lv.pct;
    fill.style.background = lv.color;
    label.textContent   = lv.label;
    label.style.color   = lv.color;
}

// ── Input live validators ─────────────────────────────────────────
function validateFullName(val) {
    const hint = document.getElementById('nameHint');
    if (!hint) return;
    if (val.length >= 5) {
        hint.textContent = '✔ Looks good!';
        hint.className = 'input-hint ok';
    } else {
        hint.textContent = `${5 - val.length} more character(s) needed`;
        hint.className = 'input-hint bad';
    }
}

function validateUsername(val) {
    const hint = document.getElementById('usernameHint');
    if (!hint) return;
    if (val.length < 5) {
        hint.textContent = `${5 - val.length} more character(s) needed`;
        hint.className = 'input-hint bad';
        return;
    }
    if (getUser(val)) {
        hint.textContent = '⚠ Username already taken';
        hint.className = 'input-hint bad';
        return;
    }
    hint.textContent = '✔ Username available!';
    hint.className = 'input-hint ok';
}

// ── Password visibility toggle ────────────────────────────────────
function togglePass(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    if (input.type === 'password') {
        input.type = 'text';
        btn.textContent = '🙈';
    } else {
        input.type = 'password';
        btn.textContent = '👁';
    }
}

// ── Kept for backwards compatibility (login.html still might ref it) ──
function togglePassword() { togglePass('password', document.querySelector('.toggle-pass')); }

// ── Simple hash (not cryptographic — for demo/localStorage use) ────
function hashPwd(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = (h * 0x01000193) >>> 0;
    }
    return h.toString(16);
}

// ── Button reset helper ───────────────────────────────────────────
function resetBtn(btn, btnText, label) {
    btn.disabled = false;
    btn.style.opacity = '1';
    btn.style.background = '';
    btnText.textContent = label;
}

// ══════════════════════════════════════════════════════════════════
//  Background canvas — floating scales animation
// ══════════════════════════════════════════════════════════════════
const canvas = document.getElementById('bg-canvas');
const ctx    = canvas ? canvas.getContext('2d') : null;

function resizeCanvas() {
    if (!canvas) return;
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
}

let scales = [];
class Scale {
    constructor() { this.reset(true); }
    reset(init) {
        this.x = Math.random() * (canvas ? canvas.width : 800);
        this.y = init ? Math.random() * (canvas ? canvas.height : 600) : (canvas ? canvas.height + 50 : 650);
        this.size = Math.random() * 16 + 8;
        this.opacity = Math.random() * 0.08 + 0.02;
        this.vy = -Math.random() * 0.3 - 0.1;
        this.vx = (Math.random() - 0.5) * 0.15;
    }
    update() {
        this.y += this.vy;
        this.x += this.vx;
        this.opacity *= 0.998;
        if (this.y < -50 || this.opacity < 0.01) this.reset(false);
    }
    draw() {
        if (!ctx) return;
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.font = `${this.size}px serif`;
        ctx.fillStyle = '#c9a84c';
        ctx.fillText('⚖', this.x, this.y);
        ctx.restore();
    }
}

function initScales() {
    scales = [];
    for (let i = 0; i < 30; i++) scales.push(new Scale());
}

function animateScales() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    scales.forEach(s => { s.update(); s.draw(); });
    requestAnimationFrame(animateScales);
}

// ── Init ──────────────────────────────────────────────────────────
window.addEventListener('resize', resizeCanvas);

document.addEventListener('DOMContentLoaded', () => {
    resizeCanvas();
    if (canvas) { initScales(); animateScales(); }

    // Auto-fill remembered username
    const lastUser = localStorage.getItem('nyaay_last_user');
    if (lastUser) {
        const retU = document.getElementById('retUsername');
        if (retU) retU.value = lastUser;
    }

    // Check if already logged in this session
    const session = sessionStorage.getItem('nyaay_lawyer');
    if (session) {
        // Optionally auto-redirect; per spec, prompt login again (no auto-redirect)
    }
});
