import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft, ArrowRight, Award, Bell, BookOpen, CalendarDays, Check,
  ChevronRight, CircleCheck, Clock3, Code2, CreditCard, GraduationCap,
  LayoutDashboard, LockKeyhole, Menu, Monitor, Search, Settings, ShieldCheck,
  Users, Video, X,
} from "lucide-react";
import "./styles.css";
import { supabase, supabaseConfigured } from "./supabase";

type Programme = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  weeks: number;
  level: string;
  tone: string;
  icon: React.ComponentType<{ size?: number }>;
};

const programmes: Programme[] = [
  { slug: "computer-basics", shortTitle: "Computer Basics", title: "Computer Basics", description: "Build confident, practical digital skills for study, work and everyday productivity.", weeks: 4, level: "Beginner", tone: "teal", icon: Monitor },
  { slug: "web-development", shortTitle: "Web Development", title: "Web Development", description: "Design and build accessible, responsive websites with modern development tools.", weeks: 10, level: "Beginner", tone: "blue", icon: Code2 },
  { slug: "cybersecurity-fundamentals", shortTitle: "Cybersecurity", title: "Cybersecurity Fundamentals", description: "Understand digital threats and develop the foundations of secure systems.", weeks: 8, level: "Beginner", tone: "purple", icon: ShieldCheck },
];

function go(path: string) {
  history.pushState({}, "", path);
  dispatchEvent(new PopStateEvent("popstate"));
  scrollTo({ top: 0 });
}

function Link({ to, children, className = "" }: { to: string; children: React.ReactNode; className?: string }) {
  return <a href={to} className={className} onClick={(event) => { event.preventDefault(); go(to); }}>{children}</a>;
}

function usePath() {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const update = () => setPath(location.pathname);
    addEventListener("popstate", update);
    return () => removeEventListener("popstate", update);
  }, []);
  return path;
}

function Brand({ inverse = false }: { inverse?: boolean }) {
  return <Link to="/" className={`brand ${inverse ? "brand-inverse" : ""}`}><span className="brand-mark"><GraduationCap /></span><span><strong>Bargazal</strong><small>TECH ACADEMY</small></span></Link>;
}

function Header({ transparent = false }: { transparent?: boolean }) {
  const [open, setOpen] = useState(false);
  return <header className={`site-header ${transparent ? "transparent" : ""}`}>
    <div className="header-inner">
      <Brand inverse={transparent} />
      <button className="menu-button" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <nav className={open ? "main-nav open" : "main-nav"}>
        <Link to="/">Home</Link><Link to="/courses">Courses</Link><Link to="/about">About</Link><Link to="/resources">Resources</Link><Link to="/contact">Contact</Link>
        <Link to="/login" className="login-link">Student Login</Link><Link to="/apply" className="header-cta">Apply now <ArrowRight size={15} /></Link>
      </nav>
    </div>
  </header>;
}

function Footer() {
  return <footer className="site-footer"><div className="footer-inner">
    <div className="footer-brand"><Brand inverse /><p>Practical technology education for ambitious learners.</p></div>
    <div><b>Academy</b><Link to="/courses">Courses</Link><Link to="/apply">Admissions</Link><Link to="/about">About us</Link></div>
    <div><b>Resources</b><Link to="/resources">Articles</Link><Link to="/contact">Support</Link><Link to="/login">Student portal</Link></div>
    <div className="newsletter"><b>Stay in the loop</b><p>Get course updates and academy news.</p><div><input aria-label="Email address" placeholder="Email address" /><button aria-label="Subscribe"><ArrowRight /></button></div></div>
  </div><div className="footer-bottom"><span>© {new Date().getFullYear()} Bargazal and Sons Tech Solutions</span><span>Privacy · Terms</span></div></footer>;
}

function Shell({ children, transparentHeader = false }: { children: React.ReactNode; transparentHeader?: boolean }) {
  return <><Header transparent={transparentHeader} /><main>{children}</main><Footer /></>;
}

