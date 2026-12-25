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

export const SPORT_ICONS = [
    { key: "table-tennis", label: "Tischtennis", emoji: "🏓" },
    { key: "football", label: "Fußball", emoji: "⚽" },
    { key: "handball", label: "Handball", emoji: "🤾" },
    { key: "volleyball", label: "Volleyball", emoji: "🏐" },
    { key: "basketball", label: "Basketball", emoji: "🏀" },
    { key: "tennis", label: "Tennis", emoji: "🎾" },
    { key: "gymnastics", label: "Turnen / Fitness", emoji: "🤸" },
    { key: "swimming", label: "Schwimmen", emoji: "🏊" },
    { key: "running", label: "Leichtathletik", emoji: "🏃" },
    { key: "cycling", label: "Radsport", emoji: "🚴" },
    { key: "badminton", label: "Badminton", emoji: "🏸" },
    { key: "general", label: "Allgemein", emoji: "🏅" }
];

export const CLUB_THEMES = [
    { key: "blue",    label: "Blau",    dark: "#08437d", main: "#0b5ba8", soft: "#eef5fc" },
    { key: "yellow",  label: "Gelb",    dark: "#854d0e", main: "#ca8a04", soft: "#fefce8" },
    { key: "green",   label: "Grün",    dark: "#14532d", main: "#15803d", soft: "#f0fdf4" },
    { key: "red",     label: "Rot",     dark: "#7f1d1d", main: "#b91c1c", soft: "#fef2f2" },
    { key: "brown",   label: "Braun",   dark: "#451a03", main: "#78350f", soft: "#fdf8f6" },
    { key: "purple",  label: "Lila",    dark: "#4c1d95", main: "#6d28d9", soft: "#f5f3ff" },
    { key: "magenta", label: "Magenta", dark: "#701a75", main: "#a21caf", soft: "#fdf4ff" }
];

export const WEEKDAY_NAMES = {
    0: "Sonntag", 1: "Montag", 2: "Dienstag", 3: "Mittwoch",
    4: "Donnerstag", 5: "Freitag", 6: "Samstag"
};
export const DAY_NAMES_SHORT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
export const MONTH_NAMES = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

export const MAX_DOC_BYTES = 2 * 1024 * 1024;
export const POLL_DELETE_AFTER_MS = 3 * 24 * 60 * 60 * 1000;

export function getSportIconEmoji(key) {
    return (SPORT_ICONS.find(i => i.key === key) || SPORT_ICONS[SPORT_ICONS.length - 1]).emoji;
}

