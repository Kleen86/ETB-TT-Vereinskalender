import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getAuth,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
    getDatabase,
    ref,
    get,
    set,
    update,
    onValue
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

export const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCjf_UbiZC5Yn1H3RPsOQXGvvL-cF3C52o",
    authDomain: "etb---tt-vereinskalender-2ba3f.firebaseapp.com",
    databaseURL: "https://etb---tt-vereinskalender-2ba3f-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "etb---tt-vereinskalender-2ba3f",
    storageBucket: "etb---tt-vereinskalender-2ba3f.firebasestorage.app",
    messagingSenderId: "661167104896",
    appId: "1:661167104896:web:2811bc38be441467115765"
};

export const ROLES = Object.freeze({
    VEREINSADMIN: "vereinsadmin",
    VORSTAND: "vorstand",
    KASSENWART: "kassenwart",
    MITGLIED: "mitglied"
});

export function normalizeRole(role) {
    const r = String(role || "").trim().toLowerCase();
    if (r === "admin" || r === "vereinsadmin") return ROLES.VEREINSADMIN;
    if (r === "vorstand") return ROLES.VORSTAND;
    if (r === "kassenwart") return ROLES.KASSENWART;
    return ROLES.MITGLIED;
}

export function getPermissions(role) {
    const r = normalizeRole(role);
    return {
        role: r,
        canManageClub: r === ROLES.VEREINSADMIN || r === ROLES.VORSTAND,
        canManageRoles: r === ROLES.VEREINSADMIN,
        canManageSections: r === ROLES.VEREINSADMIN || r === ROLES.VORSTAND,
        canManageEvents: r === ROLES.VEREINSADMIN || r === ROLES.VORSTAND,
        canViewDocuments: r === ROLES.VEREINSADMIN || r === ROLES.VORSTAND || r === ROLES.KASSENWART,
        canManageDocuments: r === ROLES.VEREINSADMIN || r === ROLES.VORSTAND || r === ROLES.KASSENWART,
        canViewCashbook: r === ROLES.VEREINSADMIN || r === ROLES.KASSENWART,
        canManageCashbook: r === ROLES.VEREINSADMIN || r === ROLES.KASSENWART
    };
}

export function slugify(value) {
    return String(value || "")
        .toLowerCase()
        .replace(/ä/g, "ae")
        .replace(/ö/g, "oe")
        .replace(/ü/g, "ue")
        .replace(/ß/g, "ss")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 48) || "item";
}

export function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export function formatEur(amount) {
    const num = Number(amount);
    if (!Number.isFinite(num)) return "0,00 €";
    return num.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
}