function CourseVisual({ course, large = false }: { course: Programme; large?: boolean }) {
  const Icon = course.icon;
  return <div className={`course-visual ${course.tone} ${large ? "large" : ""}`}><div className="visual-grid" /><Icon size={large ? 64 : 38} /></div>;
}

function Home() {
  return <Shell transparentHeader>
    <section className="hero"><div className="hero-art"><div className="hero-code"><span /><span /><span /><i /><i /><i /></div></div><div className="hero-overlay" />
      <div className="hero-inner"><div className="hero-copy"><div className="hero-kicker"><span /> Learn • Build • Grow</div><h1>Build in-demand skills.<br /><em>Shape your future.</em></h1><p>Practical, mentor-led technology training built around real projects and the skills modern teams need.</p><div className="hero-actions"><Link to="/apply" className="button primary">Start learning <ArrowRight /></Link><Link to="/courses" className="button secondary">Explore courses</Link></div></div></div>
    </section>
    <section className="trust-bar" aria-label="Academy highlights">{[["1,000+", "Learners target"], ["4.9/5", "Learner experience"], ["100%", "Hands-on learning"], ["Career", "Ready pathways"]].map(([value,label]) => <div key={value}><strong>{value}</strong><span>{label}</span></div>)}</section>
    <section className="section programmes-section"><div className="container"><div className="section-heading"><span>FIRST INTAKE</span><h2>Choose your learning path</h2><p>Focused programmes designed to take you from fundamentals to confident, applied skills.</p></div><div className="programme-grid">{programmes.map((programme) => <article className="programme-card" key={programme.slug}><CourseVisual course={programme} /><div className="programme-content"><h3>{programme.title}</h3><p>{programme.description}</p><div className="programme-meta"><span><Clock3 /> {programme.weeks} weeks</span><span>{programme.level}</span></div><Link to={`/courses/${programme.slug}`}>View programme <ChevronRight /></Link></div></article>)}</div></div></section>
    <section className="why-section"><div className="container why-grid"><div><span className="eyebrow">WHY CHOOSE US</span><h2>Education that creates real capability.</h2><p>Learn in a supportive environment where concepts, projects and professional habits come together.</p><Link to="/apply" className="button light">Join the first intake <ArrowRight /></Link></div><div className="benefit-grid">{["Practical, project-led learning","Expert and accessible instructors","Flexible online and on-site options","Recognized programme certification","Career and portfolio guidance"].map((benefit)=><span key={benefit}><CircleCheck />{benefit}</span>)}</div></div></section>
  </Shell>;
}

function Courses() {
  return <Shell><section className="page-hero"><div className="container"><span>ACADEMY PROGRAMMES</span><h1>Courses built for momentum</h1><p>Explore focused, practical pathways for learners at the beginning of their technology journey.</p></div></section><section className="section"><div className="container programme-grid">{programmes.map((programme)=><article className="programme-card" key={programme.slug}><CourseVisual course={programme} /><div className="programme-content"><h3>{programme.title}</h3><p>{programme.description}</p><div className="programme-meta"><span><Clock3 /> {programme.weeks} weeks</span><span>{programme.level}</span></div><Link to={`/courses/${programme.slug}`}>View programme <ChevronRight /></Link></div></article>)}</div></section></Shell>;
}

function CoursePage({slug}:{slug:string}) {
  const course=programmes.find(p=>p.slug===slug) ?? programmes[1];
  return <Shell><section className={`course-hero ${course.tone}`}><div className="container"><span>ACADEMY COURSE</span><h1>{course.title}</h1><p>{course.description}</p><div className="course-facts"><span><Clock3 /> {course.weeks} weeks</span><span><Award /> Certificate included</span></div><Link to="/apply" className="button primary">Enroll now <ArrowRight /></Link></div></section><section className="section course-detail"><div className="container"><div><span className="eyebrow">COURSE OUTCOME</span><h2>What you'll learn</h2>{["Core concepts and practical foundations","Modern tools and professional workflows","Hands-on projects and guided practice","Portfolio-ready applied work"].map(item=> <p className="check-row" key={item}><CircleCheck />{item}</p>)}</div><aside><b>Course highlights</b><p><CalendarDays /> {course.weeks} week programme</p><p><Clock3 /> 60 contact hours</p><p><Award /> Certificate included</p></aside></div></section></Shell>;
}