export function formatDateISO(date) {
    const d = date instanceof Date ? date : new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function formatDateDE(iso) {
    if (!iso || !iso.includes("-")) return iso || "";
    const [y, m, d] = iso.split("-");
    return `${d}.${m}.${y}`;
}

export function formatEuro(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return "0,00 €";
    return num.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
}

export function getClubShortCode(name) {
    const words = (name || "Verein").trim().split(/\s+/).filter(w => !/^\d+$/.test(w));
    return (words.map(w => w[0]).join("").slice(0, 3) || "V").toUpperCase();
}

export function applyTheme(themeKey, clubId = null) {
    const valid = CLUB_THEMES.some(t => t.key === themeKey) ? themeKey : "blue";
    document.documentElement.dataset.theme = valid;
    if (clubId) {
        try { localStorage.setItem(`clubTheme_${clubId}`, valid); } catch (_) {}
    }
}

export function getRoleLabel(role) {
    switch (role) {
        case "vereinsadmin": return "Vereinsadmin";
        case "kassenwart": return "Kassenwart";
        case "admin": return "Admin";
        case "captain": return "Captain";
        default: return "Leser";
    }
}

export function hasClubAdminAccess(role) {
    return role === "vereinsadmin";
}

export function hasCashbookAccess(role) {
    return role === "kassenwart";
}

export function hasDivisionAdminAccess(role) {
    return role === "vereinsadmin" || role === "admin";
}

export function canEditEventsForRole(role) {
    return role === "vereinsadmin" || role === "admin" || role === "captain";
}

export function dataUrlToBlob(dataUrl, fallbackMime = "application/octet-stream") {
    const parts = (dataUrl || "").split(",");
    if (parts.length < 2) return null;
    const mimeMatch = /data:([^;]+);base64/i.exec(parts[0]);
    const mime = (mimeMatch && mimeMatch[1]) || fallbackMime;
    const bin = atob(parts[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
}

export async function openDocumentPreviewModal({ title, fileName, dataUrl, mimeType }) {
    const modal = document.getElementById("docPreviewModal");
    const titleEl = document.getElementById("docPreviewTitle");
    const bodyEl = document.getElementById("docPreviewBody");
    const dlBtn = document.getElementById("previewDownloadBtn");
    if (!modal || !titleEl || !bodyEl || !dlBtn) return;

    const blob = dataUrlToBlob(dataUrl, mimeType);
    const url = blob ? URL.createObjectURL(blob) : dataUrl;
    titleEl.textContent = title || fileName || "Dokument";
    bodyEl.innerHTML = "";
    bodyEl.classList.remove("pdf-mode");

    if (url) {
        dlBtn.href = url;
        dlBtn.download = fileName || "dokument";
        dlBtn.classList.remove("hidden");
    } else {
        dlBtn.classList.add("hidden");
    }

    const mime = (blob?.type || mimeType || "").toLowerCase();
    const isPdf = mime.includes("pdf") || /\.pdf$/i.test(fileName || "");

    modal.classList.add("open");

    if (mime.startsWith("image/") && url) {
        const img = document.createElement("img");
        img.src = url;
        img.alt = fileName || "Vorschau";
        bodyEl.appendChild(img);
    } else if (isPdf && blob && window.pdfjsLib) {
        bodyEl.classList.add("pdf-mode");
        try {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc =
                "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
            const pdf = await window.pdfjsLib.getDocument({ data: await blob.arrayBuffer() }).promise;
            for (let p = 1; p <= pdf.numPages; p++) {
                const page = await pdf.getPage(p);
                const viewport = page.getViewport({ scale: 1.7 });
                const canvas = document.createElement("canvas");
                canvas.className = "preview-pdf-page";
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
                bodyEl.appendChild(canvas);
            }
        } catch (err) {
            console.error(err);
            bodyEl.innerHTML = `<p style="padding:1rem;text-align:center;">PDF-Vorschau nicht möglich. Bitte herunterladen.</p>`;
        }
    } else {
        bodyEl.innerHTML = `<p style="padding:1rem;text-align:center;">Keine Direktvorschau verfügbar. Bitte herunterladen.</p>`;
    }

    const closeBtn = document.getElementById("closeDocPreviewModal");
    const cleanup = () => {
        modal.classList.remove("open");
        if (blob && url) URL.revokeObjectURL(url);
        closeBtn.removeEventListener("click", cleanup);
    };
    closeBtn.addEventListener("click", cleanup);
}

export function bindSidebarShell(options, onReady) {
    const { pageKey, activeDivisionId = null, activeClubTab = null } = options;
    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("sidebarOverlay");

    const setOpen = (open) => {
        sidebar.classList.toggle("open", open);
        overlay.style.display = open ? "block" : "none";
    };
    document.getElementById("openSidebar")?.addEventListener("click", () => setOpen(true));
    document.getElementById("closeSidebar")?.addEventListener("click", () => setOpen(false));
    overlay?.addEventListener("click", () => setOpen(false));

    onAuthStateChanged(auth, async (user) => {
        if (!user) {
            window.location.href = "index.html";
            return;
        }
        document.getElementById("sidebarUserEmail").textContent = user.email || "";
        document.getElementById("logoutBtn").onclick = async () => {
            await signOut(auth);
            window.location.href = "index.html";
        };

        const uSnap = await get(ref(db, `users/${user.uid}`));
        const uData = uSnap.val() || {};
        const memberships = uData.memberships || {};
        const clubIds = Object.keys(memberships);
        if (!clubIds.length && !uData.clubId) {
            await signOut(auth);
            window.location.href = "index.html";
            return;
        }

        const activeClubId = (uData.clubId && (memberships[uData.clubId] || uData.role === "vereinsadmin"))
            ? uData.clubId
            : clubIds[0];

        const dirSnap = await get(ref(db, `clubDirectory/${activeClubId}`));
        const dirData = dirSnap.val() || {};
        const clubName = dirData.name || memberships[activeClubId]?.clubName || activeClubId;

        const mSnap = await get(ref(db, `clubs/${activeClubId}/members/${user.uid}`));
        const mData = mSnap.val() || {};
        const role = mData.role || memberships[activeClubId]?.role || uData.role || "reader";

        // Theme & Logo laden
        try {
            const cached = localStorage.getItem(`clubTheme_${activeClubId}`);
            if (cached) applyTheme(cached);
        } catch (_) {}

        onValue(ref(db, `clubs/${activeClubId}/theme`), (s) => applyTheme(s.val() || "blue", activeClubId));
        onValue(ref(db, `clubs/${activeClubId}/logo`), (s) => {
            const logoUrl = s.val() || "";
            const img = document.getElementById("headerLogoImg");
            const fb = document.getElementById("headerLogoFallback");
            if (logoUrl) {
                img.src = logoUrl;
                img.classList.add("visible");
                if (fb) fb.style.display = "none";
            } else {
                img.removeAttribute("src");
                img.classList.remove("visible");
                if (fb) {
                    fb.style.display = "flex";
                    fb.textContent = getClubShortCode(clubName);
                }
            }
        });

        document.getElementById("headerTitle").textContent = clubName;
        document.getElementById("roleBadge").textContent = getRoleLabel(role);

        // Vereine-Buttons oben im Menü
        const clubButtonsWrap = document.getElementById("clubButtonsList");
        clubButtonsWrap.innerHTML = "";
        const userClubEntries = Object.entries(memberships);
        if (!userClubEntries.length) userClubEntries.push([activeClubId, { clubName, role }]);

        for (const [cid, info] of userClubEntries) {
            const cDir = await get(ref(db, `clubDirectory/${cid}`)).catch(() => null);
            const cName = cDir.val()?.name || info.clubName || cid;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "club-switch-btn" + (cid === activeClubId ? " active" : "");
            btn.textContent = cName;
            btn.onclick = async () => {
                const targetMember = (await get(ref(db, `clubs/${cid}/members/${user.uid}`))).val() || {};
                const targetRole = targetMember.role || info.role || "reader";
                await update(ref(db, `users/${user.uid}`), {
                    clubId: cid,
                    clubName: cName,
                    role: targetRole
                });
                if (pageKey === "verein" && activeClubTab) {
                    window.location.href = `verein.html?tab=${encodeURIComponent(activeClubTab)}`;
                } else if (pageKey === "termine") {
                    window.location.href = "termine.html";
                } else {
                    window.location.href = "verein.html?tab=verwaltung";
                }
            };
            clubButtonsWrap.appendChild(btn);
        }

        // Oberer Bereich: Vereinsverwaltung (wenn berechtigt)
        const clubAdminNav = document.getElementById("clubAdminNavSection");
        const canSeeClubAdmin = hasClubAdminAccess(role) || hasCashbookAccess(role);
        clubAdminNav.classList.toggle("hidden", !canSeeClubAdmin);
        document.getElementById("navClubAdmin").classList.toggle("active", pageKey === "verein");
        document.getElementById("navClubAdmin").onclick = () => {
            window.location.href = hasCashbookAccess(role) && !hasClubAdminAccess(role)
                ? "verein.html?tab=kassenbuch"
                : "verein.html?tab=verwaltung";
        };

        // Termine
        const navCal = document.getElementById("navCalendar");
        navCal.classList.toggle("active", pageKey === "termine");
        navCal.onclick = () => { window.location.href = "termine.html"; };

        // Sparten untereinander mit klappbarem Untermenü
        const divisionsContainer = document.getElementById("divisionsNavList");
        onValue(ref(db, `clubs/${activeClubId}/divisions`), (snap) => {
            const divsObj = snap.val() || {};
            const allDivs = Object.values(divsObj);
            const memberDivs = Array.isArray(mData.divisions) ? mData.divisions : Object.keys(mData.divisions || {});
            const visibleDivs = (role === "vereinsadmin")
                ? allDivs
                : allDivs.filter(d => memberDivs.includes(d.id));

            divisionsContainer.innerHTML = "";
            visibleDivs.forEach((div) => {
                const isCurrent = pageKey === "sparte" && activeDivisionId === div.id;
                const wrap = document.createElement("div");
                wrap.className = "division-nav-group";

                const toggleBtn = document.createElement("button");
                toggleBtn.type = "button";
                toggleBtn.className = "division-toggle-btn" + (isCurrent ? " active" : "");
                toggleBtn.innerHTML = `<span>${getSportIconEmoji(div.icon)} ${div.name}</span><span>${isCurrent ? "▾" : "▸"}</span>`;

                const subMenu = document.createElement("div");
                subMenu.className = "division-submenu" + (isCurrent ? " open" : "");

                const subItems = [
                    { tab: "training", label: "Training" },
                    { tab: "polls", label: "Umfragen" },
                    { tab: "birthdays", label: "Geburtstage" },
                    { tab: "documents", label: "Dokumente" },
                    { tab: "divisions", label: "Sparten" },
                    { tab: "teams", label: "Mannschaften" },
                    { tab: "permissions", label: "Berechtigungen" }
                ];

                subItems.forEach((item) => {
                    const link = document.createElement("button");
                    link.type = "button";
                    link.className = "division-sub-item";
                    link.textContent = item.label;
                    link.onclick = () => {
                        window.location.href = `sparte.html?div=${encodeURIComponent(div.id)}&tab=${item.tab}`;
                    };
                    subMenu.appendChild(link);
                });

                toggleBtn.onclick = () => {
                    const willOpen = !subMenu.classList.contains("open");
                    if (willOpen && activeDivisionId !== div.id && pageKey !== "sparte") {
                        window.location.href = `sparte.html?div=${encodeURIComponent(div.id)}&tab=training`;
                        return;
                    }
                    subMenu.classList.toggle("open", willOpen);
                    toggleBtn.lastChild.textContent = willOpen ? "▾" : "▸";
                };

                wrap.append(toggleBtn, subMenu);
                divisionsContainer.appendChild(wrap);
            });
        });

        // Einstellungen unten über Logout
        const navSettings = document.getElementById("navSettings");
        navSettings.classList.toggle("active", pageKey === "einstellungen");
        navSettings.onclick = () => { window.location.href = "einstellungen.html"; };

        await onReady({
            user,
            clubId: activeClubId,
            clubName,
            role,
            memberData: mData,
            userData: uData,
            clubDir: dirData
        });
    });
}
