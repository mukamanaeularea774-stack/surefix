import { useState, useEffect, useRef } from "react";

/* ============================================================
   SUREFIX - Electronic Repair Appointment & Availability System
   Full flow: Customer ↔ Repair Shop
   ============================================================ */

// ─── MOCK DATABASE ────────────────────────────────────────────────────────────
const DB = {
  users: {
    "customer-001": {
      id: "customer-001", role: "customer",
      firstName: "Blaise", lastName: "Manishimwe",
      email: "blaise@example.com", phone: "+250 78 123 4567",
      location: "Kigali, Rwanda", avatar: "BM",
      memberSince: "Feb 2026",
      preferences: { email: true, sms: false, marketing: true },
    },
    "shop-001": {
      id: "shop-001", role: "shop",
      companyName: "TechFix Pro Centre", ownerName: "Alice K.",
      email: "techfix@example.com", phone: "+250 78 000 1234",
      address: "KG 15 Ave, Kicukiro, Kigali", tinNumber: "TIN-123456789",
      openHours: "9:00 AM - 7:00 PM", specialization: "Mobile Devices",
      rating: 4.8, verified: true, avatar: "TF",
      slots: { Mon: ["9:00","10:00","14:00"], Tue: ["9:00","11:00","15:00"], Wed: ["10:00","13:00"], Thu: ["9:00","10:30","14:00"], Fri: ["9:00","11:00"] },
    },
  },
  repairCenters: [
    { id: "rc-001", name: "TechFix Pro Centre", address: "KG 15 Ave, Kicukiro, Kigali", distance: "1.2 km", phone: "+250 78 000 1234", hours: "9:00 AM - 7:00 PM", rating: 4.8, reviews: 124, specializations: ["Smartphone","Tablet","Laptop"], status: "Open", waitTime: "~20 min", capacity: "3 slots today" },
    { id: "rc-002", name: "DigiCare Solutions", address: "KN 5 Rd, Nyarugenge, Kigali", distance: "2.4 km", phone: "+250 78 111 2222", hours: "8:00 AM - 6:00 PM", rating: 4.5, reviews: 89, specializations: ["Laptop","Desktop","Printer"], status: "Open", waitTime: "~45 min", capacity: "1 slot today" },
    { id: "rc-003", name: "SmartRepair Hub", address: "KG 7 Rd, Gasabo, Kigali", distance: "3.1 km", phone: "+250 78 333 4444", hours: "9:00 AM - 7:00 PM", rating: 4.2, reviews: 56, specializations: ["Smartphone","Tablet"], status: "Busy", waitTime: "~1.5 hr", capacity: "Full today" },
  ],
  services: [
    { id: "svc-001", category: "Screen Repair", name: "Screen Replacement", duration: "2-4 hours", icon: "📱" },
    { id: "svc-002", category: "Battery", name: "Battery Replacement", duration: "30-60 min", icon: "🔋" },
    { id: "svc-003", category: "Water Damage", name: "Water Damage Repair", duration: "24-48 hours", icon: "💧" },
    { id: "svc-004", category: "Software", name: "Software Fix / Virus Removal", duration: "1-3 hours", icon: "💻" },
    { id: "svc-005", category: "Charging", name: "Charging Port Repair", duration: "1-2 hours", icon: "⚡" },
    { id: "svc-006", category: "Keyboard", name: "Keyboard Replacement", duration: "2-3 hours", icon: "⌨️" },
  ],
  devices: [
    { id: "dev-001", userId: "customer-001", name: "Samsung Galaxy S22", type: "Smartphone", brand: "Samsung", model: "Galaxy S22", serial: "SG22-KGL-001", status: "needs_repair", issue: "Screen cracked after fall, touch still works", addedAt: "2026-02-01" },
    { id: "dev-002", userId: "customer-001", name: "HP Laptop 15", type: "Laptop", brand: "HP", model: "Laptop 15s", serial: "HP15-KGL-002", status: "healthy", issue: "", addedAt: "2026-01-15" },
  ],
  appointments: [
    { id: "apt-001", customerId: "customer-001", shopId: "rc-001", deviceId: "dev-001", serviceId: "svc-001", status: "in_progress", date: "2026-02-19", time: "10:30 AM", device: "Samsung Galaxy S22", service: "Screen Replacement", shop: "TechFix Pro Centre", address: "KG 15 Ave, Kicukiro, Kigali", technicianNote: "Device received. Screen sourced.", createdAt: "2026-02-15" },
    { id: "apt-002", customerId: "customer-001", shopId: "rc-002", deviceId: "dev-002", serviceId: "svc-004", status: "completed", date: "2026-01-28", time: "2:00 PM", device: "HP Laptop 15", service: "Software Fix", shop: "DigiCare Solutions", address: "KN 5 Rd, Nyarugenge, Kigali", technicianNote: "Virus removed. System restored.", createdAt: "2026-01-25" },
  ],
  shopAppointments: [
    { id: "sapt-001", customerName: "Blaise M.", device: "Samsung Galaxy S22", service: "Screen Replacement", date: "2026-02-19", time: "10:30 AM", status: "in_progress", phone: "+250 78 123 4567" },
    { id: "sapt-002", customerName: "Jean P.", device: "iPhone 13", service: "Battery Replacement", date: "2026-02-20", time: "9:00 AM", status: "confirmed", phone: "+250 78 555 6666" },
    { id: "sapt-003", customerName: "Marie N.", device: "Samsung Tab S7", service: "Screen Replacement", date: "2026-02-21", time: "11:00 AM", status: "pending", phone: "+250 78 777 8888" },
  ],
  customers: [
    { id: "c-001", name: "Blaise M.", email: "blaise@example.com", phone: "+250 78 123 4567", devices: 2, totalRepairs: 4, joinedAt: "2026-02-01", lastVisit: "2026-02-19" },
    { id: "c-002", name: "Jean P.", email: "jean@example.com", phone: "+250 78 555 6666", devices: 1, totalRepairs: 1, joinedAt: "2026-01-10", lastVisit: "2026-02-20" },
    { id: "c-003", name: "Marie N.", email: "marie@example.com", phone: "+250 78 777 8888", devices: 3, totalRepairs: 5, joinedAt: "2025-12-01", lastVisit: "2026-02-21" },
  ],
};

// Simulate async API
const api = (key, delay = 350) => new Promise(res => setTimeout(() => res(JSON.parse(JSON.stringify(DB[key]))), delay));

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const T = {
  navy: "#0f2044",
  navyMid: "#1a3260",
  blue: "#1d4ed8",
  blueHover: "#2563eb",
  accent: "#0ea5e9",
  teal: "#0891b2",
  bg: "#eef2fb",
  bgCard: "#ffffff",
  text: "#0c1830",
  muted: "#5a6a8a",
  border: "#d8e1f3",
  green: "#16a34a",
  red: "#dc2626",
  amber: "#d97706",
  profileGrad: "linear-gradient(135deg, #1d8fe0 0%, #0f6bb5 60%, #0a4d8f 100%)",
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=Fraunces:ital,wght@0,400;0,700;1,400;1,700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
html{scroll-behavior:smooth;}
body{font-family:'Outfit',sans-serif;background:${T.bg};color:${T.text};min-height:100vh;}
::-webkit-scrollbar{width:5px;height:5px;}
::-webkit-scrollbar-thumb{background:${T.border};border-radius:6px;}

/* Animations */
@keyframes fadeUp{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:translateY(0);}}
@keyframes shimmer{0%{background-position:200% 0;}100%{background-position:-200% 0;}}
@keyframes pulse{0%,100%{opacity:1;}50%{opacity:.5;}}
@keyframes spin{to{transform:rotate(360deg);}}
@keyframes dot{0%,80%,100%{opacity:0;}40%{opacity:1;}}

