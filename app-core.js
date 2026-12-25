import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, get, set, update, remove, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

export const firebaseConfig = {
    apiKey: "AIzaSyCjf_UbiZC5Yn1H3RPsOQXGvvL-cF3C52o",
    authDomain: "etb---tt-vereinskalender-2ba3f.firebaseapp.com",
    databaseURL: "https://etb---tt-vereinskalender-2ba3f-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "etb---tt-vereinskalender-2ba3f",
    storageBucket: "etb---tt-vereinskalender-2ba3f.firebasestorage.app",
    messagingSenderId: "661167104896",
    appId: "1:661167104896:web:2811bc38be441467115765"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
export { ref, get, set, update, remove, onValue, signOut };

export const MAX_DOWNLOAD_BYTES = 2 * 1024 * 1024;
export const CLUB_THEMES = [
    { key: 'blue',    label: 'Blau',    dark: '#08437d', main: '#0b5ba8', light: '#1d70b8', soft: '#eef5fc' },
    { key: 'yellow',  label: 'Gelb',    dark: '#854d0e', main: '#ca8a04', light: '#eab308', soft: '#fefce8' },
    { key: 'green',   label: 'Grün',    dark: '#14532d', main: '#15803d', light: '#22c55e', soft: '#f0fdf4' },
    { key: 'red',     label: 'Rot',     dark: '#7f1d1d', main: '#b91c1c', light: '#ef4444', soft: '#fef2f2' },
    { key: 'brown',   label: 'Braun',   dark: '#451a03', main: '#78350f', light: '#b45309', soft: '#fdf8f6' },
    { key: 'purple',  label: 'Lila',    dark: '#4c1d95', main: '#6d28d9', light: '#8b5cf6', soft: '#f5f3ff' },
    { key: 'magenta', label: 'Magenta', dark: '#701a75', main: '#a21caf', light: '#d946ef', soft: '#fdf4ff' }
];
export const THEME_KEYS = new Set(CLUB_THEMES.map(t => t.key));

export const SPORT_ICONS = [
    { key: '🏓', label: 'Tischtennis' },
    { key: '⚽', label: 'Fußball' },
    { key: '🤾', label: 'Handball' },
    { key: '🏀', label: 'Basketball' },
    { key: '🏐', label: 'Volleyball' },
    { key: '🎾', label: 'Tennis' },
    { key: '🏸', label: 'Badminton' },
    { key: '🏃', label: 'Leichtathletik' },
    { key: '🤸', label: 'Turnen' },
    { key: '🏊', label: 'Schwimmen' },
    { key: '🚴', label: 'Radsport' },
    { key: '🥋', label: 'Kampfsport' },
    { key: '🎯', label: 'Darts / Schießen' },
    { key: '🎳', label: 'Kegeln / Bowling' },
    { key: '♟️', label: 'Schach' },
    { key: '💪', label: 'Fitness' },
    { key: '🏛️', label: 'Verwaltung' },
    { key: '🏅', label: 'Sonstige Sportart' }
];

export const weekdayNames = { 0: 'Sonntag', 1: 'Montag', 2: 'Dienstag', 3: 'Mittwoch', 4: 'Donnerstag', 5: 'Freitag', 6: 'Samstag' };
export const dayNamesShort = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
export const monthNames = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export function formatDateISO(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function formatDateDE(iso) {
    if (!iso || !iso.includes('-')) return iso || '';
    const [y, m, d] = iso.split('-');
    return `${d}.${m}.${y}`;
}
export function getClubShortCode(name) {
    const words = (name || 'Verein').trim().split(/\s+/).filter(w => !/^\d+$/.test(w));
    return (words.map(w => w[0]).join('').slice(0, 3) || 'V').toUpperCase();
}
export function formatFileSize(bytes) {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
export function setFeedback(elId, message, isError = false) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.classList.toggle('error', isError);
    el.textContent = message;
}
export function applyClubTheme(themeKey, persistClubId = null) {
    const safeKey = THEME_KEYS.has(themeKey) ? themeKey : 'blue';
    document.documentElement.dataset.theme = safeKey;
    if (persistClubId) {
        try { localStorage.setItem(`clubTheme_${persistClubId}`, safeKey); } catch (_) {}
    }
    return safeKey;
}
export function getRoleLabel(role) {
    const map = {
        vereinsadmin: 'Vereinsadmin',
        kassenwart: 'Kassenwart',
        admin: 'Sparten-Admin',
        captain: 'Captain',
        reader: 'Leser'
    };
    return map[role] || 'Leser';
}
export function isClubAdmin(ctx) {
    return ctx.clubRole === 'vereinsadmin';
}
export function isTreasurer(ctx) {
    return ctx.clubRole === 'kassenwart';
}
export function isDivisionAdmin(ctx) {
    return ctx.divisionRole === 'admin' || ctx.clubRole === 'vereinsadmin';
}
export function canEditDivisionEvents(ctx) {
    return isDivisionAdmin(ctx) || ctx.divisionRole === 'captain';
}
export function slugifyDivisionId(name) {
    return String(name || '').toLowerCase()
        .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
        .replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || `sparte_${Date.now()}`;
}

export async function kickToLogin(notice) {
    try { sessionStorage.setItem('authNotice', notice); } catch (_) {}
    await signOut(auth).catch(() => {});
    window.location.href = 'index.html';
}

/* Dokument- & PDF-Vorschau */
let activePreviewBlobUrl = null;
let previewToken = 0;

export function dataUrlToBlob(dataUrl, fallbackMime = 'application/octet-stream') {
    const parts = (dataUrl || '').split(',');
    if (parts.length < 2) return null;
    const mimeMatch = /data:([^;]+);base64/i.exec(parts[0]);
    const mimeType = (mimeMatch && mimeMatch[1]) || fallbackMime;
    const binary = atob(parts[1]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: mimeType });
}

export function ensurePreviewModal() {
    if (document.getElementById('docPreviewModal')) return;
    const html = `
    <div class="modal-overlay" id="docPreviewModal">
        <div class="modal modal-preview">
            <h2 id="docPreviewTitle">Vorschau</h2>
            <div class="preview-frame-wrap" id="docPreviewBody"></div>
            <div class="modal-actions">
                <a class="btn btn-primary hidden" id="previewDownloadBtn" style="margin-right:auto;">Herunterladen</a>
                <button type="button" class="btn" id="closeDocPreviewModal">Schließen</button>
            </div>
        </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
    document.getElementById('closeDocPreviewModal').addEventListener('click', closeDocPreviewModal);
}

export function closeDocPreviewModal() {
    previewToken += 1;
    const modal = document.getElementById('docPreviewModal');
    const body = document.getElementById('docPreviewBody');
    const dlBtn = document.getElementById('previewDownloadBtn');
    if (modal) modal.classList.remove('open');
    if (body) { body.classList.remove('pdf-mode'); body.innerHTML = ''; }
    if (dlBtn) { dlBtn.classList.add('hidden'); dlBtn.removeAttribute('href'); dlBtn.removeAttribute('download'); }
    if (activePreviewBlobUrl) { URL.revokeObjectURL(activePreviewBlobUrl); activePreviewBlobUrl = null; }
}

async function renderPdfBlobIntoPreview(blob, token) {
    const body = document.getElementById('docPreviewBody');
    body.classList.add('pdf-mode');
    body.innerHTML = '<p style="color:var(--text-muted); font-size:0.9rem;">PDF wird gerendert …</p>';
    try {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        const buffer = await blob.arrayBuffer();
        const pdf = await window.pdfjsLib.getDocument({ data: buffer }).promise;
        if (token !== previewToken) return true;
        body.innerHTML = '';
        const dpr = Math.min(window.devicePixelRatio || 1, 3.5);
        const containerWidth = Math.max(280, body.clientWidth - 24);
        const maxScale = pdf.numPages > 8 ? 3 : 4;
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            if (token !== previewToken) return true;
            const page = await pdf.getPage(pageNum);
            const unscaled = page.getViewport({ scale: 1 });
            const viewport = page.getViewport({ scale: Math.min(maxScale, Math.max(2, (containerWidth / unscaled.width) * dpr)) });
            const wrap = document.createElement('div');
            wrap.className = 'preview-pdf-page-wrap';
            if (pdf.numPages > 1) {
                const label = document.createElement('div');
                label.className = 'preview-pdf-page-label';
                label.textContent = `Seite ${pageNum} / ${pdf.numPages}`;
                wrap.appendChild(label);
            }
            const canvas = document.createElement('canvas');
            canvas.className = 'preview-pdf-page';
            canvas.width = Math.round(viewport.width);
            canvas.height = Math.round(viewport.height);
            const ctx = canvas.getContext('2d', { alpha: false });
            await page.render({ canvasContext: ctx, viewport }).promise;
            wrap.appendChild(canvas);
            body.appendChild(wrap);
        }
        return true;
    } catch (err) {
        console.error('PDF.js render error:', err);
        return false;
    }
}

export async function openPdfBlobInPreview(blob, title, fileName) {
    ensurePreviewModal();
    if (activePreviewBlobUrl) { URL.revokeObjectURL(activePreviewBlobUrl); activePreviewBlobUrl = null; }
    const token = ++previewToken;
    document.getElementById('docPreviewTitle').textContent = title || fileName || 'PDF-Vorschau';
    const body = document.getElementById('docPreviewBody');
    body.innerHTML = ''; body.classList.remove('pdf-mode');
    const dlBtn = document.getElementById('previewDownloadBtn');
    activePreviewBlobUrl = URL.createObjectURL(blob);
    dlBtn.href = activePreviewBlobUrl; dlBtn.download = fileName || 'export.pdf'; dlBtn.classList.remove('hidden');
    document.getElementById('docPreviewModal').classList.add('open');
    if (window.pdfjsLib) {
        const ok = await renderPdfBlobIntoPreview(blob, token);
        if (ok || token !== previewToken) return;
    }
    body.innerHTML = '<p style="padding:1rem; text-align:center; color:var(--text-muted);">Nutze unten links „Herunterladen“.</p>';
}

export async function openDocumentPreview(doc) {
    if (!doc?.dataUrl) return;
    const blob = dataUrlToBlob(doc.dataUrl, doc.mimeType);
    if (!blob) return;
    ensurePreviewModal();
    if (activePreviewBlobUrl) { URL.revokeObjectURL(activePreviewBlobUrl); activePreviewBlobUrl = null; }
    const token = ++previewToken;
    const mime = (blob.type || doc.mimeType || '').toLowerCase();
    const isPdf = mime.includes('pdf') || /\.pdf$/i.test(doc.fileName || '');
    document.getElementById('docPreviewTitle').textContent = doc.title || doc.fileName || 'Vorschau';
    const body = document.getElementById('docPreviewBody');
    body.innerHTML = ''; body.classList.remove('pdf-mode');
    const dlBtn = document.getElementById('previewDownloadBtn');
    activePreviewBlobUrl = URL.createObjectURL(blob);
    dlBtn.href = activePreviewBlobUrl; dlBtn.download = doc.fileName || 'dokument'; dlBtn.classList.remove('hidden');
    document.getElementById('docPreviewModal').classList.add('open');
    if (mime.startsWith('image/')) {
        const img = document.createElement('img');
        img.src = activePreviewBlobUrl; img.alt = doc.fileName || 'Vorschau';
        body.appendChild(img); return;
    }
    if (isPdf && window.pdfjsLib) {
        const ok = await renderPdfBlobIntoPreview(blob, token);
        if (ok || token !== previewToken) return;
    }
    body.innerHTML = '<p style="padding:1rem; text-align:center; color:var(--text-muted);">Keine Direktvorschau verfügbar. Nutze unten links „Herunterladen“.</p>';
}

/* Gemeinsamer Header + Sidebar */
export function renderAppShell(ctx, pageKey, subtitle) {
    const cleanClub = (ctx.clubName || 'Verein').replace(/\s*vereinskalender\s*$/i, '').trim() || 'Verein';
    document.title = `${cleanClub} – ${subtitle}`;
    const activeRoleBadge = pageKey === 'verwaltung' ? ctx.clubRole : (ctx.divisionRole || ctx.clubRole);

    const shellHtml = `
    <header>
        <div class="header-left">
            <button class="burger-btn" id="openSidebar" title="Menü">☰</button>
            <div class="header-titles">
                <h1 id="headerTitle">${cleanClub}</h1>
                <div class="header-subtitle" id="headerSubtitle">${subtitle}</div>
            </div>
        </div>
        <div class="header-right">
            <span class="role-pill" id="roleBadge">${getRoleLabel(activeRoleBadge)}</span>
            <div class="header-logo-wrap" title="Vereinswappen">
                <img id="headerLogoImg" alt="Vereinslogo">
                <span class="logo-fallback" id="headerLogoFallback">${getClubShortCode(cleanClub)}</span>
            </div>
        </div>
    </header>
    <div class="sidebar-overlay" id="sidebarOverlay"></div>
    <aside class="sidebar" id="sidebar">
        <div class="sidebar-header">
            <span>Menü</span>
            <button class="btn" id="closeSidebar" style="padding:0.2rem 0.45rem;">✕</button>
        </div>
        <div class="sidebar-section-label">Vereine</div>
        <div class="sidebar-club-list" id="sidebarClubList"></div>
        <div class="sidebar-divider"></div>
        <a href="verwaltung.html" class="nav-item ${pageKey === 'verwaltung' ? 'active' : ''}">🏛️ Vereinsverwaltung</a>
        <div class="sidebar-divider"></div>
        <div class="sidebar-section-label">Meine Sparten</div>
        <div class="sidebar-divisions" id="sidebarDivisions"></div>
        <div class="sidebar-spacer"></div>
        <div class="sidebar-divider"></div>
        <a href="einstellungen.html" class="nav-item ${pageKey === 'einstellungen' ? 'active' : ''}">⚙️ Einstellungen</a>
        <div class="sidebar-user">${ctx.user.email || ''}</div>
        <button type="button" class="btn btn-danger" id="logoutBtn" style="justify-content:center;">Logout</button>
    </aside>`;

    document.body.insertAdjacentHTML('afterbegin', shellHtml);

    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const toggle = (open) => { sidebar.classList.toggle('open', open); overlay.style.display = open ? 'block' : 'none'; };
    document.getElementById('openSidebar').onclick = () => toggle(true);
    document.getElementById('closeSidebar').onclick = () => toggle(false);
    overlay.onclick = () => toggle(false);
    document.getElementById('logoutBtn').onclick = async () => { await signOut(auth); window.location.href = 'index.html'; };

    // Vereins-Buttons (ersetzen das alte Dropdown)
    const clubListEl = document.getElementById('sidebarClubList');
    Object.entries(ctx.userMemberships || {}).forEach(([id, info]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sidebar-club-btn' + (id === ctx.clubId ? ' active' : '');
        btn.innerHTML = `<span>${info?.clubName || id}</span>${id === ctx.clubId ? '<span>●</span>' : ''}`;
        btn.onclick = async () => {
            if (id === ctx.clubId) { toggle(false); return; }
            await update(ref(db, `users/${ctx.user.uid}`), {
                clubId: id,
                clubName: info?.clubName || id,
                role: info?.role || 'reader',
                activeDivisionId: info?.activeDivisionId || ''
            });
            window.location.href = 'verwaltung.html';
        };
        clubListEl.appendChild(btn);
    });

    // Aufklappbare Sparten-Untermenüs
    const divListEl = document.getElementById('sidebarDivisions');
    const openDivKey = `openDiv_${ctx.clubId}`;
    let expandedDivId = sessionStorage.getItem(openDivKey) || ctx.activeDivisionId || '';

    const memberDivs = ctx.divisions.filter(d => ctx.userDivisionIds.includes(d.id) || isClubAdmin(ctx));
    if (!memberDivs.length) {
        divListEl.innerHTML = '<div style="font-size:0.78rem; color:var(--text-muted); padding:0.25rem 0.45rem;">Noch keiner Sparte zugeteilt.</div>';
    } else {
        memberDivs.forEach((div) => {
            const isOpen = div.id === expandedDivId;
            const toggleBtn = document.createElement('button');
            toggleBtn.type = 'button';
            toggleBtn.className = 'division-toggle-btn' + (isOpen ? ' open' : '');
            toggleBtn.innerHTML = `<span>${div.icon || '🏅'} ${div.name}</span><span>${isOpen ? '▾' : '▸'}</span>`;

            const submenu = document.createElement('div');
            submenu.className = 'division-submenu' + (isOpen ? ' open' : '');

            const links = [
                { key: 'verein', label: 'Mein Verein', href: `verein.html?div=${encodeURIComponent(div.id)}` },
                { key: 'termine', label: 'Termine', href: `termine.html?div=${encodeURIComponent(div.id)}` }
            ];
            if (isClubAdmin(ctx) || ctx.divisionRoles?.[div.id] === 'admin') {
                links.push({ key: 'administration', label: 'Administration', href: `administration.html?div=${encodeURIComponent(div.id)}` });
            }

            links.forEach((lnk) => {
                const a = document.createElement('a');
                a.href = lnk.href;
                a.className = 'nav-item' + (pageKey === lnk.key && div.id === ctx.activeDivisionId ? ' active' : '');
                a.textContent = lnk.label;
                a.onclick = async () => {
                    sessionStorage.setItem(openDivKey, div.id);
                    await update(ref(db, `users/${ctx.user.uid}`), { activeDivisionId: div.id }).catch(() => {});
                };
                submenu.appendChild(a);
            });

            toggleBtn.onclick = () => {
                const currentlyOpen = submenu.classList.contains('open');
                divListEl.querySelectorAll('.division-submenu').forEach(el => el.classList.remove('open'));
                divListEl.querySelectorAll('.division-toggle-btn').forEach(b => { b.classList.remove('open'); b.lastElementChild.textContent = '▸'; });
                if (!currentlyOpen) {
                    submenu.classList.add('open');
                    toggleBtn.classList.add('open');
                    toggleBtn.lastElementChild.textContent = '▾';
                    sessionStorage.setItem(openDivKey, div.id);
                } else {
                    sessionStorage.removeItem(openDivKey);
                }
            };

            divListEl.append(toggleBtn, submenu);
        });
    }

    onValue(ref(db, `clubs/${ctx.clubId}/logo`), (snap) => {
        const dataUrl = snap.val() || '';
        const img = document.getElementById('headerLogoImg');
        const fb = document.getElementById('headerLogoFallback');
        if (img && fb) {
            if (dataUrl) { img.src = dataUrl; img.classList.add('visible'); fb.style.display = 'none'; }
            else { img.removeAttribute('src'); img.classList.remove('visible'); fb.style.display = 'flex'; }
        }
    });
}

/* Zentrale Initialisierung jeder Seite */
export function initApp(callback) {
    onAuthStateChanged(auth, async (user) => {
        if (!user) { window.location.href = 'index.html'; return; }

        const uSnap = await get(ref(db, `users/${user.uid}`));
        const uData = uSnap.val() || {};
        if (!uData?.clubId) { await kickToLogin('Kein Verein zugeordnet.'); return; }

        const clubId = uData.clubId;
        try {
            const cachedTheme = localStorage.getItem(`clubTheme_${clubId}`);
            if (cachedTheme) applyClubTheme(cachedTheme);
        } catch (_) {}

        const dirSnap = await get(ref(db, `clubDirectory/${clubId}`)).catch(() => null);
        if (!dirSnap?.exists() || dirSnap.val()?.status === 'pending' || dirSnap.val()?.status === 'rejected') {
            await kickToLogin('Der Verein ist nicht freigegeben oder existiert nicht mehr.');
            return;
        }
        const clubName = dirSnap.val()?.name || uData.clubName || clubId;

        const banSnap = await get(ref(db, `clubs/${clubId}/bannedUsers/${user.uid}`)).catch(() => null);
        if (banSnap?.exists()) { await kickToLogin(`Dein Zugang für „${clubName}“ wurde gesperrt.`); return; }

        const mSnap = await get(ref(db, `clubs/${clubId}/members/${user.uid}`));
        const mData = mSnap.val() || {};
        let clubRole = mData.role || uData.role || 'reader';
        // Abwärtskompatibilität: bisherige 'admin'-Rolle wird als 'vereinsadmin' behandelt
        if (clubRole === 'admin' && !mData.divisionRoleOnly) clubRole = 'vereinsadmin';

        // Sparten laden
        const divSnap = await get(ref(db, `clubs/${clubId}/divisions`));
        const rawDivs = divSnap.val() || {};
        const divisions = Object.entries(rawDivs)
            .map(([id, val]) => ({ id, name: val?.name || id, icon: val?.icon || '🏅' }))
            .sort((a, b) => a.name.localeCompare(b.name, 'de'));

        // Sparten-Zugehörigkeiten & Rollen des Nutzers
        const rawDivRoles = mData.divisionRoles || {};
        const rawDivIds = mData.divisions ? Object.keys(mData.divisions).filter(k => mData.divisions[k]) : [];
        const userDivisionIds = Array.from(new Set([...rawDivIds, ...Object.keys(rawDivRoles)]));

        const urlParams = new URLSearchParams(window.location.search);
        let activeDivisionId = urlParams.get('div') || uData.activeDivisionId || userDivisionIds[0] || (divisions[0]?.id || '');
        if (activeDivisionId && !divisions.some(d => d.id === activeDivisionId)) {
            activeDivisionId = userDivisionIds[0] || divisions[0]?.id || '';
        }
        const activeDivision = divisions.find(d => d.id === activeDivisionId) || null;
        const divisionRole = rawDivRoles[activeDivisionId] || (clubRole === 'vereinsadmin' ? 'admin' : 'reader');

        const themeSnap = await get(ref(db, `clubs/${clubId}/theme`));
        applyClubTheme(themeSnap.val() || 'blue', clubId);
        onValue(ref(db, `clubs/${clubId}/theme`), (snap) => applyClubTheme(snap.val() || 'blue', clubId));

        const userMemberships = { ...(uData.memberships || {}) };
        userMemberships[clubId] = { clubId, clubName, role: clubRole, team: mData.team || '' };

        const profileData = {
            email: user.email || uData.email || '',
            firstName: uData.firstName || mData.firstName || '',
            lastName: uData.lastName || mData.lastName || '',
            birthDate: uData.birthDate || mData.birthDate || '',
            team: mData.teams?.[activeDivisionId] || mData.team || ''
        };

        const ctx = {
            user, clubId, clubName, clubRole,
            userMemberships, profileData,
            divisions, userDivisionIds,
            divisionRoles: rawDivRoles,
            activeDivisionId, activeDivision, divisionRole
        };

        callback(ctx);
    });
}
