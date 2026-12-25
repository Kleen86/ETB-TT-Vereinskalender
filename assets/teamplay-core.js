import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getAuth,
    onAuthStateChanged,
    signOut,
    EmailAuthProvider,
    reauthenticateWithCredential,
    updatePassword
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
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

export const MAX_DOWNLOAD_BYTES = 2 * 1024 * 1024;
export const POLL_MIN_OPTIONS = 1;
export const POLL_MAX_OPTIONS = 20;
export const POLL_DEFAULT_OPTIONS = 3;
export const POLL_DELETE_AFTER_MS = 3 * 24 * 60 * 60 * 1000;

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

export const weekdayNames = {
    0: 'Sonntag', 1: 'Montag', 2: 'Dienstag', 3: 'Mittwoch',
    4: 'Donnerstag', 5: 'Freitag', 6: 'Samstag'
};
export const dayNamesShort = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
export const monthNames = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

export function createTeamplayClient() {
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const db = getDatabase(app);
    return { app, auth, db };
}

export function getThemeCacheKey(clubId) {
    return `clubTheme_${clubId || 'default'}`;
}

export function applyClubTheme(themeKey, persistClubId = null, onAfterApply = null) {
    const safeKey = THEME_KEYS.has(themeKey) ? themeKey : 'blue';
    document.documentElement.dataset.theme = safeKey;
    if (persistClubId) {
        try { localStorage.setItem(getThemeCacheKey(persistClubId), safeKey); } catch (_) {}
    }
    if (typeof onAfterApply === 'function') onAfterApply(safeKey);
    return safeKey;
}

export function getClubShortCode(name) {
    const words = (name || 'Verein').trim().split(/\s+/).filter(w => !/^\d+$/.test(w));
    return (words.map(w => w[0]).join('').slice(0, 3) || 'V').toUpperCase();
}

export function formatDateISO(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

export function formatDateDE(iso) {
    if (!iso || !iso.includes('-')) return iso || '';
    const [y, m, d] = iso.split('-');
    return `${d}.${m}.${y}`;
}

export function getMonday(d) {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(date.setDate(diff));
}

export function getNext7Days() {
    const res = [];
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    for (let i = 0; i < 7; i++) {
        const d = new Date(base);
        d.setDate(base.getDate() + i);
        res.push({ date: d, iso: formatDateISO(d), weekday: d.getDay() });
    }
    return res;
}

export function safeFileSlug(name) {
    return (name || 'Verein').replace(/[^a-zA-Z0-9_-]+/g, '_');
}

export function buildDivisionUrl(clubId, divisionId, section = 'club', extraParams = {}) {
    const url = new URL('sparte.html', window.location.href);
    if (clubId) url.searchParams.set('club', clubId);
    if (divisionId) url.searchParams.set('division', divisionId);
    if (section) url.searchParams.set('section', section);
    Object.entries(extraParams).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
    });
    return url.toString();
}

export function buildClubUrl(clubId) {
    const url = new URL('verein.html', window.location.href);
    if (clubId) url.searchParams.set('club', clubId);
    return url.toString();
}

export function normalizeDivisions(rawDivisions) {
    if (!rawDivisions || typeof rawDivisions !== 'object') {
        return [{ id: 'hauptsparte', name: 'Hauptsparte', icon: '🏅', description: '' }];
    }
    const list = Object.entries(rawDivisions).map(([id, val]) => ({
        id,
        name: val?.name || id,
        icon: val?.icon || '🏅',
        description: val?.description || ''
    }));
    return list.length ? list : [{ id: 'hauptsparte', name: 'Hauptsparte', icon: '🏅', description: '' }];
}

export async function kickToLogin(auth, notice, stopGuardFn = null) {
    if (typeof stopGuardFn === 'function') stopGuardFn();
    try { sessionStorage.setItem('authNotice', notice); } catch (_) {}
    await signOut(auth).catch(() => {});
    window.location.href = 'index.html';
}

export {
    ref,
    get,
    set,
    update,
    remove,
    onValue,
    onAuthStateChanged,
    signOut,
    EmailAuthProvider,
    reauthenticateWithCredential,
    updatePassword
};
