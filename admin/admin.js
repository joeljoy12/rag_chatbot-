<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>CloudDesk AI — Admin</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🗂️</text></svg>" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<script src="https://cdn.tailwindcss.com"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.2.0/umd/react.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.2.0/umd/react-dom.production.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.23.5/babel.min.js"></script>
<style>
  :root{
    --ink:#1A1815;
    --ink-soft:#4A463F;
    --paper:#F6F4EE;
    --paper-2:#EFEBE1;
    --card:#FFFFFF;
    --border:#E2DDD0;
    --sidebar:#171512;
    --sidebar-soft:#2A2620;
    --sidebar-text:#C9C2B4;
    --accent:#9A3324;
    --accent-soft:#F1DAD3;
    --accent-ink:#5C1F15;
    --good:#2F6D4F;
    --good-soft:#DCEDE3;
    --warn:#9A6B08;
    --warn-soft:#F5E6C4;
    --bad:#A3271E;
    --bad-soft:#F5DAD6;
    --info:#3A5A78;
    --info-soft:#DCE6EE;
  }
  @media (prefers-color-scheme: dark){
    :root:not([data-theme="light"]){
      --ink:#EDEAE2; --ink-soft:#B7B0A1; --paper:#141310; --paper-2:#1C1A16;
      --card:#1C1A16; --border:#332F27; --sidebar:#0E0D0B; --sidebar-soft:#1C1A16;
      --sidebar-text:#AFA895; --accent:#D97757; --accent-soft:#3A251E; --accent-ink:#F0C6B8;
      --good:#7FBF9E; --good-soft:#1D3229; --warn:#D9B25C; --warn-soft:#332A14;
      --bad:#E08A82; --bad-soft:#3A201D; --info:#8FB0CC; --info-soft:#1E2A34;
    }
  }
  :root[data-theme="dark"]{
    --ink:#EDEAE2; --ink-soft:#B7B0A1; --paper:#141310; --paper-2:#1C1A16;
    --card:#1C1A16; --border:#332F27; --sidebar:#0E0D0B; --sidebar-soft:#1C1A16;
    --sidebar-text:#AFA895; --accent:#D97757; --accent-soft:#3A251E; --accent-ink:#F0C6B8;
    --good:#7FBF9E; --good-soft:#1D3229; --warn:#D9B25C; --warn-soft:#332A14;
    --bad:#E08A82; --bad-soft:#3A201D; --info:#8FB0CC; --info-soft:#1E2A34;
  }
  * { box-sizing: border-box; }
  html,body{ height:100%; }
  body{
    margin:0; background:var(--paper); color:var(--ink);
    font-family:'Inter',ui-sans-serif,system-ui,-apple-system,sans-serif;
    -webkit-font-smoothing:antialiased;
  }
  ::selection{ background:var(--accent-soft); }
  .tnum{ font-variant-numeric: tabular-nums; }
  .scrollbar-thin::-webkit-scrollbar{ width:8px; height:8px; }
  .scrollbar-thin::-webkit-scrollbar-thumb{ background:var(--border); border-radius:8px; }
  .scrollbar-thin::-webkit-scrollbar-track{ background:transparent; }
  button, input, select, textarea{ font-family:inherit; }
  button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, [tabindex]:focus-visible {
    outline:2px solid var(--accent); outline-offset:2px; border-radius:6px;
  }
  @media (prefers-reduced-motion: reduce){
    *{ transition:none !important; animation:none !important; }
  }
  .fade-in{ animation: fadeIn .18s ease-out; }
  @keyframes fadeIn{ from{opacity:0; transform:translateY(2px);} to{opacity:1; transform:none;} }
  table.data-table { width:100%; border-collapse:separate; border-spacing:0; }
  table.data-table th{ text-align:left; font-size:12px; font-weight:600; color:var(--ink-soft); padding:10px 14px; border-bottom:1px solid var(--border); white-space:nowrap; }
  table.data-table td{ padding:12px 14px; border-bottom:1px solid var(--border); font-size:14px; vertical-align:middle; }
  table.data-table tbody tr:hover{ background:var(--paper-2); }
  table.data-table tbody tr:last-child td{ border-bottom:none; }
  .wrap-x{ overflow-x:auto; }
  .kb-body { max-width: 720px; }
  .auth-shell {
    min-height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 32px 16px;
    background: var(--paper);
  }
  .auth-card {
    width: 100%;
    max-width: 420px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 32px 28px 28px;
    box-shadow: 0 18px 40px rgba(26,24,21,0.08);
  }
</style>
</head>
<body>
<div id="root"></div>
<script type="text/babel" data-presets="react">
const { useState, useMemo, useRef, useEffect } = React;

const API_BASE = window.CLOUDDESK_API_URL || "http://localhost:8000";
const CHAT_URL = window.CLOUDDESK_CHAT_URL || "http://localhost:5173/";
const AUTH_KEY = "cd_admin_token";

function getToken() {
  return localStorage.getItem(AUTH_KEY) || "";
}

function setToken(token) {
  if (token) localStorage.setItem(AUTH_KEY, token);
  else localStorage.removeItem(AUTH_KEY);
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function apiFetch(path, options = {}) {
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...authHeaders(),
    ...(options.headers || {}),
  };
  return fetch(`${API_BASE}${path}`, { ...options, headers });
}

function readApiError(data, fallback) {
  if (!data) return fallback;
  if (typeof data.detail === "string") return data.detail;
  if (Array.isArray(data.detail) && data.detail[0]?.msg) return data.detail[0].msg;
  return fallback;
}