function Apply() {
  const [submitted,setSubmitted]=useState(false);
  const [error,setError]=useState("");
  const [paymentError,setPaymentError]=useState("");
  const [paymentLoading,setPaymentLoading]=useState(false);
  const [applicationEmail,setApplicationEmail]=useState("");
  const startPayment=async()=>{
    setPaymentLoading(true); setPaymentError("");
    try {
      const response=await fetch("/api/paystack/initialize",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:applicationEmail,amount:35000,reference:`ACA-${Date.now()}`})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error ?? "Unable to initialize payment");
      if(data.authorization_url) window.location.assign(data.authorization_url); else throw new Error("Payment authorization URL was not returned.");
    } catch(e) { setPaymentError(e instanceof Error ? e.message : "Unable to initialize payment"); } finally { setPaymentLoading(false); }
  };
  const submit=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    setError("");
    const data=new FormData(event.currentTarget);
    const application={fullName:String(data.get("fullName")??""),email:String(data.get("email")??""),phone:String(data.get("phone")??""),course:"Web Development",status:"Submitted",createdAt:new Date().toISOString()};
    setApplicationEmail(application.email);
    if(supabase){
      const {data:course}=await supabase.from("academy_courses").select("id").eq("slug","web-development").maybeSingle();
      const {data:userData}=await supabase.auth.getUser();
      const {error:insertError}=await supabase.from("academy_applications").insert({applicant_id:userData.user?.id??null,full_name:application.fullName,email:application.email,phone:application.phone,course_id:course?.id});
      if(insertError){setError(insertError.message);return;}
    }else{
      const applications=JSON.parse(localStorage.getItem("academy-applications")??"[]");
      localStorage.setItem("academy-applications",JSON.stringify([...applications,application]));
    }
    setSubmitted(true);
  };
  if(submitted)return <Shell><section className="success-state"><CircleCheck /><h1>Application received</h1><p>Your application is recorded. Continue to verified Paystack payment for admission processing.</p>{paymentError&&<p className="form-error">{paymentError}</p>}<button className="button primary" type="button" onClick={startPayment} disabled={paymentLoading}>{paymentLoading?"Opening Paystack...":"Proceed to payment"} <ArrowRight /></button></section></Shell>;
  return <Shell><section className="apply-page"><div className="container"><div className="apply-progress"><span className="active">1 Apply</span><i /><span>2 Pay</span><i /><span>3 Confirm</span></div><div className="apply-heading"><span>ADMISSIONS</span><h1>Apply for your course</h1><p>Take the first step towards a brighter future.</p></div><div className="application-layout"><form onSubmit={submit}><h2>Student information</h2><label>Full name *<input name="fullName" required /></label><label>Email address *<input name="email" type="email" required /></label><label>Phone number *<input name="phone" required /></label>{error&&<p className="form-error">{error}</p>}<button className="button primary" type="submit">Save & continue <ArrowRight /></button></form><aside><h2>Selected course</h2><div className="selected-course"><CourseVisual course={programmes[1]} /><div><b>Web Development</b><span>10 weeks · Beginner</span><strong>₦35,000</strong></div></div><p>Payment and confirmation are the next steps in the admissions journey.</p></aside></div></div></section></Shell>;
}

