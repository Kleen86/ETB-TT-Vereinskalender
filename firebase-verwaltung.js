import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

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

export const DEFAULT_DEPARTMENT_ID = "allgemein";
export const DEFAULT_DEPARTMENT_NAME = "Allgemein";
export const DEFAULT_DEPARTMENT_ICON = "🏅";

export const ROLE_LABELS = {
    admin: "Admin",
    vorstand: "Vorstand",
    kassenwart: "Kassenwart",
    spartenleiter: "Spartenleiter",
    captain: "Captain",
    reader: "Leser"
};

export function normalizeRole(role) {
    const r = String(role || "reader").toLowerCase().trim();
    if (r === "admin" || r === "verein_admin" || r === "club_admin") return "admin";
    if (r === "vorstand" || r === "board" || r === "president") return "vorstand";
    if (r === "kassenwart" || r === "treasurer") return "kassenwart";
    if (r === "spartenleiter" || r === "department_lead" || r === "dept_lead") return "spartenleiter";
    if (r === "captain") return "captain";
    return "reader";
}

export const SPORT_ICONS = [
    { icon: "🏅", label: "Allgemein" },
    { icon: "🏓", label: "Tischtennis" },
    { icon: "⚽", label: "Fußball" },
    { icon: "🏀", label: "Basketball" },
    { icon: "🏐", label: "Volleyball" },
    { icon: "🤾", label: "Handball" },
    { icon: "🎾", label: "Tennis" },
    { icon: "🏸", label: "Badminton" },
    { icon: "🏊", label: "Schwimmen" },
    { icon: "🏃", label: "Leichtathletik" },
    { icon: "🚴", label: "Radsport" },
    { icon: "🤸", label: "Turnen" },
    { icon: "🥊", label: "Boxen / Kampfsport" },
    { icon: "🏒", label: "Hockey / Eishockey" },
    { icon: "⛳", label: "Golf" },
    { icon: "🏹", label: "Bogenschießen" },
    { icon: "🚣", label: "Rudern / Kanu" },
    { icon: "🧗", label: "Klettern" },
    { icon: "🎿", label: "Wintersport" },
    { icon: "🎯", label: "Darts / Schießen" }
];

export const CLUB_THEMES = {
    blue: {
        label: "Königsblau",
        crestBlue: "#0b5ba8",
        crestDark: "#08437d",
        crestMid: "#1d70b8",
        crestSoft: "#eef5fc",
        crestBorder: "#c5dcf2",
        text: "#0c2d4e",
        textMuted: "#547291",
        headerGradient: "linear-gradient(135deg, #08437d 0%, #0b5ba8 60%, #1d70b8 100%)",
        headerGradientHover: "linear-gradient(135deg, #06325e 0%, #08437d 60%, #0b5ba8 100%)",
        headerGradientActive: "linear-gradient(135deg, #04203d 0%, #08437d 60%, #0b5ba8 100%)"
    },
    green: {
        label: "Waldgrün",
        crestBlue: "#15803d",
        crestDark: "#14532d",
        crestMid: "#22c55e",
        crestSoft: "#eefaf2",
        crestBorder: "#bbf7d0",
        text: "#0f3d21",
        textMuted: "#457558",
        headerGradient: "linear-gradient(135deg, #14532d 0%, #15803d 60%, #22c55e 100%)",
        headerGradientHover: "linear-gradient(135deg, #0f3f22 0%, #14532d 60%, #15803d 100%)",
        headerGradientActive: "linear-gradient(135deg, #092b17 0%, #14532d 60%, #15803d 100%)"
    },
    red: {
        label: "Vereinsrot",
        crestBlue: "#b91c1c",
        crestDark: "#7f1d1d",
        crestMid: "#ef4444",
        crestSoft: "#fef2f2",
        crestBorder: "#fecaca",
        text: "#450a0a",
        textMuted: "#8a4b4b",
        headerGradient: "linear-gradient(135deg, #7f1d1d 0%, #b91c1c 60%, #ef4444 100%)",
        headerGradientHover: "linear-gradient(135deg, #5e1313 0%, #7f1d1d 60%, #b91c1c 100%)",
        headerGradientActive: "linear-gradient(135deg, #420c0c 0%, #7f1d1d 60%, #b91c1c 100%)"
    },
    amber: {
        label: "Amber",
        crestBlue: "#b45309",
        crestDark: "#78350f",
        crestMid: "#f59e0b",
        crestSoft: "#fffbeb",
        crestBorder: "#fde68a",
        text: "#451a03",
        textMuted: "#92400e",
        headerGradient: "linear-gradient(135deg, #78350f 0%, #b45309 60%, #f59e0b 100%)",
        headerGradientHover: "linear-gradient(135deg, #5c270a 0%, #78350f 60%, #b45309 100%)",
        headerGradientActive: "linear-gradient(135deg, #401a06 0%, #78350f 60%, #b45309 100%)"
    },
    slate: {
        label: "Schiefer",
        crestBlue: "#334155",
        crestDark: "#0f172a",
        crestMid: "#64748b",
        crestSoft: "#f1f5f9",
        crestBorder: "#cbd5e1",
        text: "#0f172a",
        textMuted: "#475569",
        headerGradient: "linear-gradient(135deg, #0f172a 0%, #334155 60%, #64748b 100%)",
        headerGradientHover: "linear-gradient(135deg, #090e1a 0%, #0f172a 60%, #334155 100%)",
        headerGradientActive: "linear-gradient(135deg, #04070d 0%, #0f172a 60%, #334155 100%)"
    }
};

