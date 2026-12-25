import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, get, set, update, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

export const firebaseConfig = {
    apiKey: "AIzaSyCjf_UbiZC5Yn1H3RPsOQXGvvL-cF3C52o",
    authDomain: "etb---tt-vereinskalender-2ba3f.firebaseapp.com",
    databaseURL: "https://etb---tt-vereinskalender-2ba3f-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "etb---tt-vereinskalender-2ba3f",
    storageBucket: "etb---tt-vereinskalender-2ba3f.firebasestorage.app",
    messagingSenderId: "661167104896",
    appId: "1:661167104896:web:2811bc38be441467115765"
};

export const CLUB_THEMES = [
    { key: 'blue', label: 'Blau', dark: '#08437d', main: '#0b5ba8', soft: '#eef5fc' },
    { key: 'yellow', label: 'Gelb', dark: '#854d0e', main: '#ca8a04', soft: '#fefce8' },
    { key: 'green', label: 'Grün', dark: '#14532d', main: '#15803d', soft: '#f0fdf4' },
    { key: 'red', label: 'Rot', dark: '#7f1d1d', main: '#b91c1c', soft: '#fef2f2' },
    { key: 'brown', label: 'Braun', dark: '#451a03', main: '#78350f', soft: '#fdf8f6' },
    { key: 'purple', label: 'Lila', dark: '#4c1d95', main: '#6d28d9', soft: '#f5f3ff' },
    { key: 'magenta', label: 'Magenta', dark: '#701a75', main: '#a21caf', soft: '#fdf4ff' }
];
const THEME_KEYS = new Set(CLUB_THEMES.map(t => t.key));

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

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
export function setFeedback(elId, msg, isError = false) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.classList.toggle('error', isError);
    el.textContent = msg;
}
export function applyClubTheme(themeKey, persistClubId = null) {
    const safeKey = THEME_KEYS.has(themeKey) ? themeKey : 'blue';
    document.documentElement.dataset.theme = safeKey;
    if (persistClubId) {
        try { localStorage.setItem(`clubTheme_${persistClubId}`, safeKey); } catch (_) {}
    }
}
export function applyHeaderLogo(dataUrl, fallbackCode) {
    const img = document.getElementById('headerLogoImg');
    const fb = document.getElementById('headerLogoFallback');
    if (fb && fallbackCode) fb.textContent = fallbackCode;
    if (!img || !fb) return;
    if (dataUrl) { img.src = dataUrl; img.classList.add('visible'); fb.style.display = 'none'; }
    else { img.removeAttribute('src'); img.classList.remove('visible'); fb.style.display = 'flex'; }
}

export function getQueryParams() {
    const params = new URLSearchParams(window.location.search);
    return {
        clubId: params.get('club') || '',
        divisionId: params.get('div') || '',
        tab: params.get('tab') || ''
    };
}

function buildShellHtml() {
    return `
    <header>
        <div class="header-left">
            <button type="button" class="burger-btn" id="openSidebar" title="Menü">☰</button>
            <div class="header-titles">
                <h1 id="headerTitle">Teamplay</h1>
                <div class="header-subtitle" id="headerSubtitle">Lade …</div>
            </div>
        </div>
        <div class="header-right">
            <span class="role-pill" id="roleBadge">–</span>
            <div class="header-logo-wrap">
                <img id="headerLogoImg" alt="Logo">
                <span class="logo-fallback" id="headerLogoFallback">TP</span>
            </div>
        </div>
    </header>
    <div class="sidebar-overlay" id="sidebarOverlay"></div>
    <aside class="sidebar" id="sidebar">
        <div class="sidebar-header">
            <span>Vereine &amp; Sparten</span>
            <button type="button" class="btn" id="closeSidebar" style="padding:0.2rem 0.45rem;">✕</button>
        </div>
        <div class="sidebar-section-title">Meine Vereine</div>
        <div class="club-btn-list" id="sidebarClubButtons"></div>
        <div class="sidebar-section-title">Sparten &amp; Bereiche</div>
        <div id="sidebarDivisionsMenu" style="display:flex;flex-direction:column;gap:0.45rem;"></div>
        <a href="einstellungen.html" class="nav-item" id="navSettingsLink">Einstellungen</a>
        <div class="sidebar-spacer"></div>
        <div class="sidebar-user" id="sidebarUserEmail"></div>
        <button type="button" class="btn btn-danger" id="logoutBtn" style="justify-content:center;">Logout</button>
    </aside>`;
}