function Login() {
  const [role,setRole]=useState("student");
  const [error,setError]=useState("");
  const signIn=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault(); setError("");
    const data=new FormData(event.currentTarget);
    if(!supabase){go(`/dashboard/${role}`);return;}
    const {data:auth,error:authError}=await supabase.auth.signInWithPassword({email:String(data.get("email")),password:String(data.get("password"))});
    if(authError){setError(authError.message);return;}
    const {data:profile}=await supabase.from("academy_profiles").select("role").eq("id",auth.user.id).maybeSingle();
    const actualRole=(profile?.role as "student"|"instructor"|"admin"|undefined)??"student";
    if(actualRole!==role){setError(`This account does not have ${role} access.`);await supabase.auth.signOut();return;}
    go(`/dashboard/${actualRole}`);
  };
  return <div className="auth-layout"><div className="auth-visual"><Brand inverse /><div><span>ONE LEARNING COMMUNITY</span><h1>Build skills.<br />Build your future.</h1></div></div><main><Link to="/" className="auth-home">← Back to academy</Link><form onSubmit={signIn}><span>WELCOME BACK</span><h1>Sign in to Academy</h1><p>Continue to your learning workspace.</p><label>Email address<input name="email" type="email" required /></label><label>Password<input name="password" type="password" required /></label><label>Portal<select value={role} onChange={e=>setRole(e.target.value)}><option value="student">Student</option><option value="instructor">Instructor</option><option value="admin">Administrator</option></select></label>{error&&<p className="form-error">{error}</p>}<button className="button primary" type="submit">Sign in <ArrowRight /></button>{!supabaseConfigured&&<small className="demo-note">Supabase is not configured; demo portal routing is active.</small>}</form></main></div>;
}

const roleNav = {
  student: [["Dashboard","dashboard"],["My Courses","courses"],["Assessments","assessments"],["Certificates","certificates"],["Payments","payments"],["Profile","profile"]],
  instructor: [["Dashboard","dashboard"],["My Classes","classes"],["Content Manager","content"],["Gradebook","gradebook"],["Attendance","attendance"]],
  admin: [["Dashboard","dashboard"],["Applications","applications"],["Students","students"],["Instructors","instructors"],["Courses & Cohorts","courses"],["Payments","payments"],["Certificates","certificates"]],
};

function Portal({role}:{role:"student"|"instructor"|"admin"}) {
  const path=usePath();
  const parts=path.split("/").filter(Boolean);
  const section=parts[2]??"dashboard";
  const nav=roleNav[role];
  const title=role==="student"?"Ahmed Yusuf":role==="instructor"?"Umar Tongo":"Hajiya Zainab";
  const activeLabel=nav.find(([,key])=>key===section)?.[0]??"Dashboard";
  const [query,setQuery]=useState("");
  const [applications,setApplications]=useState([
    ["Aisha Bello","AB","Web Development","Pending"],["Musa Ibrahim","MI","Cybersecurity","Approved"],["Fatima Sani","FS","Computer Basics","Review"],["Yusuf Abdullahi","YA","Web Development","Approved"],
  ]);
  const goSection=(key:string)=>go(`/dashboard/${role}/${key}`);
  const appRows=useMemo(()=>applications.filter(row=>row.join(" ").toLowerCase().includes(query.toLowerCase())),[applications,query]);
  return <div className="portal"><aside><Brand /><nav>{nav.map(([label,key])=><button className={section===key?"active":""} key={key} onClick={()=>goSection(key)}>{key==="dashboard"?<LayoutDashboard/>:key==="courses"?<BookOpen/>:key==="students"||key==="classes"?<Users/>:key==="payments"?<CreditCard/>:<CalendarDays/>}<span>{label}</span></button>)}</nav><Link to="/login" className="portal-signout">Sign out</Link></aside>
    <main><header><div className="portal-search"><Search/><input placeholder="Search academy..." value={query} onChange={e=>setQuery(e.target.value)} /></div><Bell/><div className="portal-avatar">{role==="student"?"AY":role==="instructor"?"UT":"HZ"}</div><span><b>{title}</b><small>{role}</small></span></header>
      <section className="portal-content"><div className="portal-heading"><div><span>{role.toUpperCase()} PORTAL</span><h1>{activeLabel}</h1><p>{role==="student"?`Welcome back, ${title}. Keep your learning streak going.`:"Manage academy operations and learning activity."}</p></div>{role==="admin"&&<button className="button primary" onClick={()=>goSection("applications")}>+ New application</button>}</div>
        {section==="dashboard"&&<Dashboard role={role}/>}
        {role==="student"&&section==="courses"&&<StudentCourses />}
        {role==="student"&&section==="assessments"&&<Assessments />}
        {role==="student"&&section==="certificates"&&<Certificates />}
        {role==="student"&&section==="payments"&&<StudentPayments />}
        {role==="student"&&section==="profile"&&<Profile />}
        {role==="instructor"&&["classes","content","gradebook","attendance"].includes(section)&&<InstructorSection section={section}/>}
        {role==="admin"&&section==="applications"&&<Applications rows={appRows} setApplications={setApplications}/>}
        {role==="admin"&&["students","instructors","courses","payments","certificates"].includes(section)&&<AdminSection section={section}/>}
      </section>
    </main></div>;
}