function initials(name) {
  return (name || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

/* ---------------------------- Icon set (inline SVG, no external deps) ---------------------------- */
function Icon({ name, size = 18, className = "" }) {
  const s = size;
  const common = { width: s, height: s, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", className };
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    doc: <><path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M15 2v5h5"/><path d="M8 13h8M8 17h8M8 9h3"/></>,
    chart: <><path d="M4 20V10M11 20V4M18 20v-7"/><path d="M2 20h20"/></>,
    life: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.4"/><path d="M5.2 5.2l4 4M18.8 5.2l-4 4M18.8 18.8l-4-4M5.2 18.8l4-4"/></>,
    users: <><path d="M17 20v-1.6a3.6 3.6 0 0 0-3.6-3.6H6.6A3.6 3.6 0 0 0 3 18.4V20"/><circle cx="9.8" cy="7.6" r="3.4"/><path d="M21 20v-1.6a3.4 3.4 0 0 0-2.4-3.26"/><path d="M15 4.2a3.4 3.4 0 0 1 0 6.6"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 13a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.56V19a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 13a1.7 1.7 0 0 0-1.56-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 6.4a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 1.6a1.7 1.7 0 0 0 1-1.56V0"/></>,
    help: <><circle cx="12" cy="12" r="9"/><path d="M9.2 9.2a2.8 2.8 0 1 1 3.9 2.55c-.75.36-1.1.8-1.1 1.65"/><path d="M12 17.2h.01"/></>,
    bell: <><path d="M18 8a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6"/><path d="M10 20a2 2 0 0 0 4 0"/></>,
    chevronLeft: <path d="M15 18l-6-6 6-6"/>,
    chevronRight: <path d="M9 18l6-6-6-6"/>,
    chevronDown: <path d="M6 9l6 6 6-6"/>,
    search: <><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></>,
    upload: <><path d="M12 16V4"/><path d="M6 10l6-6 6 6"/><path d="M4 20h16"/></>,
    download: <><path d="M12 4v12"/><path d="M6 12l6 6 6-6"/><path d="M4 20h16"/></>,
    trash: <><path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/></>,
    eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></>,
    refresh: <><path d="M3 12a9 9 0 0 1 15.4-6.4L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.4 6.4L3 16"/><path d="M3 21v-5h5"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    x: <><path d="M6 6l12 12M18 6L6 18"/></>,
    check: <path d="M20 6L9 17l-5-5"/>,
    filter: <path d="M4 5h16l-6 8v6l-4-2v-4z"/>,
    dots: <><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></>,
    building: <><rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 8h1M14 8h1M9 12h1M14 12h1M9 16h1M14 16h1"/></>,
    palette: <><circle cx="12" cy="12" r="9"/><circle cx="8.2" cy="10" r="1.3" fill="currentColor"/><circle cx="12" cy="7.5" r="1.3" fill="currentColor"/><circle cx="15.8" cy="10" r="1.3" fill="currentColor"/><path d="M12 21a2 2 0 0 1-2-2c0-1 .8-1.2.8-2.2 0-.9-.8-1.3-1.8-1.3H8a4 4 0 0 1 0-8"/></>,
    userCircle: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.2 18.2a6 6 0 0 1 11.6 0"/></>,
    key: <><circle cx="8" cy="15" r="4"/><path d="M11 12l8-8"/><path d="M16 7l2 2"/><path d="M13 10l2 2"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></>,
    tag: <><path d="M11.3 3H5a2 2 0 0 0-2 2v6.3a2 2 0 0 0 .6 1.4l8.3 8.3a2 2 0 0 0 2.8 0l6.3-6.3a2 2 0 0 0 0-2.8l-8.3-8.3a2 2 0 0 0-1.4-.6z"/><circle cx="8" cy="8" r="1.3" fill="currentColor" stroke="none"/></>,
    inbox: <><path d="M4 4h16l2 8v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/><path d="M2 12h5l1.5 3h7L17 12h5"/></>,
    trend: <><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></>,
    note: <><path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M8 8h8M8 12h8M8 16h5"/></>,
    layers: <><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/><path d="M3 8l9 5 9-5"/></>,
    checkCircle: <><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.4 2.4L16 10"/></>,
  };
  return <svg {...common}>{paths[name] || null}</svg>;
}

/* ---------------------------- Mock data ---------------------------- */
const ORG = { name: "Northwind Analytics", admin: "Priya Nandakumar" };

const initialDocuments = [
  { id: "d1", name: "Refund & Returns Policy.pdf", type: "PDF", size: "482 KB", uploadedBy: "Priya N.", updated: "2h ago", status: "Ready" },
  { id: "d2", name: "Enterprise Pricing Sheet.docx", type: "DOCX", size: "128 KB", uploadedBy: "Marcus T.", updated: "5h ago", status: "Ready" },
  { id: "d3", name: "API Onboarding Guide.md", type: "MD", size: "64 KB", uploadedBy: "Priya N.", updated: "1d ago", status: "Processing" },
  { id: "d4", name: "SLA Terms Q3.pdf", type: "PDF", size: "310 KB", uploadedBy: "Elena V.", updated: "1d ago", status: "Ready" },
  { id: "d5", name: "Billing FAQ (Internal).docx", type: "DOCX", size: "88 KB", uploadedBy: "Marcus T.", updated: "2d ago", status: "Failed" },
  { id: "d6", name: "Account Security Overview.pdf", type: "PDF", size: "215 KB", uploadedBy: "Elena V.", updated: "3d ago", status: "Ready" },
  { id: "d7", name: "Feature Changelog — Sept.md", type: "MD", size: "42 KB", uploadedBy: "Priya N.", updated: "4d ago", status: "Ready" },
  { id: "d8", name: "Data Processing Agreement.pdf", type: "PDF", size: "540 KB", uploadedBy: "Elena V.", updated: "6d ago", status: "Ready" },
];

const initialSupport = [
  { id: "s1", customer: "Dana Whitfield", email: "dana@harboroak.co", subject: "Can't export invoice history", date: "Sep 17, 9:12 AM", status: "New", priority: "High", assigned: "Unassigned",
    body: "Hi team, I'm trying to export our last 12 months of invoices from the billing tab but the download just spins. Tried on Chrome and Safari.", notes: [] },
  { id: "s2", customer: "Omar Delgado", email: "omar@delgado-labs.io", subject: "Knowledge base not answering plan questions", date: "Sep 17, 8:04 AM", status: "In progress", priority: "Medium", assigned: "Elena V.",
    body: "The assistant keeps saying it doesn't have pricing info even though we uploaded the pricing sheet last week. Can someone check the index?", notes: ["Re-indexed pricing sheet, monitoring accuracy."] },
  { id: "s3", customer: "Fiona Cross", email: "fiona@crossmedia.com", subject: "Seat count discrepancy", date: "Sep 16, 4:41 PM", status: "In progress", priority: "Medium", assigned: "Marcus T.",
    body: "Our invoice shows 24 seats but we only have 19 active users. Can you confirm the billed count?", notes: [] },
  { id: "s4", customer: "Tobias Reyes", email: "tobias@reyesbuilt.com", subject: "Refund request — duplicate charge", date: "Sep 16, 11:02 AM", status: "Resolved", priority: "High", assigned: "Priya N.",
    body: "We were charged twice for August. Please refund the duplicate.", notes: ["Confirmed duplicate charge.", "Refund issued, ref #8841."] },
  { id: "s5", customer: "Grace Lindqvist", email: "grace@lindqvist.se", subject: "SSO login loop", date: "Sep 15, 2:20 PM", status: "New", priority: "Low", assigned: "Unassigned",
    body: "Users on the SSO plan are getting redirected back to login repeatedly since this morning.", notes: [] },
  { id: "s6", customer: "Ben Ochieng", email: "ben@savannafin.com", subject: "Request for usage report", date: "Sep 14, 9:55 AM", status: "Resolved", priority: "Low", assigned: "Marcus T.",
    body: "Could you send a breakdown of our API usage for August?", notes: ["Sent CSV export."] },
];

const initialLeads = [
  { id: "l1", name: "Harper Okafor", email: "harper@brightloop.ai", company: "Brightloop", date: "Sep 17", source: "Chat widget", status: "New", notes: "Asked about enterprise SSO." },
  { id: "l2", name: "Wesley Chan", email: "wes@ironforgeco.com", company: "Ironforge Co.", date: "Sep 16", source: "Pricing page", status: "Contacted", notes: "Follow-up call booked for Thu." },
  { id: "l3", name: "Amara Osei", email: "amara@dune-systems.com", company: "Dune Systems", date: "Sep 16", source: "Chat widget", status: "Qualified", notes: "50-seat estimate sent." },
  { id: "l4", name: "Leo Marchetti", email: "leo@marchetti.studio", company: "Marchetti Studio", date: "Sep 15", source: "Referral", status: "Converted", notes: "Closed — annual plan." },
  { id: "l5", name: "Ines Dubois", email: "ines@duboistax.fr", company: "Dubois & Partners", date: "Sep 14", source: "Chat widget", status: "New", notes: "Asked about EU data residency." },
  { id: "l6", name: "Caleb Njoroge", email: "caleb@savco.io", company: "Savco", date: "Sep 12", source: "Pricing page", status: "Contacted", notes: "Requested a demo." },
];

const activityFeed = [
  { icon: "doc", text: "SLA Terms Q3.pdf uploaded", user: "Elena V.", time: "12 min ago" },
  { icon: "inbox", text: "New support request — \u201cCan't export invoice history\u201d", user: null, time: "48 min ago" },
  { icon: "users", text: "New lead captured — Harper Okafor, Brightloop", user: null, time: "1h ago" },
  { icon: "refresh", text: "Knowledge base re-indexed (312 documents)", user: null, time: "2h ago" },
  { icon: "doc", text: "Billing FAQ (Internal).docx failed to process", user: "Marcus T.", time: "2d ago" },
  { icon: "trash", text: "Old Vendor Agreement.pdf deleted", user: "Priya N.", time: "3d ago" },
  { icon: "doc", text: "API Onboarding Guide.md updated", user: "Priya N.", time: "3d ago" },
];

const activityOverTime = {
  "7": [42, 51, 47, 63, 58, 39, 44],
  "30": [180,190,175,210,225,205,230,240,215,205,198,220,235,250,241,229,218,232,246,255,260,248,239,251,262,270,258,244,236,249],
  "90": Array.from({length: 90}, (_,i)=> Math.round(200 + 60*Math.sin(i/7) + (i*1.4) + (Math.random()*20-10))),
};
const popularTopics = [
  { topic: "Pricing & plans", count: 412 },
  { topic: "Billing & invoices", count: 358 },
  { topic: "Account access", count: 274 },
  { topic: "Feature availability", count: 201 },
  { topic: "Refund policy", count: 163 },
];
const unresolvedQuestions = [
  { q: "Does the Enterprise plan include SSO for all seats or just admins?", date: "Sep 17", status: "Escalated", },
  { q: "Can I get a prorated refund if I downgrade mid-cycle?", date: "Sep 16", status: "Escalated" },
  { q: "Is there a data residency option for the EU?", date: "Sep 15", status: "Open" },
  { q: "Why does my usage report not match the dashboard total?", date: "Sep 14", status: "Open" },
];

const teamMembers = [
  { name: "Priya Nandakumar", email: "priya@northwindanalytics.com", role: "Owner" },
  { name: "Marcus Tan", email: "marcus@northwindanalytics.com", role: "Admin" },
  { name: "Elena Vasquez", email: "elena@northwindanalytics.com", role: "Member" },
];

/* ---------------------------- Small building blocks ---------------------------- */
function Badge({ tone = "info", children }) {
  const map = {
    good: { bg: "var(--good-soft)", fg: "var(--good)" },
    warn: { bg: "var(--warn-soft)", fg: "var(--warn)" },
    bad: { bg: "var(--bad-soft)", fg: "var(--bad)" },
    info: { bg: "var(--info-soft)", fg: "var(--info)" },
    neutral: { bg: "var(--paper-2)", fg: "var(--ink-soft)" },
    accent: { bg: "var(--accent-soft)", fg: "var(--accent-ink)" },
  };
  const c = map[tone] || map.info;
  return (
    <span style={{ background: c.bg, color: c.fg }} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap">
      {children}
    </span>
  );
}

function statusTone(status) {
  const s = (status || "").toLowerCase();
  if (["ready","resolved","converted","healthy"].includes(s)) return "good";
  if (["processing","in progress","contacted","open"].includes(s)) return "info";
  if (["failed","escalated"].includes(s)) return "bad";
  if (["new"].includes(s)) return "accent";
  if (["qualified"].includes(s)) return "warn";
  return "neutral";
}
function priorityTone(p) {
  const s = (p || "").toLowerCase();
  if (s === "high") return "bad";
  if (s === "medium") return "warn";
  return "neutral";
}

function Button({ children, variant = "secondary", size = "md", icon, onClick, className = "", ...rest }) {
  const base = "inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = { sm: "text-xs px-2.5 py-1.5", md: "text-sm px-3.5 py-2", lg: "text-sm px-4 py-2.5" };
  const styles = {
    primary: { background: "var(--accent)", color: "#fff" },
    secondary: { background: "var(--card)", color: "var(--ink)", border: "1px solid var(--border)" },
    ghost: { background: "transparent", color: "var(--ink-soft)" },
    danger: { background: "var(--bad)", color: "#fff" },
  };
  return (
    <button onClick={onClick} className={`${base} ${sizes[size]} ${className}`} style={styles[variant]} {...rest}>
      {icon && <Icon name={icon} size={size === "sm" ? 14 : 16} />}
      {children}
    </button>
  );
}

function Card({ children, className = "", padded = true, style={} }) {
  return (
    <div className={`rounded-2xl ${className}`} style={{ background: "var(--card)", border: "1px solid var(--border)", padding: padded ? "20px" : 0, ...style }}>
      {children}
    </div>
  );
}

function Input({ icon, className = "", ...rest }) {
  return (
    <div className={`relative ${className}`}>
      {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--ink-soft)" }}><Icon name={icon} size={15} /></span>}
      <input
        {...rest}
        className="w-full rounded-lg text-sm py-2"
        style={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--ink)", paddingLeft: icon ? "34px" : "12px", paddingRight: "12px" }}
      />
    </div>
  );
}

function Select({ value, onChange, options, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value} onChange={onChange}
        className="w-full appearance-none rounded-lg text-sm py-2 pl-3 pr-8"
        style={{ background: "var(--card)", border: "1px solid var(--border)", color: "var(--ink)" }}
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--ink-soft)" }}><Icon name="chevronDown" size={14} /></span>
    </div>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex items-center justify-between gap-4 cursor-pointer py-2">
      <span className="text-sm" style={{ color: "var(--ink)" }}>{label}</span>
      <button
        role="switch" aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors"
        style={{ background: checked ? "var(--accent)" : "var(--border)" }}
      >
        <span className="inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform" style={{ transform: checked ? "translateX(18px)" : "translateX(3px)" }} />
      </button>
    </label>
  );
}

