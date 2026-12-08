import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Search, Menu, X, BriefcaseBusiness, GraduationCap, Rocket, Handshake, MapPin, CalendarDays, Globe2, Users, BookOpen, HeartHandshake, ChevronRight } from "lucide-react";

const copy = {
  rw: {
    nav: ["Ahabanza", "Amahirwe", "Amasomo", "Community", "Twebwe"],
    eyebrow: "URUBYIRUKO RW'U RWANDA, AMAHIRWE NI AYANYU",
    titleA: "Ihuriro ry'amahirwe",
    titleB: "n'iterambere",
    subtitle: "Menya akazi, amahugurwa, buruse n'abafatanyabikorwa bagufasha kugera ku nzozi zawe.",
    explore: "Reba amahirwe", join: "Injira muri Youth Connect",
    search: "Shakisha amahirwe, amasomo cyangwa ibikorwa...",
    categories: "Shakisha ukurikije icyo ukeneye",
    categoriesSub: "Aho waba uri hose, intambwe yawe ikurikira itangirira hano.",
    latest: "Amahirwe aheruka", viewAll: "Reba yose",
    how: "Tangirira hano", howSub: "Intambwe eshatu zagufasha kugera ku mahirwe.",
    steps: [["Shaka amahirwe", "Hitamo amahirwe ajyanye n'ubumenyi n'intego byawe."], ["Iyandikishe", "Kora umwirondoro wawe kandi usabe amahirwe."], ["Tera imbere", "Ongera ubumenyi, uhure n'abandi kandi utere imbere."]],
    cta: "Ejo hazaza hawe hatangirira uyu munsi", ctaSub: "Twifatanye n'urubyiruko ruharanira impinduka nziza.", footer: "Ihuriro ry'urubyiruko, ubumenyi n'amahirwe mu Rwanda."
  },
  en: {
    nav: ["Home", "Opportunities", "Courses", "Community", "About"],
    eyebrow: "RWANDA'S YOUTH. YOUR NEXT OPPORTUNITY.",
    titleA: "A place for opportunity",
    titleB: "and growth",
    subtitle: "Discover jobs, training, scholarships and people who can help you turn your ambitions into reality.",
    explore: "Explore opportunities", join: "Join Youth Connect",
    search: "Search opportunities, courses or events...",
    categories: "Explore by what you need",
    categoriesSub: "Wherever you are, your next step starts here.",
    latest: "Latest opportunities", viewAll: "View all",
    how: "Get started", howSub: "Three simple steps to move forward.",
    steps: [["Discover opportunities", "Find opportunities that match your skills and goals."], ["Create your profile", "Build your profile and apply for opportunities."], ["Grow together", "Learn new skills, connect and move forward." ]],
    cta: "Your future starts today", ctaSub: "Join young people building a brighter future together.", footer: "Connecting Rwanda's youth to skills, opportunities and community."
  }
};

const categories = [
  { icon: BriefcaseBusiness, rw: "Akazi & Internship", en: "Jobs & Internships", count: "Career" },
  { icon: GraduationCap, rw: "Buruse & Amasomo", en: "Scholarships & Learning", count: "Education" },
  { icon: Rocket, rw: "Ubucuruzi", en: "Entrepreneurship", count: "Business" },
  { icon: Handshake, rw: "Mentorship", en: "Mentorship", count: "Guidance" }
];

const sample = [
  { type: "Internship", title: "Digital Skills Internship", org: "Opportunity Partner", location: "Kigali", deadline: "Open listing", tag: "Internship" },
  { type: "Scholarship", title: "Youth Skills Development", org: "Learning Partner", location: "Rwanda", deadline: "Open listing", tag: "Scholarship" },
  { type: "Training", title: "Entrepreneurship Bootcamp", org: "Community Partner", location: "Huye", deadline: "Open listing", tag: "Training" }
];