export function getThemeCacheKey(clubId) {
    return `teamplay_theme_${clubId || "default"}`;
}

export function applyClubTheme(themeKey, clubId, state, onApplied) {
    const key = CLUB_THEMES[themeKey] ? themeKey : "blue";
    const t = CLUB_THEMES[key];
    const root = document.documentElement;
    root.style.setProperty("--crest-blue", t.crestBlue);
    root.style.setProperty("--crest-dark", t.crestDark);
    root.style.setProperty("--crest-mid", t.crestMid);
    root.style.setProperty("--crest-soft", t.crestSoft);
    root.style.setProperty("--crest-border", t.crestBorder);
    root.style.setProperty("--text", t.text);
    root.style.setProperty("--text-muted", t.textMuted);
    root.style.setProperty("--header-gradient", t.headerGradient);
    root.style.setProperty("--header-gradient-hover", t.headerGradientHover);
    root.style.setProperty("--header-gradient-active", t.headerGradientActive);

    if (state) state.currentClubTheme = key;
    if (clubId) {
        try {
            localStorage.setItem(getThemeCacheKey(clubId), key);
        } catch (_) {}
    }
    if (typeof onApplied === "function") onApplied();
}

export function renderThemePicker(container, opts) {
    if (!container) return;
    const {
        currentRole,
        currentClubTheme,
        clubId,
        themeRef,
        state,
        onApplied,
        onFeedback
    } = opts;

    container.innerHTML = "";
    Object.entries(CLUB_THEMES).forEach(([key, cfg]) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "theme-option" + (currentClubTheme === key ? " active" : "");
        btn.disabled = currentRole !== "admin";
        btn.innerHTML = `
            <span class="theme-swatch" style="background:${cfg.headerGradient};"></span>
            <span>${cfg.label}</span>
        `;
        btn.onclick = async () => {
            if (currentRole !== "admin") return;
            applyClubTheme(key, clubId, state, onApplied);
            if (themeRef) {
                const { set } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js");
                await set(themeRef, key);
                if (typeof onFeedback === "function") onFeedback("themeFeedback", `Vereinsfarbe „${cfg.label}“ gespeichert.`);
            }
        };
        container.appendChild(btn);
    });
}