export function initAppShell({ pageKind, onReady }) {
    const mount = document.getElementById('appShell');
    if (mount) mount.innerHTML = buildShellHtml();

    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const toggleSidebar = (open) => {
        sidebar.classList.toggle('open', open);
        overlay.style.display = open ? 'block' : 'none';
    };
    document.getElementById('openSidebar').onclick = () => toggleSidebar(true);
    document.getElementById('closeSidebar').onclick = () => toggleSidebar(false);
    overlay.onclick = () => toggleSidebar(false);
    document.getElementById('logoutBtn').onclick = async () => { await signOut(auth); window.location.href = 'index.html'; };

    const q = getQueryParams();
    if (pageKind === 'settings') document.getElementById('navSettingsLink')?.classList.add('active');

    onAuthStateChanged(auth, async (user) => {
        if (!user) { window.location.href = 'index.html'; return; }
        document.getElementById('sidebarUserEmail').textContent = user.email || '';

        const uSnap = await get(ref(db, `users/${user.uid}`));
        const uData = uSnap.val() || {};
        const memberships = { ...(uData.memberships || {}) };
        if (uData.clubId && !memberships[uData.clubId]) {
            memberships[uData.clubId] = { clubId: uData.clubId, clubName: uData.clubName || uData.clubId, role: uData.role || 'reader' };
        }
        const clubEntries = Object.entries(memberships);
        if (!clubEntries.length) { window.location.href = 'index.html'; return; }

        const activeClubId = (q.clubId && memberships[q.clubId]) ? q.clubId : (uData.clubId || clubEntries[0][0]);
        const dirSnap = await get(ref(db, `clubDirectory/${activeClubId}`)).catch(() => null);
        const clubName = dirSnap?.val()?.name || memberships[activeClubId]?.clubName || activeClubId;

        const mSnap = await get(ref(db, `clubs/${activeClubId}/members/${user.uid}`));
        const mData = mSnap.val() || {};
        const role = mData.role || memberships[activeClubId]?.role || uData.role || 'reader';

        try {
            const cached = localStorage.getItem(`clubTheme_${activeClubId}`);
            if (cached) applyClubTheme(cached);
        } catch (_) {}

        onValue(ref(db, `clubs/${activeClubId}/theme`), (s) => applyClubTheme(s.val() || 'blue', activeClubId));
        onValue(ref(db, `clubs/${activeClubId}/logo`), (s) => applyHeaderLogo(s.val() || '', getClubShortCode(clubName)));

        document.getElementById('headerTitle').textContent = clubName;
        document.getElementById('roleBadge').textContent = role === 'admin' ? 'Admin' : (role === 'captain' ? 'Captain' : 'Leser');

        // Vereine im Burger-Menü als Buttons
        const clubBtnsWrap = document.getElementById('sidebarClubButtons');
        clubBtnsWrap.innerHTML = '';
        clubEntries.forEach(([cid, info]) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'club-nav-btn' + (cid === activeClubId && pageKind === 'clubAdmin' ? ' active' : '');
            btn.textContent = info?.clubName || cid;
            btn.onclick = () => {
                window.location.href = `vereinsverwaltung.html?club=${encodeURIComponent(cid)}&tab=verwaltung`;
            };
            clubBtnsWrap.appendChild(btn);
        });

        // Sparten laden & Untermenüs (Mein Verein, Termine, Administration) an jede Sparte hängen
        const divSnap = await get(ref(db, `clubs/${activeClubId}/divisions`)).catch(() => null);
        const rawDivs = divSnap?.val() || {};
        const divisions = Object.entries(rawDivs).map(([id, d]) => ({ id, name: d?.name || id, icon: d?.icon || '🏅' }));
        if (!divisions.length) divisions.push({ id: 'gesamt', name: 'Gesamtverein', icon: '🏅' });

        const activeDivId = (q.divisionId && divisions.some(d => d.id === q.divisionId)) ? q.divisionId : divisions[0].id;
        const activeDiv = divisions.find(d => d.id === activeDivId) || divisions[0];

        const menuWrap = document.getElementById('sidebarDivisionsMenu');
        menuWrap.innerHTML = '';
        divisions.forEach((div) => {
            const block = document.createElement('div');
            block.className = 'division-block';
            const heading = document.createElement('div');
            heading.className = 'division-heading';
            heading.textContent = `${div.icon} ${div.name}`;
            block.appendChild(heading);

            const links = [
                { label: 'Mein Verein', href: `sparte-verein.html?club=${encodeURIComponent(activeClubId)}&div=${encodeURIComponent(div.id)}`, kind: 'divClub' },
                { label: 'Termine', href: `sparte-termine.html?club=${encodeURIComponent(activeClubId)}&div=${encodeURIComponent(div.id)}`, kind: 'divCalendar' }
            ];
            if (role === 'admin') {
                links.push({ label: 'Administration', href: `sparte-admin.html?club=${encodeURIComponent(activeClubId)}&div=${encodeURIComponent(div.id)}`, kind: 'divAdmin' });
            }
            links.forEach((l) => {
                const a = document.createElement('a');
                a.className = 'nav-item' + (pageKind === l.kind && div.id === activeDivId ? ' active' : '');
                a.href = l.href;
                a.textContent = l.label;
                block.appendChild(a);
            });
            menuWrap.appendChild(block);
        });

        await onReady({ user, userData: uData, clubId: activeClubId, clubName, divisionId: activeDivId, division: activeDiv, divisions, role, memberData: mData, memberships });
    });
}