function EmptyState({ icon, title, body, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl" style={{ background: "var(--paper-2)", color: "var(--ink-soft)" }}>
        <Icon name={icon} size={26} />
      </div>
      <div className="text-base font-semibold mb-1" style={{ color: "var(--ink)" }}>{title}</div>
      <div className="text-sm mb-5 max-w-xs" style={{ color: "var(--ink-soft)" }}>{body}</div>
      {actionLabel && <Button variant="primary" icon="plus" onClick={onAction}>{actionLabel}</Button>}
    </div>
  );
}

function Modal({ open, onClose, title, children, footer, width = 480 }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(20,18,14,0.45)" }} onMouseDown={(e)=>{ if(e.target===e.currentTarget) onClose(); }}>
      <div className="fade-in w-full rounded-2xl overflow-hidden" style={{ maxWidth: width, background: "var(--card)", border: "1px solid var(--border)", boxShadow: "0 24px 60px rgba(0,0,0,0.25)" }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
          <h3 className="text-base font-semibold" style={{ color: "var(--ink)" }}>{title}</h3>
          <button onClick={onClose} style={{ color: "var(--ink-soft)" }} aria-label="Close"><Icon name="x" size={18} /></button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 px-5 py-4" style={{ borderTop: "1px solid var(--border)" }}>{footer}</div>}
      </div>
    </div>
  );
}

function Toast({ toasts }) {
  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2">
      {toasts.map(t => (
        <div key={t.id} className="fade-in flex items-center gap-2 rounded-xl px-4 py-3 text-sm shadow-lg" style={{ background: "var(--ink)", color: "var(--paper)" }}>
          <Icon name={t.tone === "bad" ? "x" : "checkCircle"} size={16} />
          {t.msg}
        </div>
      ))}
    </div>
  );
}

/* ---------------------------- Sparkline / line chart (pure SVG) ---------------------------- */
function LineChart({ data, height = 220, color = "var(--accent)" }) {
  const w = 760;
  const pad = 28;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = (max - min) || 1;
  const stepX = (w - pad * 2) / (data.length - 1);
  const points = data.map((v, i) => {
    const x = pad + i * stepX;
    const y = pad + (1 - (v - min) / range) * (height - pad * 2);
    return [x, y];
  });
  const path = points.map((p, i) => (i === 0 ? `M ${p[0]},${p[1]}` : `L ${p[0]},${p[1]}`)).join(" ");
  const areaPath = `${path} L ${points[points.length-1][0]},${height-pad} L ${points[0][0]},${height-pad} Z`;
  const gridLines = 4;
  return (
    <svg viewBox={`0 0 ${w} ${height}`} className="w-full" style={{ maxHeight: height }}>
      <defs>
        <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.16" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: gridLines + 1 }).map((_, i) => {
        const y = pad + (i * (height - pad * 2)) / gridLines;
        return <line key={i} x1={pad} x2={w - pad} y1={y} y2={y} stroke="var(--border)" strokeWidth="1" />;
      })}
      <path d={areaPath} fill="url(#areaFill)" stroke="none" />
      <path d={path} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={i === points.length - 1 ? 3.5 : 0} fill={color} />
      ))}
    </svg>
  );
}

/* ---------------------------- Sidebar ---------------------------- */
const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: "grid" },
  { key: "conversations", label: "Conversations", icon: "inbox" },
  { key: "documents", label: "Documents", icon: "doc" },
  { key: "analytics", label: "Analytics", icon: "chart" },
  { key: "support", label: "Support requests", icon: "life" },
  { key: "leads", label: "Leads", icon: "users" },
  { key: "settings", label: "Settings", icon: "settings" },
];

function Sidebar({ page, setPage, collapsed, setCollapsed, mobileOpen, setMobileOpen, currentUser, onLogout }) {
  const width = collapsed ? 76 : 240;
  const content = (
    <div className="h-full flex flex-col" style={{ background: "var(--sidebar)", color: "var(--sidebar-text)" }}>
      <div className="flex items-center gap-2.5 px-4 h-16 shrink-0" style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg shrink-0" style={{ background: "var(--accent)", color: "#fff" }}>
          <Icon name="layers" size={17} />
        </div>
        {!collapsed && <span className="font-semibold text-[15px]" style={{ color: "#F3F0E8" }}>CloudDesk AI</span>}
      </div>

      <nav className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        {NAV_ITEMS.map(item => {
          const active = page === item.key;
          return (
            <button
              key={item.key}
              onClick={() => { setPage(item.key); setMobileOpen(false); }}
              className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors"
              style={{
                background: active ? "var(--sidebar-soft)" : "transparent",
                color: active ? "#F3F0E8" : "var(--sidebar-text)",
                fontWeight: active ? 600 : 500,
                justifyContent: collapsed ? "center" : "flex-start",
              }}
              title={collapsed ? item.label : undefined}
            >
              <Icon name={item.icon} size={18} />
              {!collapsed && <span>{item.label}</span>}
              {active && !collapsed && <span className="ml-auto h-1.5 w-1.5 rounded-full" style={{ background: "var(--accent)" }} />}
            </button>
          );
        })}
      </nav>

      <div className="px-2.5 py-3 space-y-1" style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <a
          href={CHAT_URL}
          target="_blank"
          rel="noreferrer"
          className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm"
          style={{ justifyContent: collapsed ? "center" : "flex-start", color: "inherit", textDecoration: "none" }}
        >
          <Icon name="life" size={18} />
          {!collapsed && <span>Open chat widget</span>}
        </a>
        <button className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm" style={{ justifyContent: collapsed ? "center" : "flex-start" }}>
          <Icon name="help" size={18} />
          {!collapsed && <span>Help &amp; support</span>}
        </button>
        <button onClick={onLogout} className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm" style={{ justifyContent: collapsed ? "center" : "flex-start" }}>
          <Icon name="logout" size={18} />
          {!collapsed && <span>Log out</span>}
        </button>
        <div className="flex items-center gap-3 rounded-lg px-3 py-2.5" style={{ justifyContent: collapsed ? "center" : "flex-start" }}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold" style={{ background: "var(--accent-soft)", color: "var(--accent-ink)" }}>{initials(currentUser?.name)}</div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-sm font-medium truncate" style={{ color: "#F3F0E8" }}>{currentUser?.name || "Admin"}</div>
              <div className="text-xs truncate" style={{ color: "var(--sidebar-text)" }}>{currentUser?.role || "Admin"}</div>
            </div>
          )}
        </div>
      </div>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="hidden md:flex items-center justify-center h-9 shrink-0"
        style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        <Icon name={collapsed ? "chevronRight" : "chevronLeft"} size={16} />
      </button>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block shrink-0 h-screen sticky top-0 transition-[width] duration-150" style={{ width }}>
        {content}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.4)" }} onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full" style={{ width: 240 }}>{content}</div>
        </div>
      )}
    </>
  );
}