export function downloadCsv(filename, rows) {
    const csv = rows
        .map(row => row.map(cell => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(";"))
        .join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

export function printHtmlReport(title, bodyHtml) {
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    win.document.write(`<!DOCTYPE html>
<html lang="de"><head><meta charset="UTF-8"><title>${escapeHtml(title)}</title>
<style>
  @page { size: A4 portrait; margin: 14mm; }
  body { font-family: Inter, system-ui, sans-serif; color: #0c2d4e; font-size: 11pt; }
  h1 { font-size: 16pt; margin-bottom: 8px; color: #08437d; }
  table { width: 100%; border-collapse: collapse; margin-top: 10px; }
  th, td { border: 1px solid #c5dcf2; padding: 6px 8px; text-align: left; font-size: 10pt; }
  th { background: #eef5fc; }
</style></head><body><h1>${escapeHtml(title)}</h1>${bodyHtml}
<script>window.onload = () => { window.print(); };<\/script></body></html>`);
    win.document.close();
}

export function initFirebase() {
    const app = getApps().length ? getApps()[0] : initializeApp(FIREBASE_CONFIG);
    return {
        app,
        auth: getAuth(app),
        db: getDatabase(app)
    };
}

export function applyTheme({ primaryColor, secondaryColor, logoUrl, fallbackText = "TP" }) {
    const root = document.documentElement;
    if (primaryColor) {
        root.style.setProperty("--crest-blue", primaryColor);
        root.style.setProperty("--crest-dark", primaryColor);
    }
    if (secondaryColor) {
        root.style.setProperty("--crest-mid", secondaryColor);
    }
    const logos = document.querySelectorAll("[data-club-logo]");
    logos.forEach(img => {
        const fallback = img.parentElement?.querySelector("[data-club-logo-fallback]");
        if (logoUrl) {
            img.src = logoUrl;
            img.style.display = "block";
            if (fallback) fallback.style.display = "none";
        } else {
            img.removeAttribute("src");
            img.style.display = "none";
            if (fallback) {
                fallback.textContent = fallbackText;
                fallback.style.display = "inline";
            }
        }
    });
}

export async function requireClubSession({ onReady, redirectIfUnauth = "index.html" }) {
    const { auth, db } = initFirebase();

    return new Promise((resolve) => {
        onAuthStateChanged(auth, async (user) => {
            if (!user) {
                if (redirectIfUnauth) window.location.href = redirectIfUnauth;
                resolve(null);
                return;
            }

            const [userSnap, platformLogoSnap, dirSnap] = await Promise.all([
                get(ref(db, `users/${user.uid}`)),
                get(ref(db, "platformConfig/logo")).catch(() => null),
                get(ref(db, "clubDirectory")).catch(() => null)
            ]);

            const userData = userSnap.val() || {};
            const memberships = userData.memberships || {};
            const activeClubId = userData.clubId || Object.keys(memberships)[0] || "";

            if (!activeClubId) {
                window.location.href = redirectIfUnauth;
                resolve(null);
                return;
            }

            const [clubSnap, memberSnap] = await Promise.all([
                get(ref(db, `clubs/${activeClubId}`)),
                get(ref(db, `clubs/${activeClubId}/members/${user.uid}`))
            ]);

            const clubData = clubSnap.val() || {};
            const memberData = memberSnap.val() || memberships[activeClubId] || {};
            const role = normalizeRole(memberData.role || userData.role);
            const permissions = getPermissions(role);

            const platformLogo = platformLogoSnap?.val() || "";
            const clubLogo = clubData.theme?.logo || clubData.logo || platformLogo;
            applyTheme({
                primaryColor: clubData.theme?.primaryColor || "#0b5ba8",
                secondaryColor: clubData.theme?.secondaryColor || "#1d70b8",
                logoUrl: clubLogo,
                fallbackText: (clubData.name || "TP").slice(0, 2).toUpperCase()
            });

            const directory = dirSnap?.val() || {};
            const memberClubs = Object.entries(memberships).map(([id, m]) => ({
                id,
                name: m?.clubName || directory[id]?.name || id,
                role: normalizeRole(m?.role),
                status: m?.status || "approved"
            }));

            const session = {
                auth,
                db,
                user,
                userData,
                clubId: activeClubId,
                clubName: clubData.name || userData.clubName || activeClubId,
                clubData,
                role,
                permissions,
                memberships,
                memberClubs,
                platformLogo
            };

            if (typeof onReady === "function") await onReady(session);
            resolve(session);
        });
    });
}

export async function switchActiveClub(db, uid, targetClubId) {
    const [clubSnap, userSnap] = await Promise.all([
        get(ref(db, `clubs/${targetClubId}`)),
        get(ref(db, `users/${uid}`))
    ]);
    const clubName = clubSnap.val()?.name || targetClubId;
    const membership = userSnap.val()?.memberships?.[targetClubId] || {};
    const role = normalizeRole(membership.role || "mitglied");

    await update(ref(db, `users/${uid}`), {
        clubId: targetClubId,
        clubName,
        role
    });
}

export function bindClubSwitcher(selectEl, session, onSwitched) {
    if (!selectEl) return;
    const approvedClubs = session.memberClubs.filter(c => c.status === "approved");
    const list = approvedClubs.length ? approvedClubs : [{ id: session.clubId, name: session.clubName }];

    selectEl.innerHTML = list
        .map(c => `<option value="${escapeHtml(c.id)}" ${c.id === session.clubId ? "selected" : ""}>${escapeHtml(c.name)}</option>`)
        .join("");

    selectEl.addEventListener("change", async () => {
        const nextId = selectEl.value;
        if (!nextId || nextId === session.clubId) return;
        await switchActiveClub(session.db, session.user.uid, nextId);
        if (typeof onSwitched === "function") onSwitched(nextId);
        else window.location.reload();
    });
}

export function mountSharedShell({
    session,
    activeTopTab = "verein", // "verein" | "termine" | "administration"
    burgerContainerId = "burgerMenuMount",
    topNavContainerId = "topNavMount"
}) {
    const { permissions, role } = session;

    const topNavEl = document.getElementById(topNavContainerId);
    if (topNavEl) {
        const items = [
            { id: "verein", label: "Verein", href: "vereinsverwaltung.html", show: true },
            { id: "termine", label: "Termine", href: "termine.html", show: true },
            { id: "administration", label: "Administration", href: "vereinsverwaltung.html?tab=berechtigungen", show: permissions.canManageClub || permissions.canManageRoles }
        ].filter(i => i.show);

        topNavEl.innerHTML = items
            .map(i => `<a class="nav-pill ${activeTopTab === i.id ? "active" : ""}" href="${i.href}">${i.label}</a>`)
            .join("");
    }

    const burgerMount = document.getElementById(burgerContainerId);
    if (burgerMount) {
        const cashbookLink = permissions.canViewCashbook
            ? `<a href="kassenbuch.html" class="burger-item">Kassenbuch</a>`
            : "";

        burgerMount.innerHTML = `
            <button type="button" class="burger-btn" id="burgerToggleBtn" aria-expanded="false" aria-label="Menü öffnen">☰</button>
            <div class="burger-drawer" id="burgerDrawer">
                <div class="burger-meta">
                    <strong>${escapeHtml(session.clubName)}</strong>
                    <span>Rolle: ${escapeHtml(role)}</span>
                </div>
                <a href="vereinsverwaltung.html" class="burger-item">Vereinsverwaltung</a>
                <a href="sparte.html" class="burger-item">Sparten-Ansicht</a>
                <a href="termine.html" class="burger-item">Termine &amp; Kalender</a>
                ${cashbookLink}
                <div class="burger-divider"></div>
                <a href="einstellungen.html" class="burger-item">Einstellungen</a>
                <button type="button" class="burger-item danger" id="burgerLogoutBtn">Logout</button>
            </div>
        `;

        const btn = document.getElementById("burgerToggleBtn");
        const drawer = document.getElementById("burgerDrawer");
        btn?.addEventListener("click", (e) => {
            e.stopPropagation();
            const open = drawer.classList.toggle("open");
            btn.setAttribute("aria-expanded", String(open));
        });
        document.addEventListener("click", (e) => {
            if (!burgerMount.contains(e.target)) {
                drawer?.classList.remove("open");
                btn?.setAttribute("aria-expanded", "false");
            }
        });
        document.getElementById("burgerLogoutBtn")?.addEventListener("click", async () => {
            await signOut(session.auth);
            window.location.href = "index.html";
        });
    }

    // Live-Update für Vereins-Sparten im Burger-/Untermenü bei Bedarf
    const sectionsRef = ref(session.db, `clubs/${session.clubId}/sections`);
    return onValue(sectionsRef, () => {
        // Hook für Seiten, die Sparten-Listen live aktualisieren wollen
    });
}

export async function saveSectionList(db, clubId, sectionsArray) {
    const clean = sectionsArray
        .map(s => ({
            id: s.id || slugify(s.name),
            name: String(s.name || "").trim(),
            icon: s.icon || "🏅"
        }))
        .filter(s => s.name);

    await set(ref(db, `clubs/${clubId}/sections`), clean);
    return clean;
}
