import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Search, Menu, X, BriefcaseBusiness, GraduationCap, Rocket, Handshake, MapPin, CalendarDays, Globe2, Users, BookOpen, HeartHandshake, ChevronRight, Bookmark, Sparkles } from "lucide-react";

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
  const rw=lang==="rw", token=localStorage.getItem("yc_token");
  const [payload,setPayload]=useState(null),[profile,setProfile]=useState(null),[profileBusy,setProfileBusy]=useState(false),[users,setUsers]=useState([]),[requests,setRequests]=useState([]);
  const [own,setOwn]=useState([]),[pending,setPending]=useState([]),[publicItems,setPublicItems]=useState([]),[recommended,setRecommended]=useState([]),[profileReady,setProfileReady]=useState(false),[applications,setApplications]=useState([]),[orgApplications,setOrgApplications]=useState([]),[notifications,setNotifications]=useState([]),[unreadCount,setUnreadCount]=useState(0);
  const [error,setError]=useState(""),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
  const [form,setForm]=useState({title:"",organizationName:user.full_name||"",description:"",opportunityType:"job",location:"",applicationUrl:"",deadline:"",language:lang});
  const headers={"Authorization":"Bearer "+token,"Content-Type":"application/json"};
  const t=rw?{title:"Dashboard yawe",welcome:"Murakaza neza",home:"Ahabanza",loading:"Turimo gutegura amakuru...",applications:"Ubusabe",courses:"Amasomo",mentorship:"Ubusabe bwo kunganirwa",pending:"Busigaye gusuzumwa",mentees:"Abanyeshuri ufasha",opportunities:"Amahirwe washyizeho",totalUsers:"Abanyamuryango",accounts:"Konti zikora",admin:"Ubuyobozi",users:"Abakoresha",requests:"Ubusabe bwo kunganirwa",empty:"Nta makuru araboneka.",role:"Uruhare",accepted:"Emera",declined:"Anga",noRequests:"Nta busabe buhari.",create:"Shyiraho amahirwe mashya",submit:"Ohereza ngo asuzumwe",review:"Amahirwe ategereje kwemezwa",approve:"Emeza & Tangaza",reject:"Anga",status:"Imiterere",deadline:"Itariki ntarengwa",apply:"Saba aya mahirwe",myApplications:"Amahirwe nasabye",noListings:"Nta mahirwe araboneka.",submitted:"Amahirwe yoherejwe ku buyobozi ngo asuzumwe.",applicants:"Abasabye amahirwe",applicant:"Usabye",message:"Ubutumwa",submittedAt:"Itariki yasabiyeho",reviewing:"Birimo gusuzumwa",appAccepted:"Yemewe",appRejected:"Yanzwe",saveStatus:"Bika status",notifications:"Amakuru mashya",markRead:"Soma",markAllRead:"Soma zose",noNotifications:"Nta makuru mashya arahari."}
  :{title:"Your dashboard",welcome:"Welcome back",home:"Home",loading:"Loading your workspace...",applications:"Applications",courses:"Courses",mentorship:"Mentorship requests",pending:"Pending requests",mentees:"Active mentees",opportunities:"Your opportunities",totalUsers:"Members",accounts:"Active accounts",admin:"Administration",users:"Users",requests:"Mentorship requests",empty:"No records yet.",role:"Role",accepted:"Accept",declined:"Decline",noRequests:"No requests yet.",create:"Create an opportunity",submit:"Submit for review",review:"Opportunities awaiting review",approve:"Approve & publish",reject:"Reject",status:"Status",deadline:"Deadline",apply:"Apply now",myApplications:"My applications",noListings:"No opportunities available.",submitted:"Your opportunity was submitted for administrator review.",applicants:"Applicants",applicant:"Applicant",message:"Cover message",submittedAt:"Applied on",reviewing:"Reviewing",appAccepted:"Accepted",appRejected:"Rejected",saveStatus:"Update status",notifications:"Notifications",markRead:"Mark as read",markAllRead:"Mark all as read",noNotifications:"You have no notifications yet."};
  const call=async(url,options={})=>{const r=await fetch(url,{...options,headers:{...headers,...options.headers}});const d=await r.json();if(!r.ok)throw new Error(d.error||"Request failed");return d;};
  const load=async()=>{
    setError("");
    try{
      const base=await call("/api/v1/dashboard/me",{headers:{"Content-Type":"application/json"}});
      setPayload(base);
      const profileResult=await call("/api/v1/profile/me");
      setProfile({...profileResult.profile,skills:profileResult.profile.skills||[]});
      if(user.role==="admin"){
        const [u,p]=await Promise.all([call("/api/v1/dashboard/admin/users"),call("/api/v1/admin/opportunities/pending")]);setUsers(u.data||[]);setPending(p.data||[]);
      }
      if(user.role==="organization"){const [o,a]=await Promise.all([call("/api/v1/organization/opportunities"),call("/api/v1/organization/applications")]);setOwn(o.data||[]);setOrgApplications(a.data||[]);}
      if(user.role==="mentor"){const m=await call("/api/v1/dashboard/mentor/requests");setRequests(m.data||[]);}
      if(user.role==="youth"){const [o,a,n,m]=await Promise.all([fetch("/api/v1/opportunities").then(r=>r.json()),call("/api/v1/applications/me"),call("/api/v1/notifications/me"),call("/api/v1/recommendations/me")]);setPublicItems(o.data||[]);setApplications(a.data||[]);setNotifications(n.data||[]);setUnreadCount(n.unreadCount||0);setRecommended(m.data||[]);setProfileReady(Boolean(m.profile_ready));}
    }catch(e){setError(e.message);}
  };
  useEffect(()=>{load();},[]);
  const saveProfile=async(e)=>{e.preventDefault();setProfileBusy(true);setError("");setNotice("");try{const body={...profile,fullName:profile.full_name,preferredLanguage:profile.preferred_language,locationProvince:profile.location_province||"",locationDistrict:profile.location_district||"",locationSector:profile.location_sector||"",profilePhotoUrl:profile.profile_photo_url||"",skills:Array.isArray(profile.skills)?profile.skills:String(profile.skills||"").split(",").map(x=>x.trim()).filter(Boolean)};delete body.full_name;delete body.preferred_language;delete body.location_province;delete body.location_district;delete body.location_sector;delete body.profile_photo_url;const d=await call("/api/v1/profile/me",{method:"PATCH",body:JSON.stringify(body)});setProfile({...d.profile,skills:d.profile.skills||[]});setNotice(rw?"Umwirondoro wawe wabitswe.":"Your profile has been saved.");}catch(e){setError(e.message);}finally{setProfileBusy(false);}};
  const updateRole=async(id,role)=>{setBusy(true);setError("");try{const d=await call("/api/v1/dashboard/admin/users/"+id+"/role",{method:"PATCH",body:JSON.stringify({role})});setUsers(v=>v.map(x=>x.id===id?{...x,role:d.user.role}:x));}catch(e){setError(e.message);}finally{setBusy(false);}};
  const reviewRequest=async(id,status)=>{setBusy(true);try{await call("/api/v1/dashboard/mentor/requests/"+id,{method:"PATCH",body:JSON.stringify({status})});await load();}catch(e){setError(e.message);}finally{setBusy(false);}};
  const submitOpportunity=async(e)=>{e.preventDefault();setBusy(true);setError("");setNotice("");try{await call("/api/v1/organization/opportunities",{method:"POST",body:JSON.stringify(form)});setNotice(t.submitted);setForm(v=>({...v,title:"",description:"",applicationUrl:"",deadline:""}));await load();}catch(e){setError(e.message);}finally{setBusy(false);}};
  const decide=async(id,decision)=>{setBusy(true);setError("");try{await call("/api/v1/admin/opportunities/"+id+"/review",{method:"PATCH",body:JSON.stringify({decision})});await load();}catch(e){setError(e.message);}finally{setBusy(false);}};
  const apply=async(id)=>{setBusy(true);setError("");setNotice("");try{await call("/api/v1/applications",{method:"POST",body:JSON.stringify({opportunityId:id})});setNotice(rw?"Ubusabe bwawe bwoherejwe.":"Your application has been submitted.");await load();}catch(e){setError(e.message);}finally{setBusy(false);}};
  const updateApplicationStatus=async(id,status)=>{setBusy(true);setError("");setNotice("");try{const d=await call("/api/v1/organization/applications/"+id+"/status",{method:"PATCH",body:JSON.stringify({status})});setOrgApplications(items=>items.map(item=>item.id===id?{...item,status:d.application.status}:item));setNotice(rw?"Status y'ubusabe yahinduwe.":"Application status updated.");}catch(e){setError(e.message);}finally{setBusy(false);}};
  const markNotificationRead=async(id)=>{try{await call("/api/v1/notifications/"+id+"/read",{method:"PATCH"});setNotifications(items=>items.map(item=>item.id===id?{...item,is_read:true}:item));setUnreadCount(count=>Math.max(0,count-1));}catch(e){setError(e.message);}};
  const markAllNotificationsRead=async()=>{try{await call("/api/v1/notifications/read-all",{method:"PATCH"});setNotifications(items=>items.map(item=>({...item,is_read:true})));setUnreadCount(0);}catch(e){setError(e.message);}};
  const statLabels=user.role==="youth"?[[t.applications,"applications"],[t.courses,"courses"],[t.mentorship,"mentorshipRequests"]]:user.role==="mentor"?[[t.pending,"pendingRequests"],[t.mentees,"activeMentees"]]:user.role==="organization"?[[t.opportunities,"opportunities"],[t.applications,"applications"]]:[[t.totalUsers,"users"],[t.accounts,"activeAccounts"],[t.opportunities,"opportunities"],[t.courses,"courses"]];
  const field=(label,key,props={})=><label className="opportunity-field">{label}<input required={props.required!==false} type={props.type||"text"} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} placeholder={props.placeholder||""}/></label>;
  return <section className="dashboard-page"><div className="dashboard-top"><div><span className="section-kicker">{user.role.toUpperCase()} WORKSPACE</span><h1>{t.title}</h1><p>{t.welcome}, {user.full_name||user.fullName}</p></div><button className="dashboard-home" onClick={onHome}>{t.home}</button></div>
    {error&&<p className="auth-error" role="alert">{error}</p>}{notice&&<p className="dashboard-notice" role="status">{notice}</p>}
    {!payload?<p className="dashboard-loading">{t.loading}</p>:<>
      <div className="dashboard-stats">{statLabels.map(([label,key])=><article className="dashboard-stat" key={key}><span>{label}</span><strong>{payload.stats?.[key]??0}</strong></article>)}</div>
      <section className="dashboard-section"><div className="profile-heading"><div><h2>{rw?"Umwirondoro wanjye":"My profile"}</h2><p>{rw?"Uzuza amakuru yawe kugira ngo amahirwe akubereho kurushaho.":"Complete your details to help opportunities find you."}</p></div><span className="profile-completion">{profile?Math.round([profile.full_name,profile.phone,profile.location_district,profile.bio,profile.education,(profile.skills||[]).length>0].filter(Boolean).length/6*100):0}% {rw?"byuzuye":"complete"}</span></div>{profile&&<form className="profile-form" onSubmit={saveProfile}><label className="opportunity-field">{rw?"Amazina":"Full name"}<input required minLength="2" maxLength="160" value={profile.full_name||""} onChange={e=>setProfile({...profile,full_name:e.target.value})}/></label><label className="opportunity-field">Email<input value={profile.email||""} disabled /></label><label className="opportunity-field">{rw?"Telefoni":"Phone"}<input value={profile.phone||""} onChange={e=>setProfile({...profile,phone:e.target.value})}/></label><label className="opportunity-field">{rw?"Intara":"Province"}<input value={profile.location_province||""} onChange={e=>setProfile({...profile,location_province:e.target.value})}/></label><label className="opportunity-field">{rw?"Akarere":"District"}<input value={profile.location_district||""} onChange={e=>setProfile({...profile,location_district:e.target.value})}/></label><label className="opportunity-field">{rw?"Umurenge":"Sector"}<input value={profile.location_sector||""} onChange={e=>setProfile({...profile,location_sector:e.target.value})}/></label><label className="opportunity-field">{rw?"Amashuri wize":"Education"}<input maxLength="500" value={profile.education||""} onChange={e=>setProfile({...profile,education:e.target.value})}/></label><label className="opportunity-field">{rw?"Ubumenyi ufite (tandukanya na koma)":"Skills (comma separated)"}<input value={(profile.skills||[]).join(", ")} onChange={e=>setProfile({...profile,skills:e.target.value.split(",").map(x=>x.trim()).filter(Boolean)})} placeholder="Communication, Excel, React"/></label><label className="opportunity-field full-field">{rw?"Ibisobanuro kuri wowe":"About you"}<textarea maxLength="1200" rows="3" value={profile.bio||""} onChange={e=>setProfile({...profile,bio:e.target.value})}/></label><label className="opportunity-field full-field">{rw?"Link y'ifoto ya profile (URL)":"Profile photo URL"}<input type="url" placeholder="https://..." value={profile.profile_photo_url||""} onChange={e=>setProfile({...profile,profile_photo_url:e.target.value})}/><small>{rw?"Koresha link y'ifoto iri kuri HTTPS.":"Use an HTTPS image URL. Direct image upload will be added with storage integration."}</small></label><button className="btn-primary" disabled={profileBusy}>{profileBusy?(rw?"Tegereza...":"Saving..."):(rw?"Bika umwirondoro":"Save profile")}<ArrowRight size={17}/></button></form>}</section>
      {user.role==="admin"&&<>
        <section className="dashboard-section"><h2>{t.review} ({pending.length})</h2>{pending.length===0?<p>{t.empty}</p>:pending.map(item=><article className="review-card" key={item.id}><div className="review-card-head"><div><span className="tag">{item.opportunity_type}</span><h3>{item.title}</h3><p>{item.organization_name} · {item.location||"—"}</p></div><small>{new Date(item.created_at).toLocaleDateString()}</small></div><p>{item.description}</p><p className="review-meta">{rw?"Yoherejwe na":"Submitted by"}: {item.submitted_by||item.submitter_email||"Organization"} · {t.deadline}: {item.deadline||"—"}</p><div className="dashboard-actions"><button disabled={busy} onClick={()=>decide(item.id,"published")}>{t.approve}</button><button disabled={busy} onClick={()=>decide(item.id,"rejected")}>{t.reject}</button></div></article>)}</section>
        <section className="dashboard-section"><h2>{t.admin} · {t.users}</h2><div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Name</th><th>Email</th><th>{t.role}</th><th>Status</th></tr></thead><tbody>{users.map(item=><tr key={item.id}><td>{item.full_name}</td><td>{item.email}</td><td><select disabled={busy||item.id===user.id} value={item.role} onChange={e=>updateRole(item.id,e.target.value)}><option value="youth">Youth</option><option value="mentor">Mentor</option><option value="organization">Organization</option><option value="admin">Admin</option></select></td><td>{item.is_active?"Active":"Disabled"}</td></tr>)}</tbody></table></div></section>
      </>}
      {user.role==="organization"&&<>
        <section className="dashboard-section"><h2>{t.create}</h2><form className="opportunity-form" onSubmit={submitOpportunity}>
          {field(rw?"Izina ry'amahirwe":"Opportunity title","title",{placeholder:rw?"Urugero: Internship muri IT":"e.g. Software Engineering Internship"})}
          {field(rw?"Izina ry'ikigo":"Organization name","organizationName")}
          <label className="opportunity-field">{rw?"Ubwoko bw'amahirwe":"Opportunity type"}<select value={form.opportunityType} onChange={e=>setForm({...form,opportunityType:e.target.value})}><option value="job">Job</option><option value="internship">Internship</option><option value="scholarship">Scholarship</option><option value="grant">Grant</option><option value="training">Training</option><option value="volunteer">Volunteer</option><option value="other">Other</option></select></label>
          {field(rw?"Aho riherereye":"Location","location",{required:false})}
          {field(rw?"Link yo gusabiraho":"Application URL","applicationUrl",{required:false,type:"url",placeholder:"https://..."})}
          {field(t.deadline,"deadline",{required:false,type:"date"})}
          <label className="opportunity-field">{rw?"Ururimi":"Language"}<select value={form.language} onChange={e=>setForm({...form,language:e.target.value})}><option value="rw">Kinyarwanda</option><option value="en">English</option></select></label>
          <label className="opportunity-field full-field">{rw?"Ibisobanuro birambuye":"Full description"}<textarea required minLength={30} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={5}/></label>
          <button className="btn-primary" disabled={busy}>{busy?"Please wait…":t.submit}<ArrowRight size={17}/></button>
        </form></section>
        <section className="dashboard-section"><h2>{t.opportunities}</h2>{own.length===0?<p>{t.empty}</p>:<div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Title</th><th>{t.status}</th><th>{t.deadline}</th><th>Applications</th></tr></thead><tbody>{own.map(o=><tr key={o.id}><td>{o.title}</td><td><span className={"status-pill status-"+o.status}>{o.status.replace("_"," ")}</span></td><td>{o.deadline||"—"}</td><td>{o.applications}</td></tr>)}</tbody></table></div>}</section>
        <section className="dashboard-section"><h2>{t.applicants} ({orgApplications.length})</h2>{orgApplications.length===0?<p>{t.empty}</p>:orgApplications.map(a=><article className="applicant-card" key={a.id}><div className="applicant-main"><div><span className="tag">{a.opportunity_title}</span><h3>{a.applicant_name}</h3><p><a href={"mailto:"+a.applicant_email}>{a.applicant_email}</a>{a.applicant_phone?" · "+a.applicant_phone:""}</p><small>{a.location_district||""}{a.location_sector?" · "+a.location_sector:""} · {t.submittedAt}: {new Date(a.created_at).toLocaleDateString()}</small></div><span className={"status-pill status-"+a.status}>{a.status}</span></div>{a.cover_message&&<p className="applicant-message">{t.message}: {a.cover_message}</p>}<div className="applicant-controls"><label>{t.status}<select disabled={busy||["accepted","rejected"].includes(a.status)} value={a.status} onChange={e=>updateApplicationStatus(a.id,e.target.value)}><option value="submitted" disabled>Submitted</option><option value="reviewing">{t.reviewing}</option><option value="accepted">{t.appAccepted}</option><option value="rejected">{t.appRejected}</option></select></label>{["accepted","rejected"].includes(a.status)&&<small>{rw?"Ubu busabe bwarafunzwe.":"This application is finalized."}</small>}</div></article>)}</section>
      </>}
      {user.role==="mentor"&&<section className="dashboard-section"><h2>{t.requests}</h2>{requests.length===0?<p>{t.noRequests}</p>:requests.map(item=><article className="dashboard-request" key={item.id}><div><b>{item.topic}</b><p>{item.youth_name} · {item.message||""}</p><small>{item.status}</small></div>{item.status==="pending"&&<div className="dashboard-actions"><button disabled={busy} onClick={()=>reviewRequest(item.id,"accepted")}>{t.accepted}</button><button disabled={busy} onClick={()=>reviewRequest(item.id,"declined")}>{t.declined}</button></div>}</article>)}</section>}
      {user.role==="youth"&&<>
        <section className="dashboard-section"><div className="notification-heading"><h2>{t.notifications} {unreadCount>0&&<span className="notification-count">{unreadCount}</span>}</h2>{unreadCount>0&&<button className="notification-read-all" onClick={markAllNotificationsRead}>{t.markAllRead}</button>}</div>{notifications.length===0?<p>{t.noNotifications}</p>:notifications.map(n=><article className={n.is_read?"notification-item is-read":"notification-item"} key={n.id}><div><b>{n.title}</b><p>{n.message}</p><small>{new Date(n.created_at).toLocaleString()}</small></div>{!n.is_read&&<button onClick={()=>markNotificationRead(n.id)}>{t.markRead}</button>}</article>)}</section>
        <section className="dashboard-section"><div className="recommendation-heading"><div><span className="section-kicker">{rw?"BISHINGIYE KU MWIRONDORO WAWE":"PERSONALIZED FOR YOU"}</span><h2>{rw?"Amahirwe akubereye":"Recommended opportunities"}</h2><p>{rw?"Dushingiye ku bumenyi, amashuri, aho utuye n'ururimi.":"Ranked using your skills, education, location and language."}</p></div><span className="recommendation-spark" aria-hidden="true"><Sparkles size={21}/></span></div>{!profileReady&&<p className="recommendation-hint">{rw?"Uzuza skills, amashuri n'aho utuye muri profile kugira ngo ubone amahirwe ahuye nawe kurushaho.":"Complete your skills, education and location in your profile for better matches."}</p>}{recommended.length===0?<p>{rw?"Nta mahirwe mashya ahuye n'umwirondoro wawe ubu.":"No new matching opportunities right now."}</p>:<div className="recommendation-list">{recommended.slice(0,6).map(o=><article className="recommendation-card" key={o.id}><div className="recommendation-card-top"><span className="tag">{o.opportunity_type}</span><strong>{o.match_score}% {rw?"bihuye":"match"}</strong></div><h3>{o.title}</h3><p>{o.organization_name} · {o.location||"—"}</p><div className="match-meter"><span style={{width:o.match_score+"%"}}/></div><small>{o.match_reasons?.map(reason=>({skills:rw?"Ubumenyi":"Skills",education:rw?"Amashuri":"Education",location:rw?"Aho utuye":"Location",language:rw?"Ururimi":"Language"}[reason])).join(" · ")|| (rw?"Bihuye n'amakuru ya profile":"Based on your profile")}</small><div className="dashboard-actions"><button disabled={busy} onClick={()=>apply(o.id)}>{t.apply}</button></div></article>)}</div>}</section><section className="dashboard-section"><h2>{rw?"Amahirwe mashya":"Available opportunities"}</h2>{publicItems.length===0?<p>{t.noListings}</p>:publicItems.map(o=><article className="review-card" key={o.id}><span className="tag">{o.opportunity_type}</span><h3>{o.title}</h3><p>{o.organization_name} · {o.location||"—"}</p><p>{o.description}</p><small>{t.deadline}: {o.deadline||"—"}</small><div className="dashboard-actions"><button disabled={busy||applications.some(a=>a.opportunity_id===o.id)} onClick={()=>apply(o.id)}>{applications.some(a=>a.opportunity_id===o.id)?(rw?"Wasabye":"Applied"):t.apply}</button>{o.application_url&&<a href={o.application_url} target="_blank" rel="noreferrer">{rw?"Fungura urubuga":"Open application site"}</a>}</div></article>)}</section>
        <section className="dashboard-section"><h2>{t.myApplications}</h2>{applications.length===0?<p>{t.empty}</p>:applications.map(a=><article className="dashboard-request" key={a.id}><div><b>{a.title}</b><p>{a.organization_name} · {a.opportunity_type}</p></div><span className="status-pill">{a.status}</span></article>)}</section>
      </>}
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
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);
  const submitAuth = async (event) => {
    event.preventDefault(); setAuthError(""); setAuthBusy(true);
    try {
      const response = await fetch("/api/v1/auth/" + authMode, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...authForm, preferredLanguage: lang }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not sign in");
      localStorage.setItem("yc_token", result.token); localStorage.setItem("yc_user", JSON.stringify(result.user));
      setCurrentUser(result.user); setAuthForm({ fullName: "", email: "", password: "", role: "youth" }); navigate("/dashboard");
    } catch (error) { setAuthError(error.message); } finally { setAuthBusy(false); }
  };
  const signOut = () => { localStorage.removeItem("yc_token"); localStorage.removeItem("yc_user"); setCurrentUser(null); navigate("/"); };
  const t = copy[lang];
  const listings = useMemo(() => sample.filter(x => (x.title + x.type + x.org).toLowerCase().includes(search.toLowerCase())), [search]);
  const routeSections = { "/opportunities": "opportunities", "/courses": "courses", "/community": "community", "/about": "about" };
  const applyRoute = path => {
    setCurrentPath(path);
    if (path === "/login" || path === "/register") { setDashboardOpen(false); setAuthMode(path.slice(1)); setMenu(false); return; }
    if (path === "/dashboard") { setAuthMode(""); setMenu(false); if (localStorage.getItem("yc_token") && localStorage.getItem("yc_user")) setDashboardOpen(true); else setAuthMode("login"); return; }
    setAuthMode(""); setDashboardOpen(false); setMenu(false);
    const sectionId = routeSections[path];
    if (sectionId) window.requestAnimationFrame(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    else if (path === "/") window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const navigate = path => { if (window.location.pathname !== path) window.history.pushState({}, "", path); applyRoute(path); };
  useEffect(() => {
    const handlePopState = () => applyRoute(window.location.pathname);
    window.addEventListener("popstate", handlePopState);
    if (window.location.pathname !== "/") applyRoute(window.location.pathname);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  return <div className="app-shell">
    <header className="site-header">
      <a className="brand" href="/" onClick={e=>{e.preventDefault();navigate("/");}} aria-label="Youth Connect home"><span className="brand-mark">Y</span><span>Youth<span className="brand-light">Connect</span><small>RWANDA</small></span></a>
      <nav className={menu ? "nav-links open" : "nav-links"}>{t.nav.map((n,i)=>{const path=["/","/opportunities","/courses","/community","/about"][i];return <a key={n} href={path} aria-current={currentPath===path?"page":undefined} onClick={e=>{e.preventDefault();navigate(path);}}>{n}</a>;})}</nav>
      <div className="header-actions"><button className="language" onClick={()=>setLang(lang==="rw"?"en":"rw")}><Globe2 size={16}/>{lang==="rw"?"EN":"RW"}</button>{currentUser && <button className="nav-join" onClick={()=>navigate("/dashboard")}>Dashboard</button>}<button className="nav-join" onClick={()=>currentUser?signOut():navigate("/login")}>{currentUser?(lang==="rw"?"Sohoka":"Log out"):(lang==="rw"?"Injira":"Log in")}</button><button className="mobile-menu" onClick={()=>setMenu(!menu)} aria-label="Toggle menu">{menu?<X/>:<Menu/>}</button></div>
    </header>

    {currentUser && currentPath === "/dashboard" && dashboardOpen ? <RoleDashboard user={currentUser} lang={lang} onHome={()=>navigate("/")} /> : ["/","/opportunities","/courses","/community","/about","/login","/register","/dashboard"].includes(currentPath) ? <main id="top">
      <section className="hero">
        <div className="hero-map" aria-hidden="true">AFRICA</div>
        <div className="hero-content">
          <div className="eyebrow"><span/> {t.eyebrow}</div>
          <h1>{t.titleA}<br/><span>{t.titleB}</span></h1>
          <p>{t.subtitle}</p>
          <div className="hero-buttons"><button className="btn-primary" onClick={()=>navigate("/opportunities")}>{t.explore}<ArrowRight size={18}/></button><button className="btn-outline" onClick={()=>navigate("/community")}>{t.join}</button></div>
          <div className="hero-proof"><div className="proof-avatars"><i>U</i><i>Y</i><i>R</i></div><span>{lang==="rw"?"Duharanire ejo heza hamwe":"Building a better future together"}</span></div>
        </div>
        <div className="hero-visual">
          <div className="visual-glow"/>
          {/* Real Unsplash editorial photograph; this is a photograph, not AI-generated artwork. */}<img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1100&q=85" alt="Young people coming together as a community" loading="eager" decoding="async"/>
          <div className="visual-caption"><span className="caption-icon"><Users size={19}/></span><span><b>{lang==="rw"?"Ubumwe butanga imbaraga":"Stronger together"}</b><small>{lang==="rw"?"Twubake amahirwe hamwe":"Creating opportunities together"}</small></span></div>
        </div>
        <div className="hero-bottom-accent"/>
      </section>

      <section className="search-wrap"><div className="search-box"><Search size={21}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t.search}/><button onClick={()=>navigate("/opportunities")}>{lang==="rw"?"Shakisha":"Search"}</button></div></section>

      <section className="section categories-section" id="courses"><div className="section-heading"><div><span className="section-kicker">YOUTH CONNECT</span><h2>{t.categories}</h2><p>{t.categoriesSub}</p></div><button className="text-link" onClick={()=>navigate("/opportunities")}>{t.viewAll}<ChevronRight size={17}/></button></div><div className="category-grid">{categories.map(({icon:Icon,rw,en},i)=><button className="category-card" key={rw} onClick={()=>navigate("/opportunities")}><span className="category-icon"><Icon size={23}/></span><b>{lang==="rw"?rw:en}</b><span className="category-arrow"><ArrowRight size={17}/></span></button>)}</div></section>

      <section className="section opportunities-section" id="opportunities"><div className="section-heading"><div><span className="section-kicker">DISCOVER & GROW</span><h2>{t.latest}</h2><p>{lang==="rw"?"Amahirwe agufasha gutera intambwe ikurikira.":"Find your next step forward."}</p></div><button className="text-link" onClick={()=>{setSearch("");navigate("/opportunities");}}>{t.viewAll}<ChevronRight size={17}/></button></div><div className="opportunity-grid">{listings.map((item,i)=><article className="opportunity-card" key={item.title}><div className="card-topline"><span className={"tag tag-"+i}>{item.tag}</span><span className="card-save" aria-label="Save opportunity"><Bookmark size={17}/></span></div><h3>{item.title}</h3><p className="org-name">{item.org}</p><div className="card-meta"><span><MapPin size={15}/>{item.location}</span><span><CalendarDays size={15}/>{item.deadline}</span></div><button className="card-link" onClick={()=>navigate("/opportunities")}>{lang==="rw"?"Menya byinshi":"Learn more"}<ArrowRight size={16}/></button></article>)}</div><p className="demo-note">{lang==="rw"?"Aya ni amakarita y'icyitegererezo; amahirwe nyayo azajya agaragara amaze kwemezwa n'ubuyobozi.":"These are preview cards. Verified live opportunities will appear when published by administrators."}</p></section>

      <section className="how-section"><div className="section"><div className="section-heading centered"><div><span className="section-kicker">YOUR JOURNEY</span><h2>{t.how}</h2><p>{t.howSub}</p></div></div><div className="steps-grid">{t.steps.map(([title,desc],i)=><article className="step-card" key={title}><span className="step-number">0{i+1}</span><div className="step-icon">{[<Search/>,<BookOpen/>,<HeartHandshake/>][i]}</div><h3>{title}</h3><p>{desc}</p></article>)}</div></div></section>

      <section className="community-section" id="community"><div className="community-inner"><div><span className="section-kicker">TOGETHER WE RISE</span><h2>{t.cta}</h2><p>{t.ctaSub}</p></div><button className="btn-primary" onClick={()=>navigate("/register")}>{t.join}<ArrowRight size={18}/></button></div></section>
    </main> : <main className="not-found"><span className="section-kicker">404 · NOT FOUND</span><h1>{lang==="rw"?"Iyi paji ntibonetse":"This page could not be found"}</h1><p>{lang==="rw"?"Reba niba link wanditse ari yo.":"Check the address or return to the home page."}</p><button className="btn-primary" onClick={()=>navigate("/")}>{lang==="rw"?"Subira ahabanza":"Back to home"}<ArrowRight size={18}/></button></main>}

    {authMode && <div className="auth-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)navigate("/");}}><section className="auth-panel" role="dialog" aria-modal="true"><button className="auth-close" onClick={()=>navigate("/")}>×</button><span className="section-kicker">YOUTH CONNECT</span><h2>{authMode==="login"?(lang==="rw"?"Ongera winjire":"Welcome back"):(lang==="rw"?"Fungura konti":"Create your account")}</h2><p>{lang==="rw"?"Injira mu muryango w'urubyiruko rw'u Rwanda.":"Join Rwanda's youth opportunity community."}</p><form onSubmit={submitAuth}>{authMode==="register" && <><label>{lang==="rw"?"Amazina yawe":"Full name"}</label><input required minLength="2" value={authForm.fullName} onChange={e=>setAuthForm({...authForm,fullName:e.target.value})}/><p className="auth-hint">{lang==="rw"?"Konti nshya zitangirana n'uruhare rw'urubyiruko.":"New accounts start with the Youth role. Other roles require approval."}</p></>}<label>Email</label><input required type="email" value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})}/><label>{lang==="rw"?"Ijambo ry'ibanga":"Password"}</label><input required type="password" minLength="10" value={authForm.password} onChange={e=>setAuthForm({...authForm,password:e.target.value})} placeholder="At least 10 characters"/>{authError&&<p className="auth-error" role="alert">{authError}</p>}<button className="btn-primary auth-submit" disabled={authBusy}>{authBusy?"Please wait…":authMode==="login"?"Log in":"Create account"}<ArrowRight size={17}/></button></form><p className="auth-switch">{authMode==="login"?"New to Youth Connect?":"Already have an account?"} <button onClick={()=>{setAuthError("");navigate(authMode==="login"?"/register":"/login");}}>{authMode==="login"?"Sign up":"Log in"}</button></p></section></div>}
    <footer id="about"><div className="footer-brand"><span className="brand-mark">Y</span><b>Youth Connect</b></div><p>{t.footer}</p><span>© {new Date().getFullYear()} Youth Connect Rwanda</span></footer>
  </div>;
}