/* ---------------------------- Top header ---------------------------- */
function TopHeader({ title, subtitle, onMenu, emptyDemo, setEmptyDemo }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
      <div className="flex items-start gap-3 min-w-0">
        <button onClick={onMenu} className="md:hidden mt-1 shrink-0" style={{ color: "var(--ink-soft)" }} aria-label="Open menu">
          <Icon name="grid" size={20} />
        </button>
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight truncate" style={{ color: "var(--ink)" }}>{title}</h1>
          {subtitle && <p className="text-sm mt-1" style={{ color: "var(--ink-soft)" }}>{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <label className="hidden lg:flex items-center gap-2 text-xs mr-1" style={{ color: "var(--ink-soft)" }}>
          <input type="checkbox" checked={emptyDemo} onChange={e=>setEmptyDemo(e.target.checked)} />
          Preview empty states
        </label>
        <span className="text-sm hidden sm:inline" style={{ color: "var(--ink-soft)" }}>
          {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
        </span>
        <button className="relative flex h-9 w-9 items-center justify-center rounded-lg" style={{ border: "1px solid var(--border)", background: "var(--card)", color: "var(--ink-soft)" }} aria-label="Notifications">
          <Icon name="bell" size={17} />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full" style={{ background: "var(--accent)" }} />
        </button>
        <div className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold" style={{ background: "var(--accent-soft)", color: "var(--accent-ink)" }}>PN</div>
      </div>
    </div>
  );
}

/* ---------------------------- KPI card ---------------------------- */
function KpiCard({ icon, label, value, sub, trend }) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: "var(--paper-2)", color: "var(--ink)" }}>
          <Icon name={icon} size={17} />
        </div>
        {trend != null && (
          <span className="flex items-center gap-1 text-xs font-medium" style={{ color: trend >= 0 ? "var(--good)" : "var(--bad)" }}>
            <Icon name="trend" size={13} />
            {trend >= 0 ? "+" : ""}{trend}%
          </span>
        )}
      </div>
      <div className="mt-4 text-[26px] font-bold tnum leading-none" style={{ color: "var(--ink)" }}>{value}</div>
      <div className="mt-1.5 text-sm font-medium" style={{ color: "var(--ink)" }}>{label}</div>
      {sub && <div className="mt-0.5 text-xs" style={{ color: "var(--ink-soft)" }}>{sub}</div>}
    </Card>
  );
}

/* ==================================================================
   DASHBOARD PAGE
   ================================================================== */
function DashboardPage({ documents, support, leads, conversations, emptyDemo, onRefresh }) {
  const openSupport = support.filter(s => s.status !== "Resolved").length;
  const liveActivity = useMemo(() => {
    const items = [
      ...conversations.map(c => ({
        icon: "inbox",
        text: `Chat from widget — ${c.preview || "New conversation"}`,
        user: null,
        time: c.date,
        stamp: c.updated_at,
      })),
      ...support.map(s => ({
        icon: "life",
        text: `Support request — “${s.subject}”`,
        user: s.customer,
        time: s.date,
        stamp: s.date,
      })),
      ...leads.map(l => ({
        icon: "users",
        text: `Lead captured — ${l.name}`,
        user: null,
        time: l.date,
        stamp: l.date,
      })),
    ];
    return items.slice(0, 8);
  }, [conversations, support, leads]);

  return (
    <div className="fade-in">
      <TopHeaderGreeting />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <KpiCard icon="inbox" label="Conversations" value={emptyDemo ? 0 : conversations.length} sub="From the chat widget" />
        <KpiCard icon="life" label="Support requests" value={emptyDemo ? 0 : openSupport} sub="Currently unresolved" />
        <KpiCard icon="users" label="Leads" value={emptyDemo ? 0 : leads.length} sub="Captured from chat" />
        <KpiCard icon="doc" label="Documents" value={emptyDemo ? 0 : documents.length} sub="Indexed in knowledge base" />
      </div>

      <Card padded={false}>
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: "1px solid var(--border)" }}>
          <h3 className="text-sm font-semibold" style={{ color: "var(--ink)" }}>Recent activity from chat widget</h3>
          <Button variant="ghost" size="sm" icon="refresh" onClick={onRefresh}>Refresh</Button>
        </div>
        {emptyDemo || liveActivity.length === 0 ? (
          <EmptyState icon="clock" title="No activity yet" body="Ask a question in the chat widget and it will show up here." actionLabel="Open chat widget" onAction={() => window.open(CHAT_URL, "_blank")} />
        ) : (
          <ul>
            {liveActivity.map((a, i) => (
              <li key={i} className="flex items-start gap-3 px-5 py-3.5" style={{ borderBottom: i < liveActivity.length - 1 ? "1px solid var(--border)" : "none" }}>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ background: "var(--paper-2)", color: "var(--ink-soft)" }}>
                  <Icon name={a.icon} size={15} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm" style={{ color: "var(--ink)" }}>{a.text}</div>
                  {a.user && <div className="text-xs mt-0.5" style={{ color: "var(--ink-soft)" }}>{a.user}</div>}
                </div>
                <div className="text-xs shrink-0" style={{ color: "var(--ink-soft)" }}>{a.time}</div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function TopHeaderGreeting() {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-semibold tracking-tight" style={{ color: "var(--ink)" }}>{greeting}, {ORG.admin.split(" ")[0]}</h1>
      <p className="text-sm mt-1" style={{ color: "var(--ink-soft)" }}>Here's what's happening with your account today.</p>
    </div>
  );
}

/* ==================================================================
   DOCUMENTS PAGE
   ================================================================== */
function UploadModal({ open, onClose, onUpload }) {
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) { setFile(null); setProgress(0); setUploading(false); setDragOver(false); }
  }, [open]);

  const startUpload = () => {
    setUploading(true);
    setProgress(0);
    const iv = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(iv); return 100; }
        return p + Math.round(8 + Math.random() * 12);
      });
    }, 180);
  };

  useEffect(() => {
    if (uploading && progress >= 100) {
      const t = setTimeout(() => { onUpload(file ? file.name : "New Document.pdf"); }, 400);
      return () => clearTimeout(t);
    }
  }, [progress, uploading]);

  return (
    <Modal open={open} onClose={onClose} title="Upload document" width={520}
      footer={!uploading ? (
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={startUpload} disabled={!file}>Upload</Button>
        </>
      ) : progress >= 100 ? null : (
        <Button variant="secondary" onClick={() => { setUploading(false); setProgress(0); }}>Cancel</Button>
      )}
    >
      {!uploading ? (
        <>
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) setFile(f); }}
            className="flex flex-col items-center justify-center text-center rounded-xl px-6 py-10 cursor-pointer"
            style={{ border: `1.5px dashed ${dragOver ? "var(--accent)" : "var(--border)"}`, background: dragOver ? "var(--accent-soft)" : "var(--paper-2)" }}
            onClick={() => inputRef.current?.click()}
          >
            <Icon name="upload" size={26} className="mb-3" />
            <div className="text-sm font-medium" style={{ color: "var(--ink)" }}>{file ? file.name : "Drag and drop a file here"}</div>
            <div className="text-xs mt-1" style={{ color: "var(--ink-soft)" }}>{file ? `${(file.size/1024).toFixed(0)} KB` : "or click to browse your computer"}</div>
            <input ref={inputRef} type="file" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) setFile(f); }} />
          </div>
          <div className="mt-3 text-xs" style={{ color: "var(--ink-soft)" }}>
            Supported formats: PDF, DOCX, MD, TXT · Up to 25 MB per file
          </div>
        </>
      ) : (
        <div className="py-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ background: "var(--paper-2)" }}>
              <Icon name="doc" size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate" style={{ color: "var(--ink)" }}>{file ? file.name : "New Document.pdf"}</div>
              <div className="text-xs" style={{ color: "var(--ink-soft)" }}>{progress >= 100 ? "Upload complete — processing" : "Uploading…"}</div>
            </div>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--paper-2)" }}>
            <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, background: "var(--accent)" }} />
          </div>
        </div>
      )}
    </Modal>
  );
}