.fade-up{animation:fadeUp .4s ease both;}
.fade-up-1{animation-delay:.05s;}
.fade-up-2{animation-delay:.12s;}
.fade-up-3{animation-delay:.19s;}
.fade-up-4{animation-delay:.26s;}

/* Skeleton */
.sk{background:linear-gradient(90deg,#e2e8f0 25%,#f1f5f9 50%,#e2e8f0 75%);background-size:200% 100%;animation:shimmer 1.4s infinite;border-radius:8px;}

/* Typography */
.heading{font-family:'Fraunces',serif;font-weight:700;font-style:italic;}
.logo-text{font-family:'Fraunces',serif;font-weight:900;font-style:italic;font-size:1.5rem;color:#fff;letter-spacing:-.5px;}

/* Nav */
.nav-link{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:10px;cursor:pointer;color:rgba(255,255,255,.75);font-weight:500;font-size:.875rem;transition:all .18s;border:1.5px solid transparent;margin-bottom:3px;user-select:none;}
.nav-link:hover{color:#fff;background:rgba(255,255,255,.08);}
.nav-link.active{background:#fff;color:${T.navy};font-weight:700;border-color:transparent;}
.nav-link.active .nav-icon{filter:none;}

/* Cards */
.card{background:#fff;border-radius:16px;box-shadow:0 1px 10px rgba(15,32,68,.07);}
.card-hover{transition:transform .2s,box-shadow .2s;}
.card-hover:hover{transform:translateY(-3px);box-shadow:0 8px 24px rgba(15,32,68,.12);}

/* Stats */
.stat-card{background:#fff;border-radius:14px;padding:22px 20px;text-align:center;box-shadow:0 1px 6px rgba(15,32,68,.06);flex:1;border:1.5px solid transparent;transition:border-color .2s;}
.stat-card:hover{border-color:${T.blue};}
.stat-num{font-family:'Fraunces',serif;font-weight:700;font-size:2.4rem;color:${T.blue};line-height:1.1;}
.stat-label{color:${T.muted};font-size:.78rem;margin-top:5px;font-weight:500;text-transform:capitalize;}

/* Buttons */
.btn{border:none;border-radius:9px;padding:10px 20px;font-size:.875rem;font-weight:600;cursor:pointer;transition:all .18s;font-family:'Outfit',sans-serif;display:inline-flex;align-items:center;gap:7px;}
.btn-primary{background:${T.blue};color:#fff;}
.btn-primary:hover{background:${T.blueHover};transform:translateY(-1px);box-shadow:0 4px 14px rgba(29,78,216,.35);}
.btn-outline{background:transparent;color:${T.blue};border:1.5px solid ${T.blue};}
.btn-outline:hover{background:${T.blue};color:#fff;}
.btn-ghost{background:rgba(29,78,216,.06);color:${T.blue};}
.btn-ghost:hover{background:rgba(29,78,216,.12);}
.btn-danger{background:#fee2e2;color:${T.red};border:1.5px solid #fecaca;}
.btn-danger:hover{background:${T.red};color:#fff;}
.btn-sm{padding:7px 14px;font-size:.8rem;}
.btn-lg{padding:13px 28px;font-size:1rem;}

/* Forms */
.form-group{display:flex;flex-direction:column;gap:5px;}
.form-label{font-size:.8rem;font-weight:700;color:${T.text};}
.form-input{border:1.5px solid ${T.border};border-radius:9px;padding:10px 14px;font-size:.875rem;font-family:'Outfit',sans-serif;color:${T.text};background:#f8fafc;outline:none;transition:all .2s;width:100%;}
.form-input:focus{border-color:${T.blue};background:#fff;box-shadow:0 0 0 3px rgba(29,78,216,.08);}
.form-input::placeholder{color:#a0aec0;}
select.form-input{cursor:pointer;}

/* Badges */
.badge{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:20px;font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.4px;}
.badge-blue{background:#dbeafe;color:#1d4ed8;}
.badge-green{background:#dcfce7;color:#15803d;}
.badge-amber{background:#fef3c7;color:#92400e;}
.badge-red{background:#fee2e2;color:#b91c1c;}
.badge-gray{background:#f1f5f9;color:#475569;}

/* Status dot */
.dot{width:7px;height:7px;border-radius:50%;display:inline-block;}
.dot-green{background:${T.green};}
.dot-amber{background:${T.amber};}
.dot-red{background:${T.red};}
.dot-blue{background:${T.blue};}

/* Table */
.table-wrap{border-radius:14px;overflow:hidden;border:1.5px solid ${T.border};}
.table-head{display:grid;padding:12px 20px;background:${T.bg};font-size:.75rem;font-weight:700;color:${T.muted};text-transform:uppercase;letter-spacing:.5px;}
.table-row{display:grid;padding:14px 20px;border-top:1px solid ${T.border};align-items:center;font-size:.875rem;transition:background .15s;}
.table-row:hover{background:#f8fafc;}

/* Toggle */
.toggle{position:relative;width:42px;height:24px;border-radius:12px;cursor:pointer;transition:background .2s;flex-shrink:0;}
.toggle::after{content:'';position:absolute;top:3px;width:18px;height:18px;background:#fff;border-radius:50%;transition:left .2s;box-shadow:0 1px 4px rgba(0,0,0,.2);}
.toggle-on{background:${T.blue};}
.toggle-off{background:${T.border};}
.toggle-on::after{left:21px;}
.toggle-off::after{left:3px;}

/* Steps */
.step-wrap{display:flex;align-items:center;gap:0;margin-bottom:32px;}
.step-item{display:flex;align-items:center;gap:10px;flex:1;}
.step-circle{width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:.85rem;flex-shrink:0;transition:all .3s;}
.step-line{flex:1;height:2px;background:${T.border};margin:0 6px;transition:background .3s;}
.step-line-done{background:${T.blue};}
.step-active .step-circle{background:${T.blue};color:#fff;box-shadow:0 0 0 4px rgba(29,78,216,.18);}
.step-done .step-circle{background:${T.green};color:#fff;}
.step-pending .step-circle{background:${T.border};color:${T.muted};}
.step-label{font-size:.72rem;font-weight:600;color:${T.muted};}
.step-active .step-label{color:${T.blue};font-weight:700;}
.step-done .step-label{color:${T.green};}

/* Notification pill */
.notif-pill{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;background:${T.red};border-radius:9px;font-size:.65rem;font-weight:700;color:#fff;display:flex;align-items:center;justify-content:center;border:2px solid #fff;padding:0 4px;}

/* Misc */
.divider{height:1px;background:${T.border};margin:16px 0;}
.empty-state{text-align:center;padding:56px 24px;}
.empty-icon{font-size:3rem;margin-bottom:12px;}
.rating-star{color:#f59e0b;font-size:.9rem;}
`;

// ─── UTILS ───────────────────────────────────────────────────────────────────
const statusConfig = {
  in_progress: { label: "In Progress", cls: "badge-blue", dot: "dot-blue" },
  confirmed:   { label: "Confirmed",   cls: "badge-green", dot: "dot-green" },
  pending:     { label: "Pending",     cls: "badge-amber", dot: "dot-amber" },
  completed:   { label: "Completed",   cls: "badge-green", dot: "dot-green" },
  cancelled:   { label: "Cancelled",   cls: "badge-red",   dot: "dot-red" },
  needs_repair:{ label: "Needs Repair",cls: "badge-red",   dot: "dot-red" },
  healthy:     { label: "Healthy",     cls: "badge-green", dot: "dot-green" },
};

const StatusBadge = ({ status }) => {
  const s = statusConfig[status] || { label: status, cls: "badge-gray", dot: "dot-gray" };
  return <span className={`badge ${s.cls}`}><span className={`dot ${s.dot}`} />{s.label}</span>;
};

const Stars = ({ rating }) => (
  <span>{Array.from({ length: 5 }, (_, i) => (
    <span key={i} className="rating-star">{i < Math.round(rating) ? "★" : "☆"}</span>
  ))}</span>
);

const Skeleton = ({ h = 40, w = "100%", mb = 0 }) => (
  <div className="sk" style={{ height: h, width: w, marginBottom: mb }} />
);

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
function Sidebar({ active, onChange, role }) {
  const cNav = [
    { key: "dashboard",      label: "Dashboard",      icon: "⊞" },
    { key: "findRepair",     label: "Find Repair",    icon: "🔍" },
    { key: "bookRepair",     label: "Book Repair",    icon: "📅" },
    { key: "myDevices",      label: "My Devices",     icon: "📱" },
    { key: "appointments",   label: "Appointments",   icon: "📋" },
    { key: "repairHistory",  label: "Repair History", icon: "🕐" },
    { key: "profile",        label: "Profile",        icon: "👤" },
  ];
  const sNav = [
    { key: "dashboard",      label: "Dashboard",      icon: "⊞" },
    { key: "appointments",   label: "Appointments",   icon: "📅" },
    { key: "customers",      label: "Customers",      icon: "👥" },
    { key: "services",       label: "Services",       icon: "🔧" },
    { key: "status",         label: "Status",         icon: "📡" },
    { key: "reports",        label: "Reports",        icon: "📊" },
    { key: "profile",        label: "Profile",        icon: "🏪" },
  ];
  const nav = role === "shop" ? sNav : cNav;

  return (
    <aside style={{ width: 234, minHeight: "100vh", background: `linear-gradient(180deg, ${T.navy} 0%, ${T.navyMid} 100%)`, padding: "22px 14px", display: "flex", flexDirection: "column", position: "fixed", top: 0, left: 0, zIndex: 200 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28, paddingLeft: 6 }}>
        <div style={{ width: 36, height: 36, background: T.blue, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>🔧</div>
        <span className="logo-text">SureFix</span>
      </div>

      <div style={{ flex: 1 }}>
        {nav.map(n => (
          <div key={n.key} className={`nav-link${active === n.key ? " active" : ""}`} onClick={() => onChange(n.key)}>
            <span className="nav-icon" style={{ fontSize: "1rem", minWidth: 20, textAlign: "center" }}>{n.icon}</span>
            <span>{n.label}</span>
          </div>
        ))}
      </div>

      <div style={{ borderTop: "1px solid rgba(255,255,255,.1)", paddingTop: 14, display: "flex", flexDirection: "column", gap: 2 }}>
        <div className="nav-link"><span>⚙️</span><span>Settings</span></div>
        <div className="nav-link" style={{ color: "#fca5a5" }}><span>🚪</span><span>Logout</span></div>
      </div>
    </aside>
  );
}

function Topbar({ user }) {
  const [notifs] = useState(3);
  return (
    <header style={{ position: "fixed", top: 0, left: 234, right: 0, height: 62, background: "#fff", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: "flex-end", padding: "0 28px", gap: 18, zIndex: 100, boxShadow: "0 1px 8px rgba(15,32,68,.05)" }}>
      <div style={{ position: "relative" }}>
        <input className="form-input" placeholder="Search anything…" style={{ width: 220, background: T.bg, border: "none" }} />
        <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", color: T.muted }}>🔍</span>
      </div>
      <div style={{ position: "relative", cursor: "pointer", fontSize: "1.25rem" }}>
        🔔
        {notifs > 0 && <span className="notif-pill">{notifs}</span>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
        <div style={{ width: 36, height: 36, background: T.blue, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: ".85rem" }}>
          {user?.avatar || "?"}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: ".85rem", lineHeight: 1.2 }}>{user?.firstName || user?.companyName}</div>
          <div style={{ fontSize: ".72rem", color: T.muted, textTransform: "capitalize" }}>{user?.role}</div>
        </div>
      </div>
    </header>
  );
}

function PageWrap({ children }) {
  return (
    <main style={{ marginLeft: 234, paddingTop: 62 }}>
      <div style={{ maxWidth: 1080, margin: "0 auto", padding: "32px 28px" }}>
        {children}
      </div>
    </main>
  );
}

function SectionTitle({ children, sub, action }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 22 }}>
      <div>
        <h2 className="heading" style={{ fontSize: "1.6rem", color: T.text, lineHeight: 1.2 }}>{children}</h2>
        {sub && <p style={{ color: T.muted, fontSize: ".875rem", marginTop: 4 }}>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

// ─── CUSTOMER PAGES ───────────────────────────────────────────────────────────

function CustomerDashboard({ onNavigate }) {
  const [stats, setStats] = useState(null);
  const [apts, setApts] = useState([]);

  useEffect(() => {
    setTimeout(() => setStats({ upcoming: 0, active: 1, completed: 1, devices: 2 }), 400);
    api("appointments").then(setApts);
  }, []);

  const quickActions = [
    { icon: "🔍", title: "Find Repair Centre", desc: "Search nearby shops with live availability", page: "findRepair", color: T.blue },
    { icon: "📅", title: "Book Appointment", desc: "Schedule a repair at your preferred centre", page: "bookRepair", color: T.teal },
    { icon: "📱", title: "Register Device", desc: "Add a device to track its repair history", page: "myDevices", color: "#7c3aed" },
    { icon: "📋", title: "My Appointments", desc: "View and manage all your bookings", page: "appointments", color: T.amber },
  ];

  return (
    <PageWrap>
      <div className="fade-up">
        <p style={{ color: T.muted, fontSize: ".9rem", marginBottom: 4 }}>Good morning 👋</p>
        <SectionTitle sub="Here's what's happening with your devices today.">Welcome back, Blaise</SectionTitle>
      </div>

      {/* Stats */}
      <div className="fade-up fade-up-1" style={{ display: "flex", gap: 14, marginBottom: 28 }}>
        {[
          { label: "Upcoming", val: stats?.upcoming ?? "—" },
          { label: "Active Repairs", val: stats?.active ?? "—" },
          { label: "Completed Repairs", val: stats?.completed ?? "—" },
          { label: "My Devices", val: stats?.devices ?? "—" },
        ].map(s => (
          <div key={s.label} className="stat-card card-hover">
            {stats ? <div className="stat-num">{s.val}</div> : <Skeleton h={44} />}
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="fade-up fade-up-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 32 }}>
        {quickActions.map(a => (
          <div key={a.page} className="card card-hover" style={{ padding: "20px 22px", cursor: "pointer", border: `1.5px solid ${T.border}` }} onClick={() => onNavigate(a.page)}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 46, height: 46, background: a.color + "18", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem", flexShrink: 0 }}>{a.icon}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: ".95rem", marginBottom: 3 }}>{a.title}</div>
                <div style={{ color: T.muted, fontSize: ".8rem" }}>{a.desc}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Active appointment */}
      <div className="fade-up fade-up-3">
        <SectionTitle sub="Your currently active repairs" action={<button className="btn btn-ghost btn-sm" onClick={() => onNavigate("appointments")}>View all →</button>}>
          Active Appointments
        </SectionTitle>
        {apts.filter(a => a.status === "in_progress").length === 0 ? (
          <div className="card empty-state">
            <div className="empty-icon">📋</div>
            <div style={{ fontWeight: 700, marginBottom: 8, fontSize: "1.05rem" }}>No active repairs</div>
            <p style={{ color: T.muted, marginBottom: 20, fontSize: ".875rem" }}>Book your first repair appointment to get started</p>
            <button className="btn btn-primary" onClick={() => onNavigate("findRepair")}>🔍 Find a Repair Centre</button>
          </div>
        ) : (
          apts.filter(a => a.status === "in_progress").map(a => (
            <div key={a.id} className="card" style={{ padding: "20px 24px", marginBottom: 12, border: `1.5px solid ${T.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1, display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 20 }}>
                  <div>
                    <div style={{ fontWeight: 700, marginBottom: 3 }}>{a.shop}</div>
                    <div style={{ color: T.muted, fontSize: ".8rem" }}>{a.address}</div>
                    <div style={{ marginTop: 8, fontSize: ".8rem" }}>
                      <span style={{ fontWeight: 600, color: T.muted }}>Date & Time: </span>
                      <span>{a.date} · {a.time}</span>
                    </div>
                  </div>
                  <div><div style={{ fontSize: ".75rem", color: T.muted, fontWeight: 600, marginBottom: 3 }}>DEVICE</div><div style={{ fontWeight: 600, fontSize: ".875rem" }}>{a.device}</div></div>
                  <div><div style={{ fontSize: ".75rem", color: T.muted, fontWeight: 600, marginBottom: 3 }}>SERVICE</div><div style={{ fontWeight: 600, fontSize: ".875rem" }}>{a.service}</div></div>
                </div>
                <StatusBadge status={a.status} />
              </div>
              {a.technicianNote && (
                <div style={{ marginTop: 14, padding: "10px 14px", background: "#f0f7ff", borderRadius: 8, border: `1px solid #bfdbfe`, fontSize: ".8rem" }}>
                  <span style={{ fontWeight: 700, color: T.blue }}>🔧 Technician note: </span>
                  <span style={{ color: T.navyMid }}>{a.technicianNote}</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </PageWrap>
  );
}

function FindRepairCenter({ onSelect }) {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    api("repairCenters").then(d => { setCenters(d); setLoading(false); });
  }, []);

  const filtered = centers.filter(c => c.name.toLowerCase().includes(filter.toLowerCase()) || c.address.toLowerCase().includes(filter.toLowerCase()));

  return (
    <PageWrap>
      <SectionTitle sub="Visit any of our authorized service centers for on-the-spot diagnostics.">
        Find a Repair Centre
      </SectionTitle>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: 24, alignItems: "start" }}>
        {/* Left: list */}
        <div>
          <input className="form-input" placeholder="Search by name or location…" value={filter} onChange={e => setFilter(e.target.value)} style={{ marginBottom: 16 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {loading ? [1,2,3].map(i => <div key={i} className="card sk" style={{ height: 180 }} />) :
              filtered.map(c => (
                <div key={c.id} className="card card-hover" style={{ padding: "18px 20px", border: `1.5px solid ${T.border}`, cursor: "pointer" }} onClick={() => onSelect && onSelect(c)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <div style={{ fontWeight: 700, fontSize: "1rem" }}>{c.name}</div>
                    <StatusBadge status={c.status === "Open" ? "confirmed" : "pending"} />
                  </div>
                  <div style={{ color: T.muted, fontSize: ".82rem", marginBottom: 6 }}>📍 {c.address}</div>
                  <div style={{ color: T.muted, fontSize: ".82rem", marginBottom: 6 }}>📞 {c.phone} &nbsp;·&nbsp; ⏰ {c.hours}</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                    {c.specializations.map(s => <span key={s} className="badge badge-blue">{s}</span>)}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ fontSize: ".8rem" }}>
                      <Stars rating={c.rating} /><span style={{ marginLeft: 5, color: T.muted }}>{c.rating} ({c.reviews})</span>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <span style={{ fontSize: ".78rem", color: T.muted }}>🕐 {c.waitTime}</span>
                      <span style={{ fontSize: ".78rem", color: c.capacity.includes("Full") ? T.red : T.green }}>• {c.capacity}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                    <button className="btn btn-primary btn-sm" style={{ flex: 1 }}>Book Appointment</button>
                    <button className="btn btn-outline btn-sm">📞 Call</button>
                  </div>
                </div>
              ))
            }
          </div>
        </div>

        {/* Right: Map placeholder */}
        <div className="card" style={{ background: T.navy, minHeight: 520, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", borderRadius: 20, overflow: "hidden", position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 30% 40%, rgba(29,78,216,.3) 0%, transparent 60%), radial-gradient(circle at 70% 70%, rgba(14,165,233,.2) 0%, transparent 50%)" }} />
          <div style={{ textAlign: "center", color: "#fff", zIndex: 1 }}>
            <div style={{ fontSize: "3rem", marginBottom: 14 }}>🗺️</div>
            <div style={{ fontFamily: "Fraunces, serif", fontStyle: "italic", fontWeight: 700, fontSize: "1.3rem", marginBottom: 8 }}>Interactive Map</div>
            <p style={{ color: "rgba(255,255,255,.6)", fontSize: ".85rem", marginBottom: 20 }}>Google Maps API integration<br/>shows real-time centre availability</p>
            <div style={{ display: "flex", gap: 16, justifyContent: "center", fontSize: ".78rem" }}>
              {[["#ef4444","High Severity"],["#f59e0b","Medium"],["#06b6d4","Low"]].map(([c,l]) => (
                <span key={l} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{ width: 10, height: 10, background: c, borderRadius: "50%", display: "inline-block" }} />{l}
                </span>
              ))}
            </div>
          </div>
          {/* Fake pins */}
          {[{top:"30%",left:"35%",c:"#ef4444"},{top:"55%",left:"60%",c:"#f59e0b"},{top:"70%",left:"30%",c:"#06b6d4"},{top:"40%",left:"70%",c:"#ef4444"}].map((p,i) => (
            <div key={i} style={{ position: "absolute", top: p.top, left: p.left, width: 16, height: 16, background: p.c, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", border: "2px solid rgba(255,255,255,.8)", boxShadow: "0 2px 8px rgba(0,0,0,.3)" }} />
          ))}
        </div>
      </div>
    </PageWrap>
  );
}

function BookRepairFlow({ onDone }) {
  const [step, setStep] = useState(0); // 0=center 1=device 2=service 3=datetime 4=confirm 5=done
  const [selected, setSelected] = useState({ center: null, device: null, service: null, date: "", time: "" });
  const [centers, setCenters] = useState([]);
  const [devices, setDevices] = useState([]);
  const [services, setServices] = useState([]);

  useEffect(() => {
    api("repairCenters").then(setCenters);
    api("devices").then(setDevices);
    api("services").then(setServices);
  }, []);

  const steps = ["Choose Centre","Your Device","Service","Date & Time","Confirm"];
  const times = ["9:00 AM","10:00 AM","11:00 AM","1:00 PM","2:00 PM","3:00 PM","4:00 PM"];

  const canNext = [
    !!selected.center, !!selected.device, !!selected.service,
    !!(selected.date && selected.time), true
  ];

  if (step === 5) return (
    <PageWrap>
      <div className="card" style={{ padding: 56, textAlign: "center", maxWidth: 500, margin: "0 auto" }}>
        <div style={{ width: 72, height: 72, background: "#dcfce7", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", margin: "0 auto 20px" }}>✅</div>
        <h2 className="heading" style={{ fontSize: "1.5rem", marginBottom: 10 }}>Booking Confirmed!</h2>
        <p style={{ color: T.muted, marginBottom: 8, fontSize: ".875rem" }}>Your appointment at <strong>{selected.center?.name}</strong> has been booked.</p>
        <p style={{ color: T.muted, marginBottom: 24, fontSize: ".875rem" }}>📅 {selected.date} at {selected.time}</p>
        <div style={{ background: T.bg, borderRadius: 12, padding: 16, marginBottom: 24, textAlign: "left" }}>
          <div style={{ display: "grid", gap: 8, fontSize: ".85rem" }}>
            {[["Device",selected.device?.name],["Service",selected.service?.name],["Est. Time",selected.service?.duration]].map(([k,v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: T.muted }}>{k}</span><span style={{ fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
        <p style={{ color: T.muted, fontSize: ".78rem", marginBottom: 20 }}>📧 Confirmation email sent to blaise@example.com</p>
        <button className="btn btn-primary" onClick={() => { setStep(0); setSelected({ center: null, device: null, service: null, date: "", time: "" }); }}>Book Another</button>
      </div>
    </PageWrap>
  );

  return (
    <PageWrap>
      <SectionTitle sub="Follow the steps below to schedule your repair appointment.">Book a Repair</SectionTitle>

      {/* Stepper */}
      <div className="step-wrap">
        {steps.map((s, i) => (
          <div key={s} className="step-item" style={{ flex: i < steps.length - 1 ? 1 : "initial" }}>
            <div className={`step-item ${i < step ? "step-done" : i === step ? "step-active" : "step-pending"}`} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div className="step-circle">{i < step ? "✓" : i + 1}</div>
              <span className="step-label">{s}</span>
            </div>
            {i < steps.length - 1 && <div className={`step-line ${i < step ? "step-line-done" : ""}`} />}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="card" style={{ padding: 28, marginBottom: 20 }}>
        {step === 0 && (
          <div>
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Select a Repair Centre</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {centers.map(c => (
                <div key={c.id} onClick={() => setSelected(p => ({ ...p, center: c }))}
                  style={{ padding: "14px 18px", borderRadius: 12, border: `2px solid ${selected.center?.id === c.id ? T.blue : T.border}`, cursor: "pointer", transition: "border-color .18s", background: selected.center?.id === c.id ? "#eff6ff" : "#fff" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div style={{ fontWeight: 700 }}>{c.name}</div>
                    <StatusBadge status={c.status === "Open" ? "confirmed" : "pending"} />
                  </div>
                  <div style={{ color: T.muted, fontSize: ".82rem", marginTop: 4 }}>{c.address} · {c.distance}</div>
                  <div style={{ display: "flex", gap: 14, marginTop: 6, fontSize: ".8rem", color: T.muted }}>
                    <span><Stars rating={c.rating} /> {c.rating}</span>
                    <span>🕐 {c.waitTime}</span>
                    <span style={{ color: c.capacity.includes("Full") ? T.red : T.green }}>• {c.capacity}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {step === 1 && (
          <div>
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Which device needs repair?</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {devices.map(d => (
                <div key={d.id} onClick={() => setSelected(p => ({ ...p, device: d }))}
                  style={{ padding: "14px 18px", borderRadius: 12, border: `2px solid ${selected.device?.id === d.id ? T.blue : T.border}`, cursor: "pointer", transition: "border-color .18s", background: selected.device?.id === d.id ? "#eff6ff" : "#fff", display: "flex", alignItems: "center", gap: 14 }}>
                  <span style={{ fontSize: "1.8rem" }}>{d.type === "Smartphone" ? "📱" : "💻"}</span>
                  <div>
                    <div style={{ fontWeight: 700 }}>{d.name}</div>
                    <div style={{ color: T.muted, fontSize: ".8rem" }}>{d.type} · SN: {d.serial}</div>
                    {d.status === "needs_repair" && <div style={{ marginTop: 4 }}><StatusBadge status="needs_repair" /></div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {step === 2 && (
          <div>
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Select a Service</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {services.map(s => (
                <div key={s.id} onClick={() => setSelected(p => ({ ...p, service: s }))}
                  style={{ padding: "16px 18px", borderRadius: 12, border: `2px solid ${selected.service?.id === s.id ? T.blue : T.border}`, cursor: "pointer", transition: "all .18s", background: selected.service?.id === s.id ? "#eff6ff" : "#fff" }}>
                  <div style={{ fontSize: "1.8rem", marginBottom: 8 }}>{s.icon}</div>
                  <div style={{ fontWeight: 700, marginBottom: 4, fontSize: ".9rem" }}>{s.name}</div>
                  <div style={{ color: T.muted, fontSize: ".78rem" }}>⏱ {s.duration}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        {step === 3 && (
          <div>
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Choose Date & Time</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div className="form-group">
                <label className="form-label">Preferred Date</label>
                <input type="date" className="form-input" value={selected.date} onChange={e => setSelected(p => ({ ...p, date: e.target.value }))} min={new Date().toISOString().split("T")[0]} />
              </div>
              <div className="form-group">
                <label className="form-label">Available Time Slots</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {times.map(t => (
                    <div key={t} onClick={() => setSelected(p => ({ ...p, time: t }))}
                      style={{ padding: "7px 14px", borderRadius: 8, border: `1.5px solid ${selected.time === t ? T.blue : T.border}`, cursor: "pointer", fontSize: ".82rem", fontWeight: 600, background: selected.time === t ? T.blue : "#fff", color: selected.time === t ? "#fff" : T.text, transition: "all .15s" }}>
                      {t}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        {step === 4 && (
          <div>
            <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Confirm Your Booking</h3>
            <div style={{ background: T.bg, borderRadius: 14, padding: 20, display: "grid", gap: 14 }}>
              {[
                ["Repair Centre", selected.center?.name, selected.center?.address],
                ["Device", selected.device?.name, `SN: ${selected.device?.serial}`],
                ["Service", selected.service?.name, selected.service?.duration ? `Est. time: ${selected.service?.duration}` : null],
                ["Date & Time", selected.date, selected.time],
              ].map(([k, v, sub]) => (
                <div key={k} style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                  <div style={{ width: 90, color: T.muted, fontSize: ".8rem", fontWeight: 600, paddingTop: 2 }}>{k}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: ".9rem" }}>{v}</div>
                    {sub && <div style={{ color: T.muted, fontSize: ".8rem" }}>{sub}</div>}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16, padding: "12px 16px", background: "#fefce8", borderRadius: 10, border: "1px solid #fde68a", fontSize: ".82rem", color: "#92400e" }}>
              ⚠️ You'll receive a confirmation email and SMS reminder 1 hour before your appointment.
            </div>
          </div>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <button className="btn btn-outline" onClick={() => setStep(p => Math.max(0, p - 1))} disabled={step === 0} style={{ opacity: step === 0 ? .4 : 1 }}>← Back</button>
        <button className="btn btn-primary" disabled={!canNext[step]} style={{ opacity: canNext[step] ? 1 : .4 }}
          onClick={() => { if (step < 4) setStep(p => p + 1); else setStep(5); }}>
          {step === 4 ? "✅ Confirm Booking" : "Next →"}
        </button>
      </div>
    </PageWrap>
  );
}

function MyDevices({ onBook }) {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: "Smartphone", brand: "Samsung", model: "", serial: "", issue: "" });

  useEffect(() => { api("devices").then(d => { setDevices(d); setLoading(false); }); }, []);

  const deviceTypes = ["Smartphone", "Tablet", "Laptop", "Desktop", "Printer", "Other"];
  const brands = ["Samsung", "Apple", "Huawei", "Tecno", "HP", "Dell", "Lenovo", "Asus"];

  return (
    <PageWrap>
      <SectionTitle sub="Manage your registered devices and track their repair history."
        action={<button className="btn btn-primary btn-sm" onClick={() => setShowForm(!showForm)}>{showForm ? "✕ Cancel" : "+ Add Device"}</button>}>
        My Devices
      </SectionTitle>

      {showForm && (
        <div className="card fade-up" style={{ padding: 24, marginBottom: 24, border: `1.5px solid ${T.blue}` }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Register New Device</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Device Type</label>
              <select className="form-input" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                {deviceTypes.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Brand</label>
              <select className="form-input" value={form.brand} onChange={e => setForm(p => ({ ...p, brand: e.target.value }))}>
                {brands.map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Model</label>
              <input className="form-input" placeholder="e.g. Galaxy S22" value={form.model} onChange={e => setForm(p => ({ ...p, model: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Serial Number (optional)</label>
              <input className="form-input" placeholder="e.g. R58N123456789" value={form.serial} onChange={e => setForm(p => ({ ...p, serial: e.target.value }))} />
            </div>
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">Issue Description</label>
              <textarea className="form-input" rows={3} placeholder="Describe the problem with your device..." style={{ resize: "none" }} value={form.issue} onChange={e => setForm(p => ({ ...p, issue: e.target.value }))} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 20 }}>
            <button className="btn btn-outline btn-sm" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn btn-primary btn-sm" onClick={() => { setShowForm(false); }}>💾 Register Device</button>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16 }}>
        {loading ? [1,2].map(i => <div key={i} className="card sk" style={{ height: 240 }} />) :
          devices.map(d => (
            <div key={d.id} className="card card-hover" style={{ padding: 22, border: `1.5px solid ${T.border}` }}>
              <div style={{ textAlign: "center", marginBottom: 14 }}>
                <div style={{ fontSize: "2.8rem", marginBottom: 10 }}>{d.type === "Smartphone" ? "📱" : "💻"}</div>
                <div style={{ fontWeight: 700, fontSize: ".95rem", marginBottom: 3 }}>{d.name}</div>
                <div style={{ color: T.muted, fontSize: ".75rem", marginBottom: 8 }}>SN: {d.serial}</div>
                <StatusBadge status={d.status} />
              </div>
              {d.issue && <div style={{ fontSize: ".8rem", color: T.muted, textAlign: "center", marginBottom: 14, fontStyle: "italic" }}>"{d.issue}"</div>}
              <div style={{ display: "flex", gap: 8 }}>
                <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => onBook && onBook()}>Book Repair</button>
                <button className="btn btn-ghost btn-sm">Edit</button>
              </div>
            </div>
          ))
        }
        <div className="card card-hover" style={{ padding: 22, border: `2px dashed ${T.border}`, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 200 }} onClick={() => setShowForm(true)}>
          <div style={{ width: 48, height: 48, background: T.bg, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem", marginBottom: 10, color: T.blue }}>+</div>
          <div style={{ fontWeight: 600, color: T.muted }}>Add Another Device</div>
        </div>
      </div>
    </PageWrap>
  );
}

function AppointmentHistory({ role }) {
  const [apts, setApts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const key = role === "shop" ? "shopAppointments" : "appointments";
    api(key).then(d => { setApts(d); setLoading(false); });
  }, [role]);

  const statuses = ["all", "in_progress", "confirmed", "pending", "completed"];
  const filtered = filter === "all" ? apts : apts.filter(a => a.status === filter);

  return (
    <PageWrap>
      <SectionTitle sub={role === "shop" ? "Manage all incoming repair bookings." : "View and manage all your repair appointments."}>
        {role === "shop" ? "Appointments" : "My Appointments"}
      </SectionTitle>

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {statuses.map(s => (
          <button key={s} className={`btn btn-sm ${filter === s ? "btn-primary" : "btn-ghost"}`} onClick={() => setFilter(s)}>
            {s === "all" ? "All" : statusConfig[s]?.label || s}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[1,2,3].map(i => <div key={i} className="card sk" style={{ height: 100 }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-icon">📋</div>
          <div style={{ fontWeight: 700, marginBottom: 8 }}>No appointments found</div>
          <p style={{ color: T.muted, fontSize: ".875rem" }}>Try changing the filter or book a new appointment.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.map(a => (
            <div key={a.id} className="card" style={{ padding: "18px 22px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1, display: "grid", gridTemplateColumns: role === "shop" ? "2fr 1fr 1fr 1fr" : "2fr 1fr 1fr", gap: 16 }}>
                  {role === "shop" ? (
                    <>
                      <div>
                        <div style={{ fontWeight: 700 }}>{a.customerName}</div>
                        <div style={{ color: T.muted, fontSize: ".8rem" }}>{a.phone}</div>
                        <div style={{ marginTop: 5, fontSize: ".78rem" }}>{a.date} · {a.time}</div>
                      </div>
                      <div><span style={{ fontSize: ".75rem", color: T.muted, fontWeight: 600 }}>DEVICE</span><br /><span style={{ fontWeight: 600, fontSize: ".85rem" }}>{a.device}</span></div>
                      <div><span style={{ fontSize: ".75rem", color: T.muted, fontWeight: 600 }}>SERVICE</span><br /><span style={{ fontWeight: 600, fontSize: ".85rem" }}>{a.service}</span></div>
                    </>
                  ) : (
                    <>
                      <div>
                        <div style={{ fontWeight: 700 }}>{a.shop}</div>
                        <div style={{ color: T.muted, fontSize: ".8rem" }}>{a.address}</div>
                        <div style={{ marginTop: 5, fontSize: ".78rem" }}>{a.date} · {a.time}</div>
                      </div>
                      <div><span style={{ fontSize: ".75rem", color: T.muted, fontWeight: 600 }}>DEVICE</span><br /><span style={{ fontWeight: 600, fontSize: ".85rem" }}>{a.device}</span></div>
                      <div><span style={{ fontSize: ".75rem", color: T.muted, fontWeight: 600 }}>SERVICE</span><br /><span style={{ fontWeight: 600, fontSize: ".85rem" }}>{a.service}</span></div>
                    </>
                  )}
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
                  <StatusBadge status={a.status} />
                  {role === "shop" && (
                    <div style={{ display: "flex", gap: 6 }}>
                      <button className="btn btn-ghost btn-sm">Update Status</button>
                      <button className="btn btn-danger btn-sm">Cancel</button>
                    </div>
                  )}
                  {role === "customer" && a.status !== "completed" && (
                    <button className="btn btn-danger btn-sm">Cancel</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageWrap>
  );
}

function CustomerProfile() {
  const [user, setUser] = useState(null);
  useEffect(() => { api("users").then(u => setUser(u["customer-001"])); }, []);

  if (!user) return <PageWrap><Skeleton h={300} /></PageWrap>;

  return (
    <PageWrap>
      {/* Banner */}
      <div style={{ background: T.profileGrad, borderRadius: 18, padding: "28px 32px", color: "#fff", marginBottom: 24, display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ width: 80, height: 80, background: "rgba(255,255,255,.2)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Fraunces, serif", fontWeight: 900, fontSize: "1.6rem", border: "3px solid rgba(255,255,255,.35)", flexShrink: 0 }}>{user.avatar}</div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: "1.7rem", marginBottom: 4 }}>{user.firstName} {user.lastName}</h2>
          <div style={{ display: "flex", gap: 20, fontSize: ".85rem", opacity: .9, marginBottom: 14 }}>
            <span>📧 {user.email}</span><span>📞 {user.phone}</span>
          </div>
          <div style={{ display: "flex", gap: 28 }}>
            {[["3","Devices"],["4","Total Repairs"],["2WKS","Member since"]].map(([v,l]) => (
              <div key={l}><div style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: "1.25rem" }}>{v}</div><div style={{ fontSize: ".72rem", opacity: .75 }}>{l}</div></div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 20 }}>
        {/* Personal info */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: "1.1rem", marginBottom: 20, textAlign: "center", fontStyle: "italic" }}>Personal Information</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {[["First name","firstName"],["Last name","lastName"],["Email Address","email"],["Phone number","phone"]].map(([l,k]) => (
              <div key={k} className="form-group">
                <label className="form-label">{l}</label>
                <input className="form-input" defaultValue={user[k]} />
              </div>
            ))}
            <div className="form-group" style={{ gridColumn: "1 / -1" }}>
              <label className="form-label">Location</label>
              <input className="form-input" defaultValue={user.location} />
            </div>
          </div>
          <div style={{ textAlign: "right", marginTop: 16 }}>
            <button className="btn btn-primary btn-sm">💾 Save Changes</button>
          </div>
        </div>

        {/* Preferences */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: "1.1rem", marginBottom: 20, textAlign: "center", fontStyle: "italic" }}>Preferences</h3>
          {[
            ["emailNotifications","Email Notifications","Receive appointment reminders and updates","email"],
            ["smsNotifications","SMS Notifications","Get text reminders before appointments","sms"],
            ["marketingUpdates","Marketing Updates","Receive offers and promotions from centres","marketing"],
          ].map(([k,label,desc,pref]) => (
            <div key={k} style={{ padding: "14px 0", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: ".875rem" }}>{label}</div>
                <div style={{ color: T.muted, fontSize: ".78rem" }}>{desc}</div>
              </div>
              <div className={`toggle ${user.preferences[pref] ? "toggle-on" : "toggle-off"}`}
                onClick={() => setUser({ ...user, preferences: { ...user.preferences, [pref]: !user.preferences[pref] } })} />
            </div>
          ))}
        </div>
      </div>
    </PageWrap>
  );
}

// ─── REPAIR SHOP PAGES ────────────────────────────────────────────────────────

function ShopDashboard({ onNavigate }) {
  const [apts, setApts] = useState([]);
  useEffect(() => { api("shopAppointments").then(setApts); }, []);

  const stats = [
    { label: "Today's Appointments", val: apts.length },
    { label: "In Progress", val: apts.filter(a => a.status === "in_progress").length },
    { label: "Pending Confirmation", val: apts.filter(a => a.status === "pending").length },
    { label: "Completed Today", val: 2 },
  ];

  return (
    <PageWrap>
      <div className="fade-up">
        <p style={{ color: T.muted, fontSize: ".9rem", marginBottom: 4 }}>Good morning 👋</p>
        <SectionTitle sub="Here's an overview of your repair centre today.">Welcome back, TechFix Pro</SectionTitle>
      </div>

      <div className="fade-up fade-up-1" style={{ display: "flex", gap: 14, marginBottom: 28 }}>
        {stats.map(s => (
          <div key={s.label} className="stat-card card-hover">
            <div className="stat-num">{s.val}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="fade-up fade-up-2" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 28 }}>
        {[
          { icon: "📅", title: "Manage Appointments", desc: "View and update all bookings", page: "appointments", color: T.blue },
          { icon: "👥", title: "Customer List", desc: "Browse and manage your customers", page: "customers", color: T.teal },
          { icon: "📡", title: "Availability Status", desc: "Update your capacity & time slots", page: "status", color: "#7c3aed" },
        ].map(a => (
          <div key={a.page} className="card card-hover" style={{ padding: "18px 20px", cursor: "pointer", border: `1.5px solid ${T.border}` }} onClick={() => onNavigate(a.page)}>
            <div style={{ width: 42, height: 42, background: a.color + "18", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem", marginBottom: 12 }}>{a.icon}</div>
            <div style={{ fontWeight: 700, fontSize: ".9rem", marginBottom: 4 }}>{a.title}</div>
            <div style={{ color: T.muted, fontSize: ".78rem" }}>{a.desc}</div>
          </div>
        ))}
      </div>

      {/* Today's upcoming */}
      <div className="fade-up fade-up-3">
        <SectionTitle sub="Appointments for today" action={<button className="btn btn-ghost btn-sm" onClick={() => onNavigate("appointments")}>View all →</button>}>
          Today's Schedule
        </SectionTitle>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {apts.map(a => (
            <div key={a.id} className="card" style={{ padding: "16px 20px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr", gap: 16, alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{a.customerName}</div>
                  <div style={{ color: T.muted, fontSize: ".78rem" }}>{a.phone}</div>
                </div>
                <div style={{ fontSize: ".85rem" }}><span style={{ fontSize: ".72rem", color: T.muted, fontWeight: 600 }}>DEVICE</span><br />{a.device}</div>
                <div style={{ fontSize: ".85rem" }}><span style={{ fontSize: ".72rem", color: T.muted, fontWeight: 600 }}>SERVICE</span><br />{a.service}</div>
                <div style={{ fontSize: ".85rem" }}><span style={{ fontSize: ".72rem", color: T.muted, fontWeight: 600 }}>TIME</span><br />{a.time}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
                  <StatusBadge status={a.status} />
                  <button className="btn btn-ghost btn-sm">Update</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageWrap>
  );
}

function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  useEffect(() => { api("customers").then(d => { setCustomers(d); setLoading(false); }); }, []);
  const filtered = customers.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()));

  return (
    <PageWrap>
      <SectionTitle sub="All customers who have booked repairs at your centre.">Customers</SectionTitle>
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <input className="form-input" placeholder="Search customers…" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
      </div>
      <div className="table-wrap">
        <div className="table-head" style={{ gridTemplateColumns: "2fr 2fr 1fr 1fr 1fr 1fr" }}>
          <span>Customer</span><span>Email</span><span>Devices</span><span>Repairs</span><span>Last Visit</span><span>Actions</span>
        </div>
        {loading ? [1,2,3].map(i => <div key={i} style={{ padding: "12px 20px" }}><Skeleton h={32} /></div>) :
          filtered.map(c => (
            <div key={c.id} className="table-row" style={{ gridTemplateColumns: "2fr 2fr 1fr 1fr 1fr 1fr" }}>
              <div style={{ fontWeight: 700 }}>{c.name}</div>
              <div style={{ color: T.muted, fontSize: ".85rem" }}>{c.email}</div>
              <div>{c.devices}</div>
              <div>{c.totalRepairs}</div>
              <div style={{ color: T.muted, fontSize: ".8rem" }}>{c.lastVisit}</div>
              <div><button className="btn btn-ghost btn-sm">View</button></div>
            </div>
          ))
        }
      </div>
    </PageWrap>
  );
}

function ShopProfile() {
  const [data, setData] = useState(null);
  useEffect(() => { api("users").then(u => setData(u["shop-001"])); }, []);
  if (!data) return <PageWrap><Skeleton h={300} /></PageWrap>;

  return (
    <PageWrap>
      <div style={{ background: T.profileGrad, borderRadius: 18, padding: "28px 32px", color: "#fff", marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 80, height: 80, background: "rgba(255,255,255,.2)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Fraunces, serif", fontWeight: 900, fontSize: "1.6rem", border: "3px solid rgba(255,255,255,.35)", flexShrink: 0 }}>{data.avatar}</div>
          <div>
            <h2 style={{ fontFamily: "Fraunces, serif", fontWeight: 700, fontSize: "1.6rem", marginBottom: 4 }}>{data.companyName}</h2>
            <div style={{ display: "flex", gap: 20, fontSize: ".85rem", opacity: .9, marginBottom: 14 }}>
              <span>📧 {data.email}</span><span>📞 {data.phone}</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <Stars rating={data.rating} />
              <span style={{ fontSize: ".85rem", opacity: .85 }}>{data.rating} · {data.verified ? "✅ Verified Centre" : "Unverified"}</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: "Fraunces, serif", fontStyle: "italic", fontWeight: 700, fontSize: "1.1rem", marginBottom: 20, textAlign: "center" }}>Business Information</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {[["Company Name","companyName"],["Owner Name","ownerName"],["Phone Number","phone"],["Email","email"],["TIN Number","tinNumber"]].map(([l,k]) => (
              <div key={k} className="form-group" style={k === "companyName" ? { gridColumn: "1 / -1" } : {}}>
                <label className="form-label">{l}</label>
                <input className="form-input" defaultValue={data[k]} />
              </div>
            ))}
          </div>
          <div style={{ textAlign: "right", marginTop: 16 }}><button className="btn btn-primary btn-sm">💾 Save</button></div>
        </div>

        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontFamily: "Fraunces, serif", fontStyle: "italic", fontWeight: 700, fontSize: "1.1rem", marginBottom: 20, textAlign: "center" }}>Centre Details</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {[["Address","address"],["Open Hours","openHours"],["Specialization","specialization"],["Rating","rating"]].map(([l,k]) => (
              <div key={k} className="form-group">
                <label className="form-label">{l}</label>
                <input className="form-input" defaultValue={data[k]} />
              </div>
            ))}
          </div>
          <div className="divider" />
          <div style={{ fontWeight: 700, marginBottom: 12, fontSize: ".875rem" }}>Specializations</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {["Smartphone","Tablet","Laptop","Desktop","Printer"].map(s => (
              <span key={s} className={`badge ${["Smartphone","Tablet","Laptop"].includes(s) ? "badge-blue" : "badge-gray"}`} style={{ cursor: "pointer", fontSize: ".78rem" }}>{s}</span>
            ))}
          </div>
          <div style={{ textAlign: "right", marginTop: 16 }}><button className="btn btn-primary btn-sm">💾 Save Details</button></div>
        </div>
      </div>
    </PageWrap>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function SureFix() {
  const [role, setRole] = useState("customer");
  const [page, setPage] = useState("dashboard");

  const customerUser = DB.users["customer-001"];
  const shopUser = DB.users["shop-001"];
  const currentUser = role === "customer" ? customerUser : shopUser;

  const renderPage = () => {
    if (role === "customer") {
      switch (page) {
        case "dashboard":    return <CustomerDashboard onNavigate={setPage} />;
        case "findRepair":   return <FindRepairCenter />;
        case "bookRepair":   return <BookRepairFlow onDone={() => setPage("appointments")} />;
        case "myDevices":    return <MyDevices onBook={() => setPage("bookRepair")} />;
        case "appointments":
        case "repairHistory":return <AppointmentHistory role="customer" />;
        case "profile":      return <CustomerProfile />;
        default:             return <CustomerDashboard onNavigate={setPage} />;
      }
    } else {
      switch (page) {
        case "dashboard":   return <ShopDashboard onNavigate={setPage} />;
        case "appointments":return <AppointmentHistory role="shop" />;
        case "customers":   return <CustomersPage />;
        case "profile":     return <ShopProfile />;
        default:            return <ShopDashboard onNavigate={setPage} />;
      }
    }
  };

  return (
    <>
      <style>{CSS}</style>

      {/* Role switcher (demo only) */}
      <div style={{ position: "fixed", bottom: 20, right: 20, zIndex: 9999, background: "#fff", borderRadius: 14, padding: "10px 14px", boxShadow: "0 6px 24px rgba(15,32,68,.18)", display: "flex", gap: 8, alignItems: "center", border: `1px solid ${T.border}` }}>
        <span style={{ fontSize: ".72rem", color: T.muted, fontWeight: 700, marginRight: 4 }}>VIEW AS</span>
        {[["customer","👤 Customer"],["shop","🏪 Repair Shop"]].map(([r, l]) => (
          <button key={r} onClick={() => { setRole(r); setPage("dashboard"); }}
            style={{ padding: "6px 14px", borderRadius: 8, border: `1.5px solid ${role === r ? T.blue : T.border}`, background: role === r ? T.blue : "#fff", color: role === r ? "#fff" : T.text, cursor: "pointer", fontWeight: 700, fontSize: ".78rem", fontFamily: "Outfit, sans-serif", transition: "all .15s" }}>
            {l}
          </button>
        ))}
      </div>

      <Sidebar active={page} onChange={p => setPage(p)} role={role} />
      <Topbar user={currentUser} />
      {renderPage()}
    </>
  );
}