function StatCards({role}:{role:"student"|"instructor"|"admin"}) {
  const stats=role==="student"?[["Enrolled courses","3"],["Completed modules","8 / 24"],["Average grade","82%"],["Certificates","0"]]:role==="instructor"?[["My students","142"],["Lessons published","18"],["Pending grading","23"],["Attendance","91%"]]:[["Total students","1,248"],["Revenue","₦8.4M"],["Applications","86"],["Certificates","312"]];
  return <div className="stat-grid">{stats.map(([label,value])=>{const isPositive=!value.startsWith("8.4")||role==="admin";return <div className="stat-card" key={label}><span>{label}</span><strong>{value}</strong><small className={isPositive?"positive":"negative"}>{role==="student"?"On track":"↗ 12.4%"}</small></div>})}</div>;
}

function Dashboard({role}:{role:"student"|"instructor"|"admin"}) {
  return <><StatCards role={role}/>{role==="student"?
    <><div className="dashboard-grid"><div className="panel"><div className="panel-title"><h2>Continue learning</h2><Link to="/dashboard/student/courses">View all</Link></div><div className="course-mini-grid">{programmes.map((course,index)=><article key={course.slug}><CourseVisual course={course}/><h3>{course.title}</h3><p>{index===2?"Not started":"In progress"}</p><div className="progress"><i style={{width:index===0?"60%":index===1?"85%":"0%"}}/></div><button onClick={()=>go(`/learning/${course.slug}`)}>{index===2?"Start course":"Continue"} <ArrowRight/></button></article>)}</div></div><div className="panel"><h2>Upcoming classes</h2>{[["CSS Layouts","Wed 9:00"],["JavaScript Basics","Thu 11:30"],["Office Hours","Fri 14:00"]].map(([name,time])=><p className="schedule-row" key={name}><b>{name}</b><span>{time}</span></p>)}</div></div><div className="panel"><h2>Study activity</h2><div className="bar-chart">{[42,55,38,78,46,24,68].map((h,i)=><i key={i} style={{height:`${h}%`}}><span>{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</span></i>)}</div></div></>:
    <><div className="dashboard-grid"><div className="panel wide"><h2>{role==="admin"?"Recent applications":"Submissions to grade"}</h2><Table headers={role==="admin"?["Applicant","Course","Date","Status"]:["Student","Assignment","Submitted","Status"]} rows={role==="admin"?[["Aisha Bello","Web Development","18 Dec","Pending"],["Musa Ibrahim","Cybersecurity","18 Dec","Approved"],["Fatima Sani","Computer Basics","17 Dec","Review"]]:[["Aisha Bello","Responsive Page","2h ago","Submitted"],["Musa Ibrahim","CSS Layouts","4h ago","Submitted"],["Fatima Sani","HTML Quiz","Yesterday","Overdue"]]}/></div><div className="panel"><h2>{role==="admin"?"Recent activity":"Today's schedule"}</h2>{["HTML Fundamentals","CSS Layouts","Office Hours"].map((item,index)=><p className="schedule-row" key={item}><b>{item}</b><span>{["9:00","11:30","14:00"][index]}</span></p>)}</div></div></>}
  </>;
}

function Table({headers,rows}:{headers:string[];rows:string[][]}) {
  return <div className="table-wrap"><table><thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{j===row.length-1?<span className={`status ${cell.toLowerCase()}`}>{cell}</span>:cell}</td>)}</tr>)}</tbody></table></div>;
}