function DocumentsPage({ documents, setDocuments, emptyDemo, pushToast }) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [viewDoc, setViewDoc] = useState(null);

  const list = useMemo(() => {
    let d = documents.filter(doc =>
      doc.name.toLowerCase().includes(query.toLowerCase()) &&
      (typeFilter === "all" || doc.type === typeFilter) &&
      (statusFilter === "all" || doc.status === statusFilter)
    );
    if (sort === "name") d = [...d].sort((a,b) => a.name.localeCompare(b.name));
    return d;
  }, [documents, query, typeFilter, statusFilter, sort]);

  const displayList = emptyDemo ? [] : list;

  const handleUpload = (name) => {
    const newDoc = { id: "d" + Date.now(), name, type: name.split(".").pop().toUpperCase(), size: "—", uploadedBy: ORG.admin.split(" ")[0] + " " + ORG.admin.split(" ")[1][0] + ".", updated: "just now", status: "Processing" };
    setDocuments(prev => [newDoc, ...prev]);
    setUploadOpen(false);
    pushToast(`${name} is processing`, "good");
    setTimeout(() => {
      setDocuments(prev => prev.map(d => d.id === newDoc.id ? { ...d, status: "Ready" } : d));
    }, 3000);
  };

  const handleDelete = () => {
    setDocuments(prev => prev.filter(d => d.id !== deleteTarget.id));
    pushToast(`${deleteTarget.name} deleted`, "good");
    setDeleteTarget(null);
  };

  return (
    <div className="fade-in">
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" style={{ color: "var(--ink)" }}>Documents</h1>
          <p className="text-sm mt-1" style={{ color: "var(--ink-soft)" }}>Manage the information used by your organization.</p>
        </div>
        <Button variant="primary" icon="plus" onClick={() => setUploadOpen(true)}>Upload document</Button>
      </div>

      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-2.5 px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
          <Input icon="search" placeholder="Search documents" value={query} onChange={e => setQuery(e.target.value)} className="w-full sm:w-64" />
          <Select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="w-32"
            options={[{value:"all",label:"All types"},{value:"PDF",label:"PDF"},{value:"DOCX",label:"DOCX"},{value:"MD",label:"MD"}]} />
          <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-36"
            options={[{value:"all",label:"All statuses"},{value:"Ready",label:"Ready"},{value:"Processing",label:"Processing"},{value:"Failed",label:"Failed"}]} />
          <Select value={sort} onChange={e => setSort(e.target.value)} className="w-36 ml-auto"
            options={[{value:"newest",label:"Sort: newest"},{value:"name",label:"Sort: name"}]} />
        </div>

        {displayList.length === 0 ? (
          <EmptyState icon="doc" title="No documents yet" body="Upload your first document to get started." actionLabel="Upload document" onAction={() => setUploadOpen(true)} />
        ) : (
          <div className="wrap-x">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Document</th><th>Type</th><th>Size</th><th>Uploaded by</th><th>Last updated</th><th>Status</th><th></th>
                </tr>
              </thead>
              <tbody>
                {displayList.map(doc => (
                  <tr key={doc.id}>
                    <td>
                      <div className="flex items-center gap-2.5 min-w-[220px]">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ background: "var(--paper-2)" }}><Icon name="doc" size={15} /></div>
                        <span className="font-medium" style={{ color: "var(--ink)" }}>{doc.name}</span>
                      </div>
                    </td>
                    <td style={{ color: "var(--ink-soft)" }}>{doc.type}</td>
                    <td style={{ color: "var(--ink-soft)" }}>{doc.size}</td>
                    <td style={{ color: "var(--ink-soft)" }}>{doc.uploadedBy}</td>
                    <td style={{ color: "var(--ink-soft)" }}>{doc.updated}</td>
                    <td><Badge tone={statusTone(doc.status)}>{doc.status}</Badge></td>
                    <td>
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => setViewDoc(doc)} className="p-1.5 rounded-md" style={{ color: "var(--ink-soft)" }} title="View"><Icon name="eye" size={15} /></button>
                        <button onClick={() => pushToast("Download started", "good")} className="p-1.5 rounded-md" style={{ color: "var(--ink-soft)" }} title="Download"><Icon name="download" size={15} /></button>
                        <button onClick={() => setDeleteTarget(doc)} className="p-1.5 rounded-md" style={{ color: "var(--bad)" }} title="Delete"><Icon name="trash" size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} onUpload={handleUpload} />

      <Modal open={!!viewDoc} onClose={() => setViewDoc(null)} title={viewDoc?.name} footer={<Button variant="secondary" onClick={() => setViewDoc(null)}>Close</Button>}>
        {viewDoc && (
          <div className="text-sm space-y-2.5">
            <div className="flex justify-between"><span style={{color:"var(--ink-soft)"}}>Type</span><span style={{color:"var(--ink)"}}>{viewDoc.type}</span></div>
            <div className="flex justify-between"><span style={{color:"var(--ink-soft)"}}>Size</span><span style={{color:"var(--ink)"}}>{viewDoc.size}</span></div>
            <div className="flex justify-between"><span style={{color:"var(--ink-soft)"}}>Uploaded by</span><span style={{color:"var(--ink)"}}>{viewDoc.uploadedBy}</span></div>
            <div className="flex justify-between"><span style={{color:"var(--ink-soft)"}}>Last updated</span><span style={{color:"var(--ink)"}}>{viewDoc.updated}</span></div>
            <div className="flex justify-between items-center"><span style={{color:"var(--ink-soft)"}}>Status</span><Badge tone={statusTone(viewDoc.status)}>{viewDoc.status}</Badge></div>
          </div>
        )}
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete document?"
        footer={<><Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button><Button variant="danger" onClick={handleDelete}>Delete</Button></>}>
        <p className="text-sm" style={{ color: "var(--ink-soft)" }}>This action cannot be undone. "{deleteTarget?.name}" will be permanently removed from your knowledge base.</p>
      </Modal>
    </div>
  );
}

/* ==================================================================
   ANALYTICS PAGE
   ================================================================== */