function RoleDashboard({ user, lang, onHome }) {
  const [payload, setPayload] = useState(null);
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const token = localStorage.getItem("yc_token");
  const labels = lang === "rw"
    ? { title: "Dashboard yawe", welcome: "Murakaza neza", home: "Ahabanza", loading: "Turimo gutegura amakuru...", applications: "Ubusabe", courses: "Amasomo", mentorship: "Ubusabe bwo kunganirwa", pending: "Busigaye gusuzumwa", mentees: "Abanyeshuri ufasha", opportunities: "Amahirwe washyizeho", totalUsers: "Abanyamuryango", accounts: "Konti zikora", admin: "Ubuyobozi", users: "Abakoresha", requests: "Ubusabe bwo kunganirwa", empty: "Nta makuru araboneka.", role: "Uruhare", save: "Hindura uruhare", accepted: "Emera", declined: "Anga", noRequests: "Nta busabe buhari." }
    : { title: "Your dashboard", welcome: "Welcome back", home: "Home", loading: "Loading your workspace...", applications: "Applications", courses: "Courses", mentorship: "Mentorship requests", pending: "Pending requests", mentees: "Active mentees", opportunities: "Your opportunities", totalUsers: "Members", accounts: "Active accounts", admin: "Administration", users: "Users", requests: "Mentorship requests", empty: "No records yet.", role: "Role", save: "Update role", accepted: "Accept", declined: "Decline", noRequests: "No requests yet." };
  const load = async () => {
    setError("");
    try {
      const response = await fetch("/api/v1/dashboard/me", { headers: { Authorization: "Bearer " + token } });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to load dashboard");
      setPayload(result);
      if (user.role === "admin") {
        const ur = await fetch("/api/v1/dashboard/admin/users", { headers: { Authorization: "Bearer " + token } });
        const ud = await ur.json(); if (!ur.ok) throw new Error(ud.error || "Unable to load users"); setUsers(ud.data || []);
      }
      if (user.role === "mentor") {
        const mr = await fetch("/api/v1/dashboard/mentor/requests", { headers: { Authorization: "Bearer " + token } });
        const md = await mr.json(); if (!mr.ok) throw new Error(md.error || "Unable to load requests"); setRequests(md.data || []);
      }
    } catch (e) { setError(e.message); }
  };
  useEffect(() => { load(); }, []);
  const updateRole = async (id, role) => {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/v1/dashboard/admin/users/" + id + "/role", { method: "PATCH", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify({ role }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || "Could not update role");
      setUsers(items => items.map(item => item.id === id ? { ...item, role: result.user.role } : item));
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const reviewRequest = async (id, status) => {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/v1/dashboard/mentor/requests/" + id, { method: "PATCH", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || "Could not update request");
      setRequests(items => items.map(item => item.id === id ? { ...item, status: result.request.status } : item));
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const statLabels = user.role === "youth" ? [[labels.applications,"applications"],[labels.courses,"courses"],[labels.mentorship,"mentorshipRequests"]] : user.role === "mentor" ? [[labels.pending,"pendingRequests"],[labels.mentees,"activeMentees"]] : user.role === "organization" ? [[labels.opportunities,"opportunities"],[labels.applications,"applications"]] : [[labels.totalUsers,"users"],[labels.accounts,"activeAccounts"],[labels.opportunities,"opportunities"],[labels.courses,"courses"]];
  return <section className="dashboard-page"><div className="dashboard-top"><div><span className="section-kicker">{user.role.toUpperCase()} WORKSPACE</span><h1>{labels.title}</h1><p>{labels.welcome}, {user.full_name || user.fullName}</p></div><button className="dashboard-home" onClick={onHome}>{labels.home}</button></div>
    {error && <p className="auth-error" role="alert">{error}</p>}
    {!payload ? <p className="dashboard-loading">{labels.loading}</p> : <>
      <div className="dashboard-stats">{statLabels.map(([label,key])=><article className="dashboard-stat" key={key}><span>{label}</span><strong>{payload.stats?.[key] ?? 0}</strong></article>)}</div>
      {user.role === "admin" && <section className="dashboard-section"><h2>{labels.admin} · {labels.users}</h2><div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Name</th><th>Email</th><th>{labels.role}</th><th>Status</th></tr></thead><tbody>{users.map(item=><tr key={item.id}><td>{item.full_name}</td><td>{item.email}</td><td><select disabled={busy || item.id === user.id} value={item.role} onChange={e=>updateRole(item.id,e.target.value)}><option value="youth">Youth</option><option value="mentor">Mentor</option><option value="organization">Organization</option><option value="admin">Admin</option></select></td><td>{item.is_active?"Active":"Disabled"}</td></tr>)}</tbody></table></div></section>}
      {user.role === "mentor" && <section className="dashboard-section"><h2>{labels.requests}</h2>{requests.length===0?<p>{labels.noRequests}</p>:requests.map(item=><article className="dashboard-request" key={item.id}><div><b>{item.topic}</b><p>{item.youth_name} · {item.message || ""}</p><small>{item.status}</small></div>{item.status==="pending"&&<div className="dashboard-actions"><button disabled={busy} onClick={()=>reviewRequest(item.id,"accepted")}>{labels.accepted}</button><button disabled={busy} onClick={()=>reviewRequest(item.id,"declined")}>{labels.declined}</button></div>}</article>)}</section>}
      {user.role === "organization" && <section className="dashboard-section"><h2>{labels.opportunities}</h2><p>{labels.empty} Opportunities will appear here after the organization has been authorized to publish them.</p></section>}
      {user.role === "youth" && <section className="dashboard-section"><h2>{lang==="rw"?"Intambwe ikurikira":"Your next steps"}</h2><p>{lang==="rw"?"Ubu ushobora gushakisha amahirwe no kwiyandikisha mu masomo.":"Explore published opportunities and courses. Your applications and enrollments will appear here."}</p></section>}
    </>}
  </section>;
}

export default function App() {
  const [lang, setLang] = useState("rw");
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [authMode, setAuthMode] = useState("");
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [authForm, setAuthForm] = useState({ fullName: "", email: "", password: "", role: "youth" });
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => { try { return JSON.parse(localStorage.getItem("yc_user") || "null"); } catch { return null; } });
  const submitAuth = async (event) => {
    event.preventDefault(); setAuthError(""); setAuthBusy(true);
    try {
      const response = await fetch("/api/v1/auth/" + authMode, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...authForm, preferredLanguage: lang }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not sign in");
      localStorage.setItem("yc_token", result.token); localStorage.setItem("yc_user", JSON.stringify(result.user));
      setCurrentUser(result.user); setDashboardOpen(true); setAuthMode(""); setAuthForm({ fullName: "", email: "", password: "", role: "youth" });
    } catch (error) { setAuthError(error.message); } finally { setAuthBusy(false); }
  };
  const signOut = () => { localStorage.removeItem("yc_token"); localStorage.removeItem("yc_user"); setCurrentUser(null); };
  const t = copy[lang];
  const listings = useMemo(() => sample.filter(x => (x.title + x.type + x.org).toLowerCase().includes(search.toLowerCase())), [search]);
  const scrollTo = id => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); setMenu(false); };

  return <div className="app-shell">
    <header className="site-header">
      <a className="brand" href="#top" aria-label="Youth Connect home"><span className="brand-mark">Y</span><span>Youth<span className="brand-light">Connect</span><small>RWANDA</small></span></a>
      <nav className={menu ? "nav-links open" : "nav-links"}>{t.nav.map((n,i)=><button key={n} onClick={()=>scrollTo(["top","opportunities","courses","community","about"][i])}>{n}</button>)}</nav>
      <div className="header-actions"><button className="language" onClick={()=>setLang(lang==="rw"?"en":"rw")}><Globe2 size={16}/>{lang==="rw"?"EN":"RW"}</button>{currentUser && <button className="nav-join" onClick={()=>setDashboardOpen(true)}>{lang==="rw"?"Dashboard":"Dashboard"}</button>}<button className="nav-join" onClick={()=>currentUser?signOut():setAuthMode("login")}>{currentUser?(lang==="rw"?"Sohoka":"Log out"):(lang==="rw"?"Injira":"Log in")}</button><button className="mobile-menu" onClick={()=>setMenu(!menu)} aria-label="Toggle menu">{menu?<X/>:<Menu/>}</button></div>
    </header>

    {currentUser && dashboardOpen ? <RoleDashboard user={currentUser} lang={lang} onHome={()=>setDashboardOpen(false)} /> : <main id="top">
      <section className="hero">
        <div className="hero-map" aria-hidden="true">AFRICA</div>
        <div className="hero-content">
          <div className="eyebrow"><span/> {t.eyebrow}</div>
          <h1>{t.titleA}<br/><span>{t.titleB}</span></h1>
          <p>{t.subtitle}</p>
          <div className="hero-buttons"><button className="btn-primary" onClick={()=>scrollTo("opportunities")}>{t.explore}<ArrowRight size={18}/></button><button className="btn-outline" onClick={()=>scrollTo("community")}>{t.join}</button></div>
          <div className="hero-proof"><div className="proof-avatars"><i>U</i><i>Y</i><i>R</i></div><span>{lang==="rw"?"Duharanire ejo heza hamwe":"Building a better future together"}</span></div>
        </div>
        <div className="hero-visual">
          <div className="visual-glow"/>
          <img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1100&q=85" alt="Young people coming together as a community"/>
          <div className="visual-caption"><span className="caption-icon"><Users size={19}/></span><span><b>{lang==="rw"?"Ubumwe butanga imbaraga":"Stronger together"}</b><small>{lang==="rw"?"Twubake amahirwe hamwe":"Creating opportunities together"}</small></span></div>
        </div>
        <div className="hero-bottom-accent"/>
      </section>

      <section className="search-wrap"><div className="search-box"><Search size={21}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t.search}/><button onClick={()=>scrollTo("opportunities")}>{lang==="rw"?"Shakisha":"Search"}</button></div></section>

      <section className="section categories-section" id="courses"><div className="section-heading"><div><span className="section-kicker">YOUTH CONNECT</span><h2>{t.categories}</h2><p>{t.categoriesSub}</p></div><button className="text-link" onClick={()=>scrollTo("opportunities")}>{t.viewAll}<ChevronRight size={17}/></button></div><div className="category-grid">{categories.map(({icon:Icon,rw,en},i)=><button className="category-card" key={rw} onClick={()=>scrollTo("opportunities")}><span className="category-icon"><Icon size={23}/></span><b>{lang==="rw"?rw:en}</b><span className="category-arrow"><ArrowRight size={17}/></span></button>)}</div></section>

      <section className="section opportunities-section" id="opportunities"><div className="section-heading"><div><span className="section-kicker">DISCOVER & GROW</span><h2>{t.latest}</h2><p>{lang==="rw"?"Amahirwe agufasha gutera intambwe ikurikira.":"Find your next step forward."}</p></div><button className="text-link" onClick={()=>setSearch("")}>{t.viewAll}<ChevronRight size={17}/></button></div><div className="opportunity-grid">{listings.map((item,i)=><article className="opportunity-card" key={item.title}><div className="card-topline"><span className={"tag tag-"+i}>{item.tag}</span><span className="card-save">✦</span></div><h3>{item.title}</h3><p className="org-name">{item.org}</p><div className="card-meta"><span><MapPin size={15}/>{item.location}</span><span><CalendarDays size={15}/>{item.deadline}</span></div><button className="card-link" onClick={()=>scrollTo("community")}>{lang==="rw"?"Menya byinshi":"Learn more"}<ArrowRight size={16}/></button></article>)}</div><p className="demo-note">{lang==="rw"?"Aya ni amakarita y'icyitegererezo; amahirwe nyayo azajya agaragara amaze kwemezwa n'ubuyobozi.":"These are preview cards. Verified live opportunities will appear when published by administrators."}</p></section>

      <section className="how-section"><div className="section"><div className="section-heading centered"><div><span className="section-kicker">YOUR JOURNEY</span><h2>{t.how}</h2><p>{t.howSub}</p></div></div><div className="steps-grid">{t.steps.map(([title,desc],i)=><article className="step-card" key={title}><span className="step-number">0{i+1}</span><div className="step-icon">{[<Search/>,<BookOpen/>,<HeartHandshake/>][i]}</div><h3>{title}</h3><p>{desc}</p></article>)}</div></div></section>

      <section className="community-section" id="community"><div className="community-inner"><div><span className="section-kicker">TOGETHER WE RISE</span><h2>{t.cta}</h2><p>{t.ctaSub}</p></div><button className="btn-primary" onClick={()=>window.location.href="mailto:hello@youthconnect.rw"}>{t.join}<ArrowRight size={18}/></button></div></section>
    </main>}

    {authMode && <div className="auth-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setAuthMode("");}}><section className="auth-panel" role="dialog" aria-modal="true"><button className="auth-close" onClick={()=>setAuthMode("")}>×</button><span className="section-kicker">YOUTH CONNECT</span><h2>{authMode==="login"?(lang==="rw"?"Ongera winjire":"Welcome back"):(lang==="rw"?"Fungura konti":"Create your account")}</h2><p>{lang==="rw"?"Injira mu muryango w'urubyiruko rw'u Rwanda.":"Join Rwanda's youth opportunity community."}</p><form onSubmit={submitAuth}>{authMode==="register" && <><label>{lang==="rw"?"Amazina yawe":"Full name"}</label><input required minLength="2" value={authForm.fullName} onChange={e=>setAuthForm({...authForm,fullName:e.target.value})}/><p className="auth-hint">{lang==="rw"?"Konti nshya zitangirana n'uruhare rw'urubyiruko.":"New accounts start with the Youth role. Other roles require approval."}</p></>}<label>Email</label><input required type="email" value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})}/><label>{lang==="rw"?"Ijambo ry'ibanga":"Password"}</label><input required type="password" minLength="10" value={authForm.password} onChange={e=>setAuthForm({...authForm,password:e.target.value})} placeholder="At least 10 characters"/>{authError&&<p className="auth-error" role="alert">{authError}</p>}<button className="btn-primary auth-submit" disabled={authBusy}>{authBusy?"Please wait…":authMode==="login"?"Log in":"Create account"}<ArrowRight size={17}/></button></form><p className="auth-switch">{authMode==="login"?"New to Youth Connect?":"Already have an account?"} <button onClick={()=>{setAuthError("");setAuthMode(authMode==="login"?"register":"login");}}>{authMode==="login"?"Sign up":"Log in"}</button></p></section></div>}
    <footer id="about"><div className="footer-brand"><span className="brand-mark">Y</span><b>Youth Connect</b></div><p>{t.footer}</p><span>© {new Date().getFullYear()} Youth Connect Rwanda</span></footer>
  </div>;
}