function StudentCourses() {
  const [filter,setFilter]=useState("All");
  return <><div className="toolbar"><div className="tabs">{["All","In progress","Not started"].map(x=><button className={filter===x?"active":""} onClick={()=>setFilter(x)} key={x}>{x}</button>)}</div></div><div className="portal-course-grid">{programmes.map((course,index)=><article className="portal-course" key={course.slug}><CourseVisual course={course} large/><div><h3>{course.title}</h3><p>{course.weeks} weeks · {index===2?"Not started":"In progress"}</p><div className="progress"><i style={{width:index===0?"60%":index===1?"85%":"0%"}}/></div><button className="button primary" onClick={()=>go(`/learning/${course.slug}`)}>{index===2?"Start course":"Continue learning"}</button></div></article>)}</div></>;
}

function Assessments() {
  const [answer,setAnswer]=useState("display: flex;");
  const [submitted,setSubmitted]=useState(false);
  return <div className="assessment-layout"><div className="panel quiz"><div className="quiz-progress"><b>Question 7 of 15</b><span>2 points</span></div><div className="progress"><i style={{width:"47%"}}/></div><h2>Which CSS declaration turns an element into a flexible layout container?</h2>{["position: flex;","display: flex;","flex-box: true;","layout: flex;"].map((x,i)=><button className={answer===x?"option selected":"option"} key={x} onClick={()=>setAnswer(x)}><b>{String.fromCharCode(65+i)}</b>{x}</button>)}<div className="quiz-actions"><button className="button secondary" onClick={()=>setAnswer("")}>Previous</button><button className="button primary" onClick={()=>setSubmitted(true)}>Submit answer</button></div>{submitted&&<p className="success-text"><CircleCheck/> Answer recorded</p>}</div><div className="panel navigator"><h2>Question navigator</h2><div className="question-grid">{Array.from({length:15},(_,i)=><button className={i===6?"current":i<6?"done":""} key={i}>{i+1}</button>)}</div></div></div>;
}

function Certificates() {
  return <div className="certificate-layout"><div className="certificate-preview"><div className="certificate-inner"><Brand/><p>CERTIFICATE OF COMPLETION</p><h1>Ahmed Yusuf</h1><h2>Web Development</h2><span>Successfully completed the 10-week programme</span></div></div><div className="panel"><h2>Certificate details</h2><p><b>Course</b><span>Web Development</span></p><p><b>Issued</b><span>15 Dec 2026</span></p><p><b>Status</b><span className="status paid">Active</span></p><button className="button primary" onClick={()=>window.print()}>Download PDF</button></div></div>;
}

function StudentPayments() {
  return <><div className="stat-grid"><div className="stat-card"><span>Total paid</span><strong>₦75,000</strong></div><div className="stat-card"><span>Outstanding</span><strong>₦20,000</strong></div></div><div className="panel"><h2>Invoices</h2><Table headers={["Invoice","Description","Date","Amount","Status","Action"]} rows={[["INV-0481","Web Development - Tuition","20 Dec 2026","₦35,000","Paid","Receipt"],["INV-0392","Computer Basics","02 Dec 2026","₦20,000","Paid","Receipt"],["INV-0311","Cybersecurity - Balance","20 Jan 2027","₦20,000","Upcoming","Pay now"]]}/></div></>;
}

function Profile() {return <div className="panel profile-panel"><div className="large-avatar">AY</div><h2>Ahmed Yusuf</h2><p>Student · ahmed@example.com</p><button className="button primary" onClick={()=>alert("Profile settings saved")}>Edit profile</button></div>}