function AnalyticsPage({ support, leads, conversations }) {
  const [range, setRange] = useState("30");
  const data = activityOverTime[range];
  const messageCount = conversations.reduce((sum, c) => sum + (c.message_count || 0), 0);
  const answered = conversations.reduce((sum, c) => {
    const msgs = c.messages || [];
    return sum + msgs.filter(m => m.role === "ai" && !m.is_error).length;
  }, 0);
  return (
    <div className="fade-in">
      <TopHeader title="Analytics" subtitle="Understand how customers are using your assistant." onMenu={()=>{}} emptyDemo={false} setEmptyDemo={()=>{}} />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-6">
        <KpiCard icon="chart" label="Total interactions" value={messageCount.toLocaleString()} sub="Messages from the chat widget" />
        <KpiCard icon="checkCircle" label="Questions answered" value={answered.toLocaleString()} sub="Resolved by assistant" />
        <KpiCard icon="inbox" label="Conversations" value={conversations.length} sub="Started in the widget" />
        <KpiCard icon="life" label="Support requests" value={support.length} sub="Escalated from chat" />
        <KpiCard icon="users" label="Leads captured" value={leads.length} sub="Captured from chat" />
      </div>

      <Card className="mb-6">
        <div className="flex items-center justify-between mb-2 flex-wrap gap-3">
          <h3 className="text-sm font-semibold" style={{ color: "var(--ink)" }}>Activity over time</h3>
          <div className="flex gap-1 rounded-lg p-1" style={{ background: "var(--paper-2)" }}>
            {["7","30","90"].map(r => (
              <button key={r} onClick={() => setRange(r)} className="px-3 py-1.5 rounded-md text-xs font-medium"
                style={{ background: range === r ? "var(--card)" : "transparent", color: range === r ? "var(--ink)" : "var(--ink-soft)", boxShadow: range === r ? "0 1px 2px rgba(0,0,0,0.06)" : "none" }}>
                {r} days
              </button>
            ))}
          </div>
        </div>
        <LineChart data={data} />
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card padded={false}>
          <div className="px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
            <h3 className="text-sm font-semibold" style={{ color: "var(--ink)" }}>Popular topics</h3>
          </div>
          <ul className="px-5 py-2">
            {popularTopics.map((t, i) => (
              <li key={t.topic} className="flex items-center gap-3 py-3" style={{ borderBottom: i < popularTopics.length - 1 ? "1px solid var(--border)" : "none" }}>
                <span className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tnum shrink-0" style={{ background: "var(--paper-2)", color: "var(--ink-soft)" }}>{i+1}</span>
                <span className="text-sm flex-1" style={{ color: "var(--ink)" }}>{t.topic}</span>
                <span className="text-sm tnum font-medium" style={{ color: "var(--ink-soft)" }}>{t.count}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card padded={false}>
          <div className="px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
            <h3 className="text-sm font-semibold" style={{ color: "var(--ink)" }}>Unresolved questions</h3>
          </div>
          <div className="wrap-x">
            <table className="data-table">
              <thead><tr><th>Question</th><th>Date</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {unresolvedQuestions.map((q, i) => (
                  <tr key={i}>
                    <td style={{ maxWidth: 260 }}><span style={{ color: "var(--ink)" }}>{q.q}</span></td>
                    <td style={{ color: "var(--ink-soft)" }}>{q.date}</td>
                    <td><Badge tone={statusTone(q.status)}>{q.status}</Badge></td>
                    <td><Button variant="ghost" size="sm">Review</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ==================================================================
   CONVERSATIONS PAGE
   ================================================================== */
function ConversationsPage({ conversations, emptyDemo }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(null);

  const list = useMemo(() => conversations.filter(c =>
    (c.preview || "").toLowerCase().includes(query.toLowerCase())
  ), [conversations, query]);

  const displayList = emptyDemo ? [] : list;

  return (
    <div className="fade-in">
      <TopHeader title="Conversations" subtitle="Live chats from the CloudDesk AI widget." onMenu={()=>{}} emptyDemo={false} setEmptyDemo={()=>{}} />

      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-2.5 px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
          <Input icon="search" placeholder="Search conversations" value={query} onChange={e => setQuery(e.target.value)} className="w-full sm:w-64" />
        </div>

        {displayList.length === 0 ? (
          <EmptyState icon="inbox" title="No conversations yet" body="Messages sent in the chat widget will appear here." actionLabel="Open chat widget" onAction={() => window.open(CHAT_URL, "_blank")} />
        ) : (
          <div className="wrap-x">
            <table className="data-table">
              <thead><tr><th>Latest message</th><th>Messages</th><th>Updated</th></tr></thead>
              <tbody>
                {displayList.map(c => (
                  <tr key={c.id} className="cursor-pointer" onClick={() => setActive(c)}>
                    <td style={{ color: "var(--ink)", maxWidth: 420 }}>{c.preview}</td>
                    <td className="tnum" style={{ color: "var(--ink-soft)" }}>{c.message_count}</td>
                    <td style={{ color: "var(--ink-soft)" }}>{c.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={!!active} onClose={() => setActive(null)} title="Conversation" width={560}
        footer={<Button variant="secondary" onClick={() => setActive(null)}>Close</Button>}>
        {active && (
          <div className="space-y-2 max-h-96 overflow-y-auto scrollbar-thin">
            {(active.messages || []).map((m, i) => (
              <div key={m.id || i} className="rounded-xl px-3 py-2.5 text-sm" style={{ background: m.role === "user" ? "var(--accent-soft)" : "var(--paper-2)", color: "var(--ink)" }}>
                <div className="text-xs font-semibold mb-1" style={{ color: "var(--ink-soft)" }}>{m.role === "user" ? "Customer" : "Assistant"}</div>
                {m.content}
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ==================================================================
   SUPPORT REQUESTS PAGE
   ================================================================== */
function SupportPage({ support, setSupport, emptyDemo, pushToast }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [active, setActive] = useState(null);
  const [note, setNote] = useState("");

  const list = useMemo(() => support.filter(s =>
    (s.customer.toLowerCase().includes(query.toLowerCase()) || s.subject.toLowerCase().includes(query.toLowerCase())) &&
    (statusFilter === "all" || s.status === statusFilter)
  ), [support, query, statusFilter]);

  const displayList = emptyDemo ? [] : list;

  const update = async (id, patch) => {
    setSupport(prev => prev.map(s => s.id === id ? { ...s, ...patch } : s));
    setActive(prev => prev && prev.id === id ? { ...prev, ...patch } : prev);

    try {
      const response = await apiFetch(`/support/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      if (!response.ok) throw new Error("Failed to save");
      const saved = await response.json();
      setSupport(prev => prev.map(s => s.id === id ? saved : s));
      setActive(prev => prev && prev.id === id ? saved : prev);
    } catch (err) {
      console.error(err);
      pushToast("Could not save support request", "bad");
    }
  };

  return (
    <div className="fade-in">
      <TopHeader title="Support requests" subtitle="Track and resolve customer questions your assistant escalated." onMenu={()=>{}} emptyDemo={false} setEmptyDemo={()=>{}} />

      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-2.5 px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
          <Input icon="search" placeholder="Search requests" value={query} onChange={e => setQuery(e.target.value)} className="w-full sm:w-64" />
          <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-40 ml-auto"
            options={[{value:"all",label:"All statuses"},{value:"New",label:"New"},{value:"In progress",label:"In progress"},{value:"Resolved",label:"Resolved"}]} />
        </div>

        {displayList.length === 0 ? (
          <EmptyState icon="checkCircle" title="No support requests" body="You're all caught up." />
        ) : (
          <div className="wrap-x">
            <table className="data-table">
              <thead><tr><th>Customer</th><th>Subject</th><th>Date</th><th>Priority</th><th>Status</th><th>Assigned to</th></tr></thead>
              <tbody>
                {displayList.map(s => (
                  <tr key={s.id} className="cursor-pointer" onClick={() => setActive(s)}>
                    <td>
                      <div style={{ color: "var(--ink)" }} className="font-medium">{s.customer}</div>
                      <div className="text-xs" style={{ color: "var(--ink-soft)" }}>{s.email}</div>
                    </td>
                    <td style={{ color: "var(--ink)", maxWidth: 240 }}>{s.subject}</td>
                    <td style={{ color: "var(--ink-soft)" }}>{s.date}</td>
                    <td><Badge tone={priorityTone(s.priority)}>{s.priority}</Badge></td>
                    <td><Badge tone={statusTone(s.status)}>{s.status}</Badge></td>
                    <td style={{ color: "var(--ink-soft)" }}>{s.assigned}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={!!active} onClose={() => setActive(null)} title={active?.subject} width={560}
        footer={<>
          <Button variant="secondary" onClick={() => setActive(null)}>Close</Button>
          {active && active.status !== "Resolved" && <Button variant="primary" icon="check" onClick={() => { update(active.id, { status: "Resolved" }); pushToast("Marked as resolved", "good"); }}>Mark as resolved</Button>}
        </>}>
        {active && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <div className="font-medium" style={{ color: "var(--ink)" }}>{active.customer}</div>
                <div className="text-xs" style={{ color: "var(--ink-soft)" }}>{active.email} · {active.date}</div>
              </div>
              <div className="flex gap-2">
                <Badge tone={priorityTone(active.priority)}>{active.priority} priority</Badge>
                <Badge tone={statusTone(active.status)}>{active.status}</Badge>
              </div>
            </div>
            <p className="rounded-xl p-3.5" style={{ background: "var(--paper-2)", color: "var(--ink)" }}>{active.body}</p>

            {Array.isArray(active.messages) && active.messages.length > 0 && (
              <div>
                <label className="text-xs font-medium block mb-1.5" style={{ color: "var(--ink-soft)" }}>Conversation</label>
                <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin rounded-xl p-3" style={{ background: "var(--paper-2)" }}>
                  {active.messages.map((m, i) => (
                    <div key={i} className="text-xs">
                      <span className="font-semibold" style={{ color: "var(--ink)" }}>{m.role === "user" ? "Customer" : "Assistant"}: </span>
                      <span style={{ color: "var(--ink-soft)" }}>{m.content}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium block mb-1.5" style={{ color: "var(--ink-soft)" }}>Status</label>
                <Select value={active.status} onChange={e => update(active.id, { status: e.target.value })}
                  options={[{value:"New",label:"New"},{value:"In progress",label:"In progress"},{value:"Resolved",label:"Resolved"}]} />
              </div>
              <div>
                <label className="text-xs font-medium block mb-1.5" style={{ color: "var(--ink-soft)" }}>Priority</label>
                <Select value={active.priority} onChange={e => update(active.id, { priority: e.target.value })}
                  options={[{value:"Low",label:"Low"},{value:"Medium",label:"Medium"},{value:"High",label:"High"}]} />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium block mb-1.5" style={{ color: "var(--ink-soft)" }}>Assigned to</label>
              <Select value={active.assigned} onChange={e => update(active.id, { assigned: e.target.value })}
                options={[{value:"Unassigned",label:"Unassigned"},{value:"Priya N.",label:"Priya N."},{value:"Marcus T.",label:"Marcus T."},{value:"Elena V.",label:"Elena V."}]} />
            </div>

            <div>
              <label className="text-xs font-medium block mb-1.5" style={{ color: "var(--ink-soft)" }}>Internal notes</label>
              {Array.isArray(active.notes) && active.notes.length > 0 && (
                <ul className="space-y-1.5 mb-2">
                  {active.notes.map((n, i) => <li key={i} className="text-xs rounded-lg px-3 py-2" style={{ background: "var(--paper-2)", color: "var(--ink)" }}>{n}</li>)}
                </ul>
              )}
              <div className="flex gap-2">
                <Input placeholder="Add a note…" value={note} onChange={e => setNote(e.target.value)} />
                <Button variant="secondary" onClick={() => { if (!note.trim()) return; update(active.id, { notes: [...(active.notes || []), note] }); setNote(""); }}>Add</Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ==================================================================
   LEADS PAGE
   ================================================================== */
function LeadsPage({ leads, setLeads, emptyDemo, pushToast }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [active, setActive] = useState(null);

  const list = useMemo(() => {
    let l = leads.filter(x =>
      (x.name.toLowerCase().includes(query.toLowerCase()) || x.company.toLowerCase().includes(query.toLowerCase())) &&
      (statusFilter === "all" || x.status === statusFilter)
    );
    if (sort === "name") l = [...l].sort((a,b)=>a.name.localeCompare(b.name));
    return l;
  }, [leads, query, statusFilter, sort]);

  const displayList = emptyDemo ? [] : list;

  return (
    <div className="fade-in">
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight" style={{ color: "var(--ink)" }}>Leads</h1>
          <p className="text-sm mt-1" style={{ color: "var(--ink-soft)" }}>Captured contacts from your assistant, ready to follow up.</p>
        </div>
        <Button variant="secondary" icon="download" onClick={() => pushToast("Export started — CSV will download shortly", "good")}>Export</Button>
      </div>

      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-2.5 px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
          <Input icon="search" placeholder="Search leads" value={query} onChange={e => setQuery(e.target.value)} className="w-full sm:w-64" />
          <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="w-36"
            options={[{value:"all",label:"All statuses"},{value:"New",label:"New"},{value:"Contacted",label:"Contacted"},{value:"Qualified",label:"Qualified"},{value:"Converted",label:"Converted"}]} />
          <Select value={sort} onChange={e => setSort(e.target.value)} className="w-36 ml-auto"
            options={[{value:"newest",label:"Sort: newest"},{value:"name",label:"Sort: name"}]} />
        </div>

        {displayList.length === 0 ? (
          <EmptyState icon="users" title="No leads yet" body="Captured leads will appear here." />
        ) : (
          <div className="wrap-x">
            <table className="data-table">
              <thead><tr><th>Name</th><th>Company</th><th>Date captured</th><th>Source</th><th>Status</th></tr></thead>
              <tbody>
                {displayList.map(l => (
                  <tr key={l.id} className="cursor-pointer" onClick={() => setActive(l)}>
                    <td>
                      <div style={{ color: "var(--ink)" }} className="font-medium">{l.name}</div>
                      <div className="text-xs" style={{ color: "var(--ink-soft)" }}>{l.email}</div>
                    </td>
                    <td style={{ color: "var(--ink)" }}>{l.company}</td>
                    <td style={{ color: "var(--ink-soft)" }}>{l.date}</td>
                    <td style={{ color: "var(--ink-soft)" }}>{l.source}</td>
                    <td><Badge tone={statusTone(l.status)}>{l.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={!!active} onClose={() => setActive(null)} title={active?.name}
        footer={<Button variant="secondary" onClick={() => setActive(null)}>Close</Button>}>
        {active && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span style={{color:"var(--ink-soft)"}}>Email</span><span style={{color:"var(--ink)"}}>{active.email}</span></div>
            <div className="flex justify-between"><span style={{color:"var(--ink-soft)"}}>Company</span><span style={{color:"var(--ink)"}}>{active.company}</span></div>
            <div className="flex justify-between"><span style={{color:"var(--ink-soft)"}}>Date captured</span><span style={{color:"var(--ink)"}}>{active.date}</span></div>
            <div className="flex justify-between"><span style={{color:"var(--ink-soft)"}}>Source</span><span style={{color:"var(--ink)"}}>{active.source}</span></div>
            <div className="flex justify-between items-center"><span style={{color:"var(--ink-soft)"}}>Status</span><Badge tone={statusTone(active.status)}>{active.status}</Badge></div>
            <div>
              <div className="text-xs font-medium mb-1" style={{ color: "var(--ink-soft)" }}>Notes</div>
              <p className="rounded-lg px-3 py-2 text-sm" style={{ background: "var(--paper-2)", color: "var(--ink)" }}>{active.notes}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ==================================================================
   SETTINGS PAGE
   ================================================================== */
function SettingsPage({ pushToast, currentUser, onLogout }) {
  const tabs = [
    { key: "org", label: "Organization", icon: "building" },
    { key: "appearance", label: "Appearance", icon: "palette" },
    { key: "team", label: "Team", icon: "users" },
    { key: "notifications", label: "Notifications", icon: "bell" },
    { key: "account", label: "Account", icon: "userCircle" },
  ];
  const [tab, setTab] = useState("org");
  const [notif, setNotif] = useState({ support: true, leads: true, docDone: true, docFailed: true });
  const [accent, setAccent] = useState("#9A3324");
  const [inviteOpen, setInviteOpen] = useState(false);

  return (
    <div className="fade-in">
      <TopHeader title="Settings" subtitle="Manage your organization, team, and preferences." onMenu={()=>{}} emptyDemo={false} setEmptyDemo={()=>{}} />

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex lg:flex-col gap-1 overflow-x-auto lg:w-52 shrink-0 pb-1 lg:pb-0">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm whitespace-nowrap"
              style={{ background: tab === t.key ? "var(--paper-2)" : "transparent", color: tab === t.key ? "var(--ink)" : "var(--ink-soft)", fontWeight: tab === t.key ? 600 : 500 }}>
              <Icon name={t.icon} size={16} />{t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 min-w-0">
          {tab === "org" && (
            <Card>
              <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--ink)" }}>Organization details</h3>
              <div className="space-y-4 kb-body">
                <Field label="Company name"><Input defaultValue={ORG.name} /></Field>
                <Field label="Website"><Input defaultValue="https://northwindanalytics.com" /></Field>
                <Field label="Industry">
                  <Select defaultValue="fintech" onChange={()=>{}} options={[{value:"fintech",label:"Financial services"},{value:"saas",label:"Software"},{value:"health",label:"Healthcare"},{value:"other",label:"Other"}]} />
                </Field>
                <Field label="Contact email"><Input defaultValue="ops@northwindanalytics.com" /></Field>
                <Field label="Company logo">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl text-white font-semibold" style={{ background: accent }}>N</div>
                    <Button variant="secondary" size="sm">Change logo</Button>
                  </div>
                </Field>
                <div className="pt-2"><Button variant="primary" onClick={() => pushToast("Organization details saved", "good")}>Save changes</Button></div>
              </div>
            </Card>
          )}

          {tab === "appearance" && (
            <Card>
              <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--ink)" }}>Appearance</h3>
              <div className="space-y-4 kb-body">
                <Field label="Accent color">
                  <div className="flex items-center gap-2">
                    {["#9A3324","#3A5A78","#2F6D4F","#9A6B08","#5C4A9A"].map(c => (
                      <button key={c} onClick={() => setAccent(c)} className="h-8 w-8 rounded-full" style={{ background: c, boxShadow: accent === c ? `0 0 0 2px var(--card), 0 0 0 4px ${c}` : "none" }} aria-label={`Choose ${c}`} />
                    ))}
                  </div>
                </Field>
                <Field label="Interface density">
                  <Select defaultValue="comfortable" onChange={()=>{}} options={[{value:"comfortable",label:"Comfortable"},{value:"compact",label:"Compact"}]} />
                </Field>
                <div className="pt-2"><Button variant="primary" onClick={() => pushToast("Appearance updated", "good")}>Save changes</Button></div>
              </div>
            </Card>
          )}

          {tab === "team" && (
            <Card padded={false}>
              <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid var(--border)" }}>
                <h3 className="text-sm font-semibold" style={{ color: "var(--ink)" }}>Team members</h3>
                <Button variant="primary" size="sm" icon="plus" onClick={() => setInviteOpen(true)}>Invite member</Button>
              </div>
              <div className="wrap-x">
                <table className="data-table">
                  <thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead>
                  <tbody>
                    {teamMembers.map(m => (
                      <tr key={m.email}>
                        <td style={{ color: "var(--ink)" }} className="font-medium">{m.name}</td>
                        <td style={{ color: "var(--ink-soft)" }}>{m.email}</td>
                        <td><Badge tone={m.role === "Owner" ? "accent" : "neutral"}>{m.role}</Badge></td>
                        <td>{m.role !== "Owner" && <button className="p-1.5 rounded-md" style={{ color: "var(--bad)" }} onClick={() => pushToast(`${m.name} removed`, "good")}><Icon name="trash" size={15} /></button>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite team member"
                footer={<><Button variant="secondary" onClick={() => setInviteOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { setInviteOpen(false); pushToast("Invitation sent", "good"); }}>Send invite</Button></>}>
                <div className="space-y-3">
                  <Field label="Email address"><Input icon="mail" placeholder="name@company.com" /></Field>
                  <Field label="Role">
                    <Select defaultValue="member" onChange={()=>{}} options={[{value:"admin",label:"Admin"},{value:"member",label:"Member"}]} />
                  </Field>
                </div>
              </Modal>
            </Card>
          )}

          {tab === "notifications" && (
            <Card>
              <h3 className="text-sm font-semibold mb-2" style={{ color: "var(--ink)" }}>Notification preferences</h3>
              <div className="divide-y kb-body" style={{ borderColor: "var(--border)" }}>
                <Toggle label="New support requests" checked={notif.support} onChange={v => setNotif(n => ({...n, support: v}))} />
                <Toggle label="New leads" checked={notif.leads} onChange={v => setNotif(n => ({...n, leads: v}))} />
                <Toggle label="Document processing completed" checked={notif.docDone} onChange={v => setNotif(n => ({...n, docDone: v}))} />
                <Toggle label="Document processing failed" checked={notif.docFailed} onChange={v => setNotif(n => ({...n, docFailed: v}))} />
              </div>
            </Card>
          )}

          {tab === "account" && (
            <Card>
              <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--ink)" }}>Account</h3>
              <div className="space-y-4 kb-body">
                <Field label="Full name"><Input value={currentUser?.name || ""} readOnly /></Field>
                <Field label="Email"><Input icon="mail" value={currentUser?.email || ""} readOnly /></Field>
                <Field label="Role"><Input value={currentUser?.role || "Admin"} readOnly /></Field>
                <div className="pt-2" style={{ borderTop: "1px solid var(--border)" }}>
                  <Button variant="secondary" icon="logout" onClick={onLogout}>Log out</Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="text-xs font-medium block mb-1.5" style={{ color: "var(--ink-soft)" }}>{label}</label>
      {children}
    </div>
  );
}

/* ==================================================================
   AUTH SCREEN
   ================================================================== */
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isSignup = mode === "signup";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (isSignup && password !== confirm) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const path = isSignup ? "/auth/signup" : "/auth/login";
      const body = isSignup
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password };
      const response = await fetch(`${API_BASE}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(readApiError(data, isSignup ? "Could not create account" : "Could not log in"));
      }
      onAuth(data);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card fade-in">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl text-white" style={{ background: "var(--accent)" }}>
            <Icon name="layers" size={18} />
          </div>
          <div>
            <div className="text-base font-semibold" style={{ color: "var(--ink)" }}>CloudDesk AI</div>
            <div className="text-xs" style={{ color: "var(--ink-soft)" }}>Admin console</div>
          </div>
        </div>

        <h1 className="text-2xl font-semibold tracking-tight mb-1" style={{ color: "var(--ink)" }}>
          {isSignup ? "Create your admin account" : "Welcome back"}
        </h1>
        <p className="text-sm mb-6" style={{ color: "var(--ink-soft)" }}>
          {isSignup ? "Sign up to manage chats, support requests, and leads." : "Log in to open the admin dashboard."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {isSignup && (
            <Field label="Full name">
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="Priya Nandakumar" required />
            </Field>
          )}
          <Field label="Email">
            <Input icon="mail" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" required />
          </Field>
          <Field label="Password">
            <Input icon="key" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder={isSignup ? "At least 8 characters" : "Your password"} required />
          </Field>
          {isSignup && (
            <Field label="Confirm password">
              <Input icon="key" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repeat password" required />
            </Field>
          )}

          {error && (
            <div className="rounded-xl px-3 py-2.5 text-sm" style={{ background: "var(--bad-soft)", color: "var(--bad)" }}>{error}</div>
          )}

          <Button type="submit" variant="primary" className="w-full mt-2" disabled={loading}>
            {loading ? (isSignup ? "Creating account..." : "Logging in...") : (isSignup ? "Create account" : "Log in")}
          </Button>
        </form>

        <p className="text-sm text-center mt-5" style={{ color: "var(--ink-soft)" }}>
          {isSignup ? "Already have an account?" : "Need an account?"}{" "}
          <button
            type="button"
            onClick={() => { setMode(isSignup ? "login" : "signup"); setError(""); }}
            className="font-semibold"
            style={{ color: "var(--accent)", background: "none", border: "none", cursor: "pointer", padding: 0 }}
          >
            {isSignup ? "Log in" : "Sign up"}
          </button>
        </p>
      </div>
    </div>
  );
}

/* ==================================================================
   APP SHELL
   ================================================================== */
function App() {
  const [page, setPage] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [emptyDemo, setEmptyDemo] = useState(false);
  const [documents, setDocuments] = useState(initialDocuments);
  const [support, setSupport] = useState([]);
  const [leads, setLeads] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [apiConnected, setApiConnected] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);

  const pushToast = (msg, tone = "good") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, tone }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200);
  };

  function handleAuth(data) {
    setToken(data.token);
    setCurrentUser(data.admin);
  }

  async function handleLogout() {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } catch (err) {
      console.error(err);
    }
    setToken("");
    setCurrentUser(null);
    setSupport([]);
    setLeads([]);
    setConversations([]);
  }

  async function loadAdminData() {
    try {
      const [supportRes, leadsRes, conversationsRes] = await Promise.all([
        apiFetch("/support"),
        apiFetch("/leads"),
        apiFetch("/conversations"),
      ]);

      if (supportRes.status === 401 || leadsRes.status === 401 || conversationsRes.status === 401) {
        handleLogout();
        return;
      }

      if (!supportRes.ok || !leadsRes.ok || !conversationsRes.ok) {
        throw new Error("Admin API unavailable");
      }

      const [supportData, leadsData, conversationsData] = await Promise.all([
        supportRes.json(),
        leadsRes.json(),
        conversationsRes.json(),
      ]);

      setSupport(supportData);
      setLeads(leadsData);
      setConversations(conversationsData);
      setApiConnected(true);
    } catch (err) {
      console.error(err);
      setApiConnected(false);
    }
  }

  useEffect(() => {
    async function restoreSession() {
      if (!getToken()) {
        setAuthChecking(false);
        return;
      }
      try {
        const response = await apiFetch("/auth/me");
        if (!response.ok) throw new Error("Session expired");
        setCurrentUser(await response.json());
      } catch (err) {
        setToken("");
        setCurrentUser(null);
      } finally {
        setAuthChecking(false);
      }
    }
    restoreSession();
  }, []);

  useEffect(() => {
    if (!currentUser) return undefined;
    loadAdminData();
    const timer = setInterval(loadAdminData, 5000);
    return () => clearInterval(timer);
  }, [currentUser]);

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--paper)", color: "var(--ink-soft)" }}>
        Loading…
      </div>
    );
  }

  if (!currentUser) {
    return <AuthScreen onAuth={handleAuth} />;
  }

  return (
    <div className="flex min-h-screen" style={{ background: "var(--paper)" }}>
      <Sidebar page={page} setPage={setPage} collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} currentUser={currentUser} onLogout={handleLogout} />
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 max-w-[1400px]">
        {apiConnected === false && (
          <div className="mb-4 rounded-xl px-4 py-3 text-sm" style={{ background: "var(--bad-soft)", color: "var(--bad)" }}>
            Cannot reach the backend at {API_BASE}. Start uvicorn, then chat in the widget to populate this dashboard.
          </div>
        )}
        {apiConnected && (
          <div className="mb-4 rounded-xl px-4 py-3 text-sm" style={{ background: "var(--good-soft)", color: "var(--good)" }}>
            Signed in as {currentUser.email}. New widget activity appears here automatically.
          </div>
        )}
        {page === "dashboard" && (
          <>
            <div className="flex items-center justify-between mb-2 md:hidden">
              <button onClick={() => setMobileOpen(true)} style={{ color: "var(--ink-soft)" }}><Icon name="grid" size={20} /></button>
              <label className="flex items-center gap-2 text-xs" style={{ color: "var(--ink-soft)" }}>
                <input type="checkbox" checked={emptyDemo} onChange={e=>setEmptyDemo(e.target.checked)} /> Preview empty states
              </label>
            </div>
            <div className="hidden md:flex justify-end mb-2">
              <label className="flex items-center gap-2 text-xs" style={{ color: "var(--ink-soft)" }}>
                <input type="checkbox" checked={emptyDemo} onChange={e=>setEmptyDemo(e.target.checked)} /> Preview empty states
              </label>
            </div>
            <DashboardPage documents={documents} support={support} leads={leads} conversations={conversations} emptyDemo={emptyDemo} onRefresh={loadAdminData} />
          </>
        )}
        {page === "conversations" && <ConversationsPage conversations={conversations} emptyDemo={emptyDemo} />}
        {page === "documents" && (
          <>
            <div className="flex justify-between items-center mb-2 md:hidden">
              <button onClick={() => setMobileOpen(true)} style={{ color: "var(--ink-soft)" }}><Icon name="grid" size={20} /></button>
            </div>
            <DocumentsPage documents={documents} setDocuments={setDocuments} emptyDemo={emptyDemo} pushToast={pushToast} />
          </>
        )}
        {page === "analytics" && <AnalyticsPage support={support} leads={leads} conversations={conversations} />}
        {page === "support" && <SupportPage support={support} setSupport={setSupport} emptyDemo={emptyDemo} pushToast={pushToast} />}
        {page === "leads" && <LeadsPage leads={leads} setLeads={setLeads} emptyDemo={emptyDemo} pushToast={pushToast} />}
        {page === "settings" && <SettingsPage pushToast={pushToast} currentUser={currentUser} onLogout={handleLogout} />}
      </main>
      <Toast toasts={toasts} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
</script>
</body>
</html>