export function createClubRefs(clubId, departmentId = DEFAULT_DEPARTMENT_ID) {
    const base = `clubs/${clubId}`;
    const deptBase = `${base}/departments/${departmentId}`;
    return {
        clubRef: ref(db, base),
        membersRef: ref(db, `${base}/members`),
        departmentsRef: ref(db, `${base}/departments`),
        departmentRef: ref(db, deptBase),
        departmentMembersRef: ref(db, `${deptBase}/members`),
        teamsRef: ref(db, `${deptBase}/teams`),
        hallsRef: ref(db, `${base}/halls`),
        venuesRef: ref(db, `${base}/venues`),
        schedulesRef: ref(db, `${base}/trainingSchedules`),
        deptSchedulesRef: ref(db, `${deptBase}/trainingSchedules`),
        sessionsRef: ref(db, `${deptBase}/trainingSessions`),
        eventsRef: ref(db, `${deptBase}/events`),
        logoRef: ref(db, `${base}/logo`),
        themeRef: ref(db, `${base}/theme`),
        documentsRef: ref(db, `${base}/documents`),
        downloadsRef: ref(db, `${deptBase}/downloads`),
        pollsRef: ref(db, `${deptBase}/polls`),
        joinRequestsRef: ref(db, `${base}/joinRequests`),
        bannedRef: ref(db, `${base}/bannedUsers`),
        roleMatrixRef: ref(db, `${base}/rolePermissionsMatrix`),
        roleAuditRef: ref(db, `${base}/roleAudit`),
        cashbookRef: ref(db, `${base}/cashbook`),
        ledgerRef: ref(db, `${base}/cashbook`)
    };
}

export function normalizeDepartments(rawVal) {
    const list = [];
    if (rawVal && typeof rawVal === "object") {
        Object.entries(rawVal).forEach(([id, data], idx) => {
            if (!data || typeof data !== "object") return;
            list.push({
                id,
                name: (data.name || (id === DEFAULT_DEPARTMENT_ID ? DEFAULT_DEPARTMENT_NAME : id)).trim(),
                icon: data.icon || DEFAULT_DEPARTMENT_ICON,
                order: typeof data.order === "number" ? data.order : idx,
                isDefault: id === DEFAULT_DEPARTMENT_ID || Boolean(data.isDefault)
            });
        });
    }

    if (!list.some(d => d.id === DEFAULT_DEPARTMENT_ID || d.isDefault)) {
        list.unshift({
            id: DEFAULT_DEPARTMENT_ID,
            name: DEFAULT_DEPARTMENT_NAME,
            icon: DEFAULT_DEPARTMENT_ICON,
            order: -1,
            isDefault: true
        });
    }

    list.sort((a, b) => {
        if (a.id === DEFAULT_DEPARTMENT_ID && b.id !== DEFAULT_DEPARTMENT_ID) return -1;
        if (b.id === DEFAULT_DEPARTMENT_ID && a.id !== DEFAULT_DEPARTMENT_ID) return 1;
        return (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name, "de");
    });

    return list;
}

export async function kickToLogin(notice, guardState, stopListener) {
    if (guardState?.isKickingOut) return;
    if (guardState) guardState.isKickingOut = true;
    if (typeof stopListener === "function") stopListener();
    try {
        if (notice) sessionStorage.setItem("teamplay_auth_notice", notice);
    } catch (_) {}
    try {
        await signOut(auth);
    } catch (_) {}
    window.location.href = "index.html";
}

export function watchClubDirectoryGuard(clubId, guardState, onKick, onNameChange) {
    const dirRef = ref(db, `clubDirectory/${clubId}`);
    return onValue(dirRef, (snap) => {
        if (guardState?.isKickingOut) return;
        if (!snap.exists()) {
            onKick("Der Verein existiert nicht mehr oder wurde gelöscht.");
            return;
        }
        const data = snap.val() || {};
        if (data.status === "pending") {
            onKick("Der Verein wartet noch auf die Freigabe durch den System-Admin.");
            return;
        }
        if (data.status === "suspended") {
            onKick("Der Verein wurde vorübergehend gesperrt.");
            return;
        }
        if (data.status === "rejected") {
            onKick("Der Verein wurde vom System-Admin abgelehnt.");
            return;
        }
        if (typeof onNameChange === "function" && data.name) {
            onNameChange(data.name);
        }
    });
}