function InstructorSection({section}:{section:string}) {
  if(section==="gradebook") return <div className="panel"><div className="toolbar"><h2>Web Development · Cohort 1</h2><button className="button primary">+ New assessment</button></div><Table headers={["Student","Quiz 1","Quiz 2","Assignment","Average"]} rows={[["Aisha Bello","92","88","95","91"],["Musa Ibrahim","78","82","70","79"],["Fatima Sani","85","90","88","88"]]}/></div>;
  if(section==="classes") return <div className="portal-course-grid">{["HTML Fundamentals","CSS Layouts","JavaScript Basics"].map((x,i)=><div className="panel" key={x}><Video/><h3>{x}</h3><p>Cohort 1 · {["Mon","Wed","Fri"][i]} 9:00</p><button className="button primary">Open class</button></div>)}</div>;
  return <div className="panel"><h2>{section==="attendance"?"Attendance":"Content manager"}</h2><Table headers={["Item","Course","Updated","Status"]} rows={[["Lesson 3.2","Web Development","Today","Published"],["CSS Quiz","Web Development","Yesterday","Draft"],["Security Lab","Cybersecurity","12 Dec","Published"]]}/></div>;
}

function Applications({rows,setApplications}:{rows:string[][];setApplications:React.Dispatch<React.SetStateAction<string[][]>>}) {
  const [selected,setSelected]=useState(rows[0]);
  const update=(status:string)=>{setApplications(prev=>prev.map(row=>row[0]===selected?.[0]?[...row.slice(0,3),status]:row));setSelected(prev=>prev?[...prev.slice(0,3),status]:prev)};
  return <div className="applications-layout"><div className="panel"><Table headers={["Applicant","Course","Status","Action"]} rows={rows.map(row=>[row[0],row[2],row[3],"View"])} /><div className="table-actions">Showing {rows.length} applications</div></div><div className="panel details"><h2>Application details</h2>{selected&&<><div className="large-avatar">{selected[1]}</div><h3>{selected[0]}</h3><p><b>Course</b><span>{selected[2]}</span></p><p><b>Status</b><span className={`status ${selected[3].toLowerCase()}`}>{selected[3]}</span></p><div className="detail-actions"><button className="button approve" onClick={()=>update("Approved")}>Approve</button><button className="button reject" onClick={()=>update("Rejected")}>Reject</button></div></>}</div></div>;
}

function AdminSection({section}:{section:string}) {
  if(section==="students") return <div className="panel"><h2>Students</h2><Table headers={["Student","Course","Progress","Status"]} rows={[["Ahmed Yusuf","Web Development","60%","Active"],["Aisha Bello","Web Development","88%","Active"],["Musa Ibrahim","Cybersecurity","45%","Active"]]}/></div>;
  if(section==="courses") return <div className="portal-course-grid">{programmes.map(course=><div className="panel" key={course.slug}><CourseVisual course={course}/><h3>{course.title}</h3><p>{course.weeks} weeks · 2 cohorts</p><button className="button primary">Manage</button></div>)}</div>;
  if(section==="payments") return <div className="panel"><h2>Payments & transactions</h2><Table headers={["Reference","Student","Amount","Method","Status"]} rows={[["BTA-00481","Aisha Bello","₦35,000","Bank Transfer","Paid"],["BTA-00480","John Doe","₦35,000","Card","Paid"],["BTA-00479","Musa Ibrahim","₦40,000","Card","Confirm"]]}/></div>;
  if(section==="certificates") return <div className="panel"><h2>Certificates</h2><Table headers={["Recipient","Course","Issued","Status"]} rows={[["Ahmed Yusuf","Web Development","15 Dec","Active"],["Aisha Bello","Web Development","14 Dec","Active"]]}/></div>;
  return <div className="panel"><h2>Instructors</h2><Table headers={["Instructor","Courses","Students","Status"]} rows={[["Umar Tongo","Web Development","142","Active"],["Aisha Bello","Computer Basics","374","Active"]]}/></div>;
}

