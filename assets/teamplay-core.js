import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, get, update, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyCjf_UbiZC5Yn1H3RPsOQXGvvL-cF3C52o",
    authDomain: "etb---tt-vereinskalender-2ba3f.firebaseapp.com",
    databaseURL: "https://etb---tt-vereinskalender-2ba3f-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "etb---tt-vereinskalender-2ba3f",
    storageBucket: "etb---tt-vereinskalender-2ba3f.firebasestorage.app",
    messagingSenderId: "661167104896",
    appId: "1:661167104896:web:2811bc38be441467115765"
};

const THEME_KEYS = new Set(['blue', 'yellow', 'green', 'red', 'brown', 'purple', 'magenta']);

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

export function applyTheme(themeKey, clubId = null) {
    const safe = THEME_KEYS.has(themeKey) ? themeKey : 'blue';
    document.documentElement.dataset.theme = safe;
    if (clubId) {
        try { localStorage.setItem(`clubTheme_${clubId}`, safe); } catch (_) {}
    }
}

export function getQueryParams() {
    const p = new URLSearchParams(window.location.search);
    return {
        clubId: p.get('club') || '',
        divisionId: p.get('div') || '',
        section: p.get('section') || 'club'
    };
}

export function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

export function setupSidebarControls() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const open = (v) => {
        sidebar.classList.toggle('open', v);
        overlay.style.display = v ? 'block' : 'none';
    };
    document.getElementById('openSidebar')?.addEventListener('click', () => open(true));
    document.getElementById('closeSidebar')?.addEventListener('click', () => open(false));
    overlay?.addEventListener('click', () => open(false));
    document.getElementById('logoutBtn')?.addEventListener('click', async () => {
        await signOut(auth);
        window.location.href = 'index.html';
    });
}

export async function initMultiDivisionShell({ onReady }) {
    setupSidebarControls();
    const params = getQueryParams();

    onAuthStateChanged(auth, async (user) => {
        if (!user) { window.location.href = 'index.html'; return; }
        document.getElementById('sidebarUserEmail').textContent = user.email || '';

        const uSnap = await get(ref(db, `users/${user.uid}`));
        const uData = uSnap.val() || {};
        const memberships = uData.memberships && typeof uData.memberships === 'object'
            ? uData.memberships
            : (uData.clubId ? { [uData.clubId]: { clubId: uData.clubId, clubName: uData.clubName || uData.clubId, role: uData.role || 'reader' } } : {});

        const clubEntries = Object.entries(memberships);
        if (!clubEntries.length) { window.location.href = 'index.html'; return; }

        const activeClubId = (params.clubId && memberships[params.clubId])
            ? params.clubId
            : (uData.clubId && memberships[uData.clubId] ? uData.clubId : clubEntries[0][0]);

        const clubSnap = await get(ref(db, `clubs/${activeClubId}`));
        const clubData = clubSnap.val() || {};
        const activeClubName = clubData.name || memberships[activeClubId]?.clubName || activeClubId;

        const cachedTheme = (() => { try { return localStorage.getItem(`clubTheme_${activeClubId}`); } catch (_) { return null; } })();
        applyTheme(clubData.theme || cachedTheme || 'blue', activeClubId);

        const memberSnap = await get(ref(db, `clubs/${activeClubId}/members/${user.uid}`));
        const memberData = memberSnap.val() || {};
        const role = memberData.role || memberships[activeClubId]?.role || uData.role || 'reader';
        const isAdmin = role === 'admin' || role === 'vereinsadmin';

        document.getElementById('headerTitle').textContent = activeClubName;
        document.getElementById('roleBadge').textContent = isAdmin ? 'Admin' : (role === 'captain' || role === 'spartenleiter' ? 'Spartenleiter' : 'Leser');

        const logoImg = document.getElementById('headerLogoImg');
        const logoFallback = document.getElementById('headerLogoFallback');
        if (clubData.logo) {
            logoImg.src = clubData.logo; logoImg.classList.add('visible'); logoFallback.style.display = 'none';
        } else {
            logoImg.removeAttribute('src'); logoImg.classList.remove('visible');
            logoFallback.textContent = activeClubName.slice(0, 2).toUpperCase();
        }

        // Vereins-Buttons im Burger-Menü (oben in der Vereinsverwaltung)
        const clubListEl = document.getElementById('sidebarClubButtons');
        clubListEl.innerHTML = '';
        clubEntries.forEach(([id, info]) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'club-btn' + (id === activeClubId ? ' active' : '');
            btn.textContent = info?.clubName || id;
            btn.onclick = async () => {
                await update(ref(db, `users/${user.uid}`), { clubId: id, clubName: info?.clubName || id });
                window.location.href = `verein.html?club=${encodeURIComponent(id)}`;
            };
            clubListEl.appendChild(btn);
        });

        // Sparten-Blöcke mit je 3 Untermenüs (Mein Verein, Termine, Administration)
        const divContainer = document.getElementById('sidebarDivisionMenus');
        const renderDivisions = (rawDivs) => {
            divContainer.innerHTML = '';
            const divs = Object.entries(rawDivs || {}).map(([id, d]) => ({
                id,
                name: d?.name || id,
                icon: d?.icon || '🏅'
            }));
            const list = divs.length ? divs : [{ id: 'hauptsparte', name: 'Hauptsparte', icon: '🏅' }];

            list.forEach((div) => {
                const block = document.createElement('div');
                block.className = 'division-block';

                const heading = document.createElement('div');
                heading.className = 'division-heading';
                heading.textContent = `${div.icon} ${div.name}`;
                block.appendChild(heading);

                const links = [
                    { key: 'club', label: 'Mein Verein', adminOnly: false },
                    { key: 'calendar', label: 'Termine', adminOnly: false },
                    { key: 'admin', label: 'Administration', adminOnly: true }
                ];

                links.forEach((item) => {
                    if (item.adminOnly && !isAdmin) return;
                    const a = document.createElement('a');
                    a.className = 'nav-item' + (
                        window.location.pathname.endsWith('sparte.html') &&
                        params.divisionId === div.id &&
                        params.section === item.key ? ' active' : ''
                    );
                    a.href = `sparte.html?club=${encodeURIComponent(activeClubId)}&div=${encodeURIComponent(div.id)}&section=${item.key}`;
                    a.textContent = item.label;
                    block.appendChild(a);
                });

                divContainer.appendChild(block);
            });
        };

        onValue(ref(db, `clubs/${activeClubId}/divisions`), (snap) => renderDivisions(snap.val() || {}));

        await onReady({ user, clubId: activeClubId, clubName: activeClubName, clubData, role, isAdmin, params });
    });
}
