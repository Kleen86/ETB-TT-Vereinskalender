import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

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
    { key: 'blue',    label: 'Blau',    dark: '#08437d', main: '#0b5ba8', light: '#1d70b8', soft: '#eef5fc' },
    { key: 'yellow',  label: 'Gelb',    dark: '#854d0e', main: '#ca8a04', light: '#eab308', soft: '#fefce8' },
    { key: 'green',   label: 'Grün',    dark: '#14532d', main: '#15803d', light: '#22c55e', soft: '#f0fdf4' },
    { key: 'red',     label: 'Rot',     dark: '#7f1d1d', main: '#b91c1c', light: '#ef4444', soft: '#fef2f2' },
    { key: 'brown',   label: 'Braun',   dark: '#451a03', main: '#78350f', light: '#b45309', soft: '#fdf8f6' },
    { key: 'purple',  label: 'Lila',    dark: '#4c1d95', main: '#6d28d9', light: '#8b5cf6', soft: '#f5f3ff' },
    { key: 'magenta', label: 'Magenta', dark: '#701a75', main: '#a21caf', light: '#d946ef', soft: '#fdf4ff' }
];
export const THEME_KEYS = new Set(CLUB_THEMES.map(t => t.key));

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

export function getThemeCacheKey(targetClubId) {
    return `clubTheme_${targetClubId || 'default'}`;
}

export function applyClubTheme(themeKey, persistClubId = null, state = null, onRenderPicker = null) {
    const safeKey = THEME_KEYS.has(themeKey) ? themeKey : 'blue';
    if (state) state.currentClubTheme = safeKey;
    document.documentElement.dataset.theme = safeKey;
    if (persistClubId) {
        try { localStorage.setItem(getThemeCacheKey(persistClubId), safeKey); } catch (_) {}
    }
    if (typeof onRenderPicker === 'function') onRenderPicker();
    return safeKey;
}

export function renderThemePicker(container, { currentRole, currentClubTheme, clubId, themeRef, state, onApplied, onFeedback }) {
    if (!container) return;
    container.innerHTML = '';
    const canEdit = currentRole === 'admin';

    CLUB_THEMES.forEach((t) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'theme-choice-btn' + (t.key === currentClubTheme ? ' active' : '');
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(t.key === currentClubTheme));
        btn.disabled = !canEdit;

        const swatch = document.createElement('span');
        swatch.className = 'theme-swatch';
        swatch.style.background = `linear-gradient(135deg, ${t.dark} 0%, ${t.main} 52%, ${t.soft} 100%)`;

        const label = document.createElement('span');
        label.textContent = t.label;

        btn.append(swatch, label);
        btn.onclick = async () => {
            if (!canEdit || !clubId || !themeRef) return;
            applyClubTheme(t.key, clubId, state, onApplied);
            try {
                await set(themeRef, t.key);
                onFeedback?.('themeFeedback', `Vereinsfarbe „${t.label}“ gespeichert.`);
            } catch (err) {
                console.error('Theme save error:', err);
                onFeedback?.('themeFeedback', `Fehler beim Speichern (${err?.code || 'Firebase-Regeln prüfen'})`, true);
            }
        };
        container.appendChild(btn);
    });
}

export async function kickToLogin(notice, guardState, stopGuardFn) {
    if (guardState.isKickingOut) return;
    guardState.isKickingOut = true;
    if (typeof stopGuardFn === 'function') stopGuardFn();
    try {
        sessionStorage.setItem('authNotice', notice);
    } catch (_) {}
    await signOut(auth).catch(() => {});
    window.location.href = 'index.html';
}

export function createClubRefs(targetClubId) {
    return {
        teamsRef: ref(db, `clubs/${targetClubId}/teams`),
        hallsRef: ref(db, `clubs/${targetClubId}/halls`),
        schedulesRef: ref(db, `clubs/${targetClubId}/trainingSchedules`),
        sessionsRef: ref(db, `clubs/${targetClubId}/trainingSessions`),
        eventsRef: ref(db, `clubs/${targetClubId}/events`),
        logoRef: ref(db, `clubs/${targetClubId}/logo`),
        themeRef: ref(db, `clubs/${targetClubId}/theme`),
        downloadsRef: ref(db, `clubs/${targetClubId}/downloads`),
        pollsRef: ref(db, `clubs/${targetClubId}/polls`),
        joinRequestsRef: ref(db, `clubs/${targetClubId}/joinRequests`),
        bannedRef: ref(db, `clubs/${targetClubId}/bannedUsers`)
    };
}

export function watchClubDirectoryGuard(targetClubId, guardState, onKick, onNameChange) {
    return onValue(ref(db, `clubDirectory/${targetClubId}`), async (snap) => {
        if (guardState.isKickingOut) return;
        if (!snap.exists()) {
            await onKick('Der Verein existiert nicht mehr oder wurde gelöscht.');
            return;
        }
        const val = snap.val() || {};
        if (val.status === 'pending') {
            await onKick('Der Verein wartet noch auf die Freigabe durch den System-Admin.');
            return;
        }
        if (val.status === 'rejected') {
            await onKick('Der Verein wurde vom System-Admin abgelehnt.');
            return;
        }
        if (val.name && typeof onNameChange === 'function') {
            onNameChange(val.name);
        }
    });
}