function Learning({slug}:{slug:string}) {
  const course=programmes.find(p=>p.slug===slug)??programmes[1];
  return <div className="learning-page"><header><Brand/><div className="learning-progress">Course progress <b>42%</b><i><b/></i></div><Bell/></header><div className="learning-layout"><main><div className={`learning-video ${course.tone}`}><div className="code-lines"><i/><i/><i/><i/><i/></div><button aria-label="Play lesson">▶</button></div><div className="lesson-heading"><div><h1>Lesson 3.2: Flexbox & Grid Layouts</h1><p>Module 3 · {course.title}</p></div><button className="button primary" onClick={()=>go("/dashboard/student/assessments")}>Mark complete & next <ArrowRight/></button></div><div className="lesson-tabs"><b className="active">Overview</b><b>Notes</b><b>Resources</b><b>Discussion</b></div><p className="lesson-copy">Learn how to build modern responsive layouts using CSS Flexbox and Grid. By the end of this lesson you will be able to align items and control page structure.</p></main><aside><h2>Course content</h2>{["HTML Basics","Intro to CSS","CSS Layouts","JavaScript Essentials","Git & Deployment"].map((x,i)=><p className={i===2?"active":""} key={x}><b>{i<2?"✓":i===2?"▶":"○"}</b><span>{i+1}. {x}<small>{i<2?"100%":i===2?"40%":"0%"}</small></span></p>)}</aside></div></div>;
}

function PaymentCallback() {
  const [result,setResult]=useState<{status?:string;reference?:string}|null>(null);
  const [error,setError]=useState("");
  useEffect(()=>{
    const reference=new URLSearchParams(location.search).get("reference");
    if(!reference){setError("No payment reference was provided.");return;}
    fetch(`/api/paystack/verify?reference=${encodeURIComponent(reference)}`).then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error??"Unable to verify payment");setResult(data)}).catch(e=>setError(e instanceof Error?e.message:"Unable to verify payment"));
  },[]);
  return <Shell><section className="success-state">{result?.status==="success"?<CircleCheck/>:<LockKeyhole/>}<h1>{result?.status==="success"?"Payment verified":"Payment status"}</h1>{error&&<p className="form-error">{error}</p>}<p>{result?.reference?`Reference: ${result.reference}`:"Waiting for verification..."}</p><Link to="/dashboard/student" className="button primary">Open student portal</Link></section></Shell>;
}

function GenericPage({title,copy}:{title:string;copy:string}) {
  return <Shell><section className="page-hero"><div className="container"><span>BARGAZAL TECH ACADEMY</span><h1>{title}</h1><p>{copy}</p></div></section><section className="section"><div className="container prose"><p>{copy}</p></div></section></Shell>;
}

function App() {
  const path=usePath();
  if(path==="/") return <Home />;
  if(path==="/courses") return <Courses />;
  if(path.startsWith("/courses/")) return <CoursePage slug={path.split("/").pop()??""} />;
  if(path==="/apply") return <Apply />;
  if(path==="/payment/callback") return <PaymentCallback />;
  if(path==="/login") return <Login />;
  if(path==="/dashboard/student"||path.startsWith("/dashboard/student/")) return <Portal role="student"/>;
  if(path==="/dashboard/instructor"||path.startsWith("/dashboard/instructor/")) return <Portal role="instructor"/>;
  if(path==="/dashboard/admin"||path.startsWith("/dashboard/admin/")) return <Portal role="admin"/>;
  if(path.startsWith("/learning/")) return <Learning slug={path.split("/").pop()??""}/>;
  const pages:Record<string,[string,string]>={"/about":["About the Academy","A practical technology education division of Bargazal and Sons Tech Solutions."],"/resources":["Resources","Learning guidance and Academy updates."],"/contact":["Contact","Get in touch with the Academy team."]};
  if(pages[path]) return <GenericPage title={pages[path][0]} copy={pages[path][1]} />;
  return <GenericPage title="Page not found" copy="The page you requested does not exist."/>;
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
