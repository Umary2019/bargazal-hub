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
  return <Shell><section className={`course-hero ${course.tone}`}><div className="container"><span>ACADEMY COURSE</span><h1>{course.title}</h1><p>{course.description}</p><div className="course-facts"><span><Clock3 /> {course.weeks} weeks</span><span><Award /> Certificate included</span></div><Link to={`/apply?course=${course.slug}`} className="button primary">Enroll now <ArrowRight /></Link></div></section><section className="section course-detail"><div className="container"><div><span className="eyebrow">COURSE OUTCOME</span><h2>What you'll learn</h2>{["Core concepts and practical foundations","Modern tools and professional workflows","Hands-on projects and guided practice","Portfolio-ready applied work"].map(item=> <p className="check-row" key={item}><CircleCheck />{item}</p>)}</div><aside><b>Course highlights</b><p><CalendarDays /> {course.weeks} week programme</p><p><Clock3 /> 60 contact hours</p><p><Award /> Certificate included</p></aside></div></section></Shell>;
}

function Apply() {
  const [submitted,setSubmitted]=useState(false);
  const [error,setError]=useState("");
  const [paymentError,setPaymentError]=useState("");
  const [paymentLoading,setPaymentLoading]=useState(false);
  const [applicationId,setApplicationId]=useState("");
  const [signedInEmail,setSignedInEmail]=useState("");
  const courseSlug=new URLSearchParams(location.search).get("course")??"web-development";
  const selectedCourse=programmes.find(programme=>programme.slug===courseSlug)??programmes[1];
  const [courseFee,setCourseFee]=useState<number|null>(null);
  useEffect(()=>{
    const client=supabase;
    if(!client)return;
    client.from("academy_courses").select("fee_minor").eq("slug",selectedCourse.slug).maybeSingle().then(({data,error:courseError})=>{
      if(courseError){setError(courseError.message);return;}
      if(data)setCourseFee(data.fee_minor);
      else setError("This course is not currently available for applications.");
    });
    client.auth.getUser().then(({data,error:authError})=>{
      if(authError){setError(authError.message);return;}
      setSignedInEmail(data.user?.email??"");
    });
  },[selectedCourse.slug]);
  const startPayment=async()=>{
    setPaymentLoading(true); setPaymentError("");
    try {
      const {data:authData,error:authError}=await supabase?.auth.getSession()??{data:{session:null},error:null};
      if(authError)throw authError;
      if(!authData.session)throw new Error("Sign in again before continuing to payment.");
      const response=await fetch("/api/paystack/initialize",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${authData.session.access_token}`},body:JSON.stringify({applicationId})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error ?? "Unable to initialize payment");
      if(data.authorization_url) window.location.assign(data.authorization_url); else throw new Error("Payment authorization URL was not returned.");
    } catch(e) { setPaymentError(e instanceof Error ? e.message : "Unable to initialize payment"); } finally { setPaymentLoading(false); }
  };
  const submit=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    setError("");
    if(!supabase){setError("Academy applications require the configured Academy account and database.");return;}
    if(courseFee===null){setError("Course pricing is still loading. Please try again.");return;}
    const {data:authData,error:authError}=await supabase.auth.getUser();
    if(authError||!authData.user){go(`/login?next=${encodeURIComponent(location.pathname+location.search)}`);return;}
    const data=new FormData(event.currentTarget);
    const {data:course,error:courseError}=await supabase.from("academy_courses").select("id").eq("slug",selectedCourse.slug).maybeSingle();
    if(courseError||!course){setError(courseError?.message??"This course is not currently available.");return;}
    const id=crypto.randomUUID();
    const {error:insertError}=await supabase.from("academy_applications").insert({
      id,
      applicant_id:authData.user.id,
      full_name:String(data.get("fullName")??""),
      email:authData.user.email??String(data.get("email")??""),
      phone:String(data.get("phone")??""),
      course_id:course.id,
    });
    if(insertError){setError(insertError.message);return;}
    setApplicationId(id);
    setSubmitted(true);
  };
  if(submitted)return <Shell><section className="success-state"><CircleCheck /><h1>Application received</h1><p>Your application is recorded. Continue to secure Paystack checkout for the course fee of ₦{((courseFee??0)/100).toLocaleString()}.</p>{paymentError&&<p className="form-error">{paymentError}</p>}<button className="button primary" type="button" onClick={startPayment} disabled={paymentLoading}>{paymentLoading?"Opening Paystack...":"Proceed to payment"} <ArrowRight /></button></section></Shell>;
  return <Shell><section className="apply-page"><div className="container"><div className="apply-progress"><span className="active">1 Apply</span><i /><span>2 Pay</span><i /><span>3 Confirm</span></div><div className="apply-heading"><span>ADMISSIONS</span><h1>Apply for your course</h1><p>Take the first step towards a brighter future.</p></div><div className="application-layout"><form onSubmit={submit}><h2>Student information</h2><label>Full name *<input name="fullName" autoComplete="name" required /></label><label>Academy account email *<input name="email" type="email" autoComplete="email" value={signedInEmail} readOnly required /></label><label>Phone number *<input name="phone" type="tel" autoComplete="tel" required /></label>{!supabase&&<p className="form-error">Academy applications are unavailable until the database is configured.</p>}{error&&<p className="form-error">{error}</p>}{supabase&&!signedInEmail&&<p><Link to={`/login?next=${encodeURIComponent(location.pathname+location.search)}`}>Sign in</Link> with your Academy account to apply.</p>}<button className="button primary" type="submit" disabled={!supabase||courseFee===null||!signedInEmail}>Save & continue <ArrowRight /></button></form><aside><h2>Selected course</h2><div className="selected-course"><CourseVisual course={selectedCourse} /><div><b>{selectedCourse.title}</b><span>{selectedCourse.weeks} weeks · {selectedCourse.level}</span><strong>{courseFee===null?"Loading fee...":`₦${(courseFee/100).toLocaleString()}`}</strong></div></div><p>Payment and confirmation are the next steps in the admissions journey.</p></aside></div></div></section></Shell>;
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
    const {data:profile,error:roleError}=await supabase.from("academy_user_roles").select("role").eq("user_id",auth.user.id).maybeSingle();
    if(roleError){setError(roleError.message);await supabase.auth.signOut();return;}
    const actualRole=(profile?.role as "student"|"instructor"|"admin"|undefined);
    if(!actualRole){setError("This account has no Academy role. Contact an Academy administrator.");await supabase.auth.signOut();return;}
    if(actualRole!==role){setError(`This account does not have ${role} access.`);await supabase.auth.signOut();return;}
    const next=new URLSearchParams(location.search).get("next");
    if(next?.startsWith("/")&&!next.startsWith("//")){go(next);return;}
    go(`/dashboard/${actualRole}`);
  };
  return <div className="auth-layout"><div className="auth-visual"><Brand inverse /><div><span>ONE LEARNING COMMUNITY</span><h1>Build skills.<br />Build your future.</h1></div></div><main><Link to="/" className="auth-home">← Back to academy</Link><form onSubmit={signIn}><span>WELCOME BACK</span><h1>Sign in to Academy</h1><p>Continue to your learning workspace.</p><label>Email address<input name="email" type="email" autoComplete="email" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" required /></label><label>Portal<select value={role} onChange={e=>setRole(e.target.value)}><option value="student">Student</option><option value="instructor">Instructor</option><option value="admin">Administrator</option></select></label>{error&&<p className="form-error">{error}</p>}<button className="button primary" type="submit">Sign in <ArrowRight /></button>{!supabaseConfigured&&<small className="demo-note">Supabase is not configured; portal preview only. Authentication and payments are disabled.</small>}<small className="demo-note">New to the Academy? <Link to="/register">Create an account</Link></small></form></main></div>;
}

function Register() {
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const register=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();setError("");setNotice("");
    if(!supabase){setError("Account registration is unavailable until the Academy database is configured.");return;}
    const data=new FormData(event.currentTarget);
    const {data:result,error:registerError}=await supabase.auth.signUp({
      email:String(data.get("email")),
      password:String(data.get("password")),
      options:{data:{full_name:String(data.get("fullName")),phone:String(data.get("phone"))}},
    });
    if(registerError){setError(registerError.message);return;}
    if(result.session)go("/apply");
    else setNotice("Check your email to confirm your Academy account, then sign in to apply.");
  };
  return <div className="auth-layout"><div className="auth-visual"><Brand inverse /><div><span>START LEARNING</span><h1>Your next skill<br />starts here.</h1></div></div><main><Link to="/" className="auth-home">← Back to academy</Link><form onSubmit={register}><span>CREATE ACCOUNT</span><h1>Join the Academy</h1><p>Create a student account to submit an application and track your learning.</p><label>Full name<input name="fullName" autoComplete="name" required /></label><label>Email address<input name="email" type="email" autoComplete="email" required /></label><label>Phone number<input name="phone" type="tel" autoComplete="tel" required /></label><label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>{error&&<p className="form-error">{error}</p>}{notice&&<p className="success-text">{notice}</p>}<button className="button primary" type="submit">Create account <ArrowRight /></button><small className="demo-note">Already registered? <Link to="/login">Sign in</Link></small></form></main></div>;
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
  const [title,setTitle]=useState(role==="student"?"Student":role==="instructor"?"Instructor":"Administrator");
  const [authorized,setAuthorized]=useState(false);
  const [accessError,setAccessError]=useState("");
  const activeLabel=nav.find(([,key])=>key===section)?.[0]??"Dashboard";
  const [query,setQuery]=useState("");
  const [applications,setApplications]=useState<string[][]>([]);
  const [applicationsError,setApplicationsError]=useState("");
  const [portalError,setPortalError]=useState("");
  const goSection=(key:string)=>go(`/dashboard/${role}/${key}`);
  useEffect(()=>{
    const client=supabase;
    if(!supabaseConfigured||!client){setAuthorized(true);return;}
    let active=true;
    const verifyAccess=async()=>{
      const {data:auth,error:authError}=await client.auth.getUser();
      if(!active)return;
      if(authError||!auth.user){go("/login");return;}
      const [{data:academyRole,error:roleError},{data:profile,error:profileError}]=await Promise.all([
        client.from("academy_user_roles").select("role").eq("user_id",auth.user.id).maybeSingle(),
        client.from("academy_profiles").select("full_name").eq("id",auth.user.id).maybeSingle(),
      ]);
      if(!active)return;
      if(roleError||profileError){setAccessError(roleError?.message??profileError?.message??"Unable to verify Academy access.");return;}
      if(!academyRole){go("/login");return;}
      if(academyRole.role!==role){go(`/dashboard/${academyRole.role}`);return;}
      if(profile?.full_name)setTitle(profile.full_name);
      setAuthorized(true);
    };
    void verifyAccess();
    return ()=>{active=false;};
  },[role]);
  useEffect(()=>{
    const client=supabase;
    if(role!=="admin"||section!=="applications"||!client)return;
    let active=true;
    client.from("academy_applications")
      .select("id, full_name, email, status, academy_courses(title)")
      .order("created_at",{ascending:false})
      .then(({data,error})=>{
        if(!active)return;
        if(error){setApplications([]);setApplicationsError(error.message);return;}
        setApplicationsError("");
        setApplications((data??[]).map((application)=>{
          const courseData=application.academy_courses as {title:string}|{title:string}[]|null;
          const course=Array.isArray(courseData)?courseData[0]:courseData;
          const status=application.status==="accepted"?"Approved":application.status==="rejected"?"Rejected":application.status==="under_review"?"Review":"Pending";
          const name=application.full_name as string;
          return [name,name.split(/\s+/).map(part=>part[0]).join("").slice(0,2).toUpperCase(),course?.title??"Course",status,application.email as string,application.id as string];
        }));
      });
    return ()=>{active=false;};
  },[role,section]);
  const appRows=useMemo(()=>applications.filter(row=>row.join(" ").toLowerCase().includes(query.toLowerCase())),[applications,query]);
  if(!authorized)return <div className="success-state">{accessError?<><p className="form-error">{accessError}</p><button className="button secondary" onClick={()=>location.reload()}>Retry</button></>:<p>Checking Academy access...</p>}</div>;
  const initials=title.split(/\s+/).map(part=>part[0]).join("").slice(0,2).toUpperCase();
  return <div className="portal"><aside><Brand /><nav>{nav.map(([label,key])=><button className={section===key?"active":""} key={key} onClick={()=>goSection(key)}>{key==="dashboard"?<LayoutDashboard/>:key==="courses"?<BookOpen/>:key==="students"||key==="classes"?<Users/>:key==="payments"?<CreditCard/>:<CalendarDays/>}<span>{label}</span></button>)}</nav><button className="portal-signout" onClick={async()=>{if(supabase){const {error}=await supabase.auth.signOut();if(error){setPortalError(error.message);return;}}go("/login");}}>Sign out</button></aside>
    <main><header><div className="portal-search"><Search/><input placeholder="Search academy..." value={query} onChange={e=>setQuery(e.target.value)} /></div><Bell/><div className="portal-avatar">{initials}</div><span><b>{title}</b><small>{role}</small></span></header>
      <section className="portal-content">{portalError&&<p className="form-error">{portalError}</p>}<div className="portal-heading"><div><span>{role.toUpperCase()} PORTAL</span><h1>{activeLabel}</h1><p>{role==="student"?`Welcome back, ${title}. Keep your learning streak going.`:"Manage academy operations and learning activity."}</p></div>{role==="admin"&&<button className="button primary" onClick={()=>goSection("applications")}>+ New application</button>}</div>
        {section==="dashboard"&&<Dashboard role={role}/>}
        {role==="student"&&section==="courses"&&<StudentCourses />}
        {role==="student"&&section==="assessments"&&<Assessments />}
        {role==="student"&&section==="certificates"&&<Certificates />}
        {role==="student"&&section==="payments"&&<StudentPayments />}
        {role==="student"&&section==="profile"&&<Profile />}
        {role==="instructor"&&["classes","content","gradebook","attendance"].includes(section)&&<InstructorSection section={section}/>}
        {role==="admin"&&section==="applications"&&<>{applicationsError&&<p className="form-error">{applicationsError}</p>}<Applications rows={appRows} setApplications={setApplications}/></>}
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
  type Enrolment={id:string;status:string;progress_percent:number;academy_courses:{slug:string;title:string;duration_weeks:number}|null};
  const [filter,setFilter]=useState("All");
  const [enrolments,setEnrolments]=useState<Enrolment[]>([]);
  const [error,setError]=useState("");
  useEffect(()=>{
    const client=supabase;
    if(!client){setError("Course access requires a configured Academy account.");return;}
    let active=true;
    const load=async()=>{
      const {data:auth,error:authError}=await client.auth.getUser();
      if(authError)throw authError;
      if(!auth.user)throw new Error("Sign in to view your courses.");
      const {data,error:queryError}=await client.from("academy_enrolments")
        .select("id,status,progress_percent,academy_courses(slug,title,duration_weeks)")
        .eq("student_id",auth.user.id)
        .order("created_at",{ascending:false});
      if(queryError)throw queryError;
      if(active)setEnrolments((data??[]) as unknown as Enrolment[]);
    };
    void load().catch(e=>{if(active)setError(e instanceof Error?e.message:"Unable to load courses.");});
    return ()=>{active=false;};
  },[]);
  const visible=enrolments.filter(enrolment=>{
    if(filter==="In progress")return enrolment.status==="active"&&enrolment.progress_percent>0&&enrolment.progress_percent<100;
    if(filter==="Not started")return enrolment.progress_percent===0&&enrolment.status!=="completed";
    if(filter==="Completed")return enrolment.status==="completed"||enrolment.progress_percent===100;
    return true;
  });
  return <><div className="toolbar"><div className="tabs">{["All","In progress","Not started","Completed"].map(x=><button className={filter===x?"active":""} onClick={()=>setFilter(x)} key={x}>{x}</button>)}</div></div>{error&&<p className="form-error">{error}</p>}{visible.length?<div className="portal-course-grid">{visible.map(enrolment=>{const course=enrolment.academy_courses;if(!course)return null;const visual=programmes.find(programme=>programme.slug===course.slug)??programmes[1];const completed=enrolment.status==="completed"||enrolment.progress_percent===100;return <article className="portal-course" key={enrolment.id}><CourseVisual course={visual} large/><div><h3>{course.title}</h3><p>{course.duration_weeks} weeks · {completed?"Completed":enrolment.progress_percent===0?"Not started":"In progress"}</p><div className="progress"><i style={{width:`${enrolment.progress_percent}%`}}/></div><button className="button primary" onClick={()=>go(`/learning/${course.slug}`)}>{completed?"Review course":enrolment.progress_percent===0?"Start course":"Continue learning"}</button></div></article>;})}</div>:!error?<div className="panel"><p>No courses match this filter. Applications need payment and approval before course enrollment.</p><Link className="button primary" to="/courses">Browse courses</Link></div>:null}</>;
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
  type StudentApplication={id:string;payment_status:string;status:string;created_at:string;academy_courses:{title:string;fee_minor:number}|null};
  const [applications,setApplications]=useState<StudentApplication[]>([]);
  const [error,setError]=useState("");
  const [paying,setPaying]=useState("");
  useEffect(()=>{
    const client=supabase;
    if(!client){setError("Payment history is unavailable until the Academy database is configured.");return;}
    let active=true;
    const load=async()=>{
      const {data:auth,error:authError}=await client.auth.getUser();
      if(authError)throw authError;
      if(!auth.user)throw new Error("Sign in to view your payment history.");
      const {data,error:queryError}=await client.from("academy_applications")
        .select("id,payment_status,status,created_at,academy_courses(title,fee_minor)")
        .eq("applicant_id",auth.user.id)
        .order("created_at",{ascending:false});
      if(queryError)throw queryError;
      if(active)setApplications((data??[]) as unknown as StudentApplication[]);
    };
    void load().catch(e=>{if(active)setError(e instanceof Error?e.message:"Unable to load payment history.");});
    return ()=>{active=false;};
  },[]);
  const pay=async(applicationId:string)=>{
    setPaying(applicationId);setError("");
    try{
      const {data:authData,error:authError}=await supabase?.auth.getSession()??{data:{session:null},error:null};
      if(authError)throw authError;
      if(!authData.session)throw new Error("Sign in again before continuing to payment.");
      const response=await fetch("/api/paystack/initialize",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${authData.session.access_token}`},body:JSON.stringify({applicationId})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error??"Unable to initialize payment");
      if(typeof data.authorization_url!=="string")throw new Error("Payment authorization URL was not returned.");
      location.assign(data.authorization_url);
    }catch(e){setError(e instanceof Error?e.message:"Unable to initialize payment");setPaying("");}
  };
  const paid=applications.filter(application=>application.payment_status==="paid").reduce((sum,application)=>sum+(application.academy_courses?.fee_minor??0),0);
  const outstanding=applications.filter(application=>application.payment_status!=="paid"&&application.status!=="rejected").reduce((sum,application)=>sum+(application.academy_courses?.fee_minor??0),0);
  return <><div className="stat-grid"><div className="stat-card"><span>Total paid</span><strong>₦{(paid/100).toLocaleString()}</strong></div><div className="stat-card"><span>Outstanding</span><strong>₦{(outstanding/100).toLocaleString()}</strong></div></div>{error&&<p className="form-error">{error}</p>}<div className="panel"><h2>Applications & payments</h2><div className="table-wrap"><table><thead><tr>{["Course","Applied","Amount","Payment status","Action"].map(header=><th key={header}>{header}</th>)}</tr></thead><tbody>{applications.map(application=>{const amount=application.academy_courses?.fee_minor??0;const status=application.payment_status==="paid"?"Paid":application.payment_status==="pending"?"Pending":application.payment_status==="failed"?"Failed":"Unpaid";return <tr key={application.id}><td>{application.academy_courses?.title??"Course"}</td><td>{new Date(application.created_at).toLocaleDateString()}</td><td>₦{(amount/100).toLocaleString()}</td><td><span className={`status ${status.toLowerCase()}`}>{status}</span></td><td>{application.payment_status==="paid"?"Paid":application.status==="rejected"?"Unavailable":<button className="button primary" disabled={paying===application.id} onClick={()=>void pay(application.id)}>{paying===application.id?"Opening...":"Pay now"}</button>}</td></tr>;})}{applications.length===0&&<tr><td colSpan={5}>No applications or payments found.</td></tr>}</tbody></table></div></div></>;
}

function Profile() {return <div className="panel profile-panel"><div className="large-avatar">AY</div><h2>Ahmed Yusuf</h2><p>Student · ahmed@example.com</p><button className="button primary" onClick={()=>alert("Profile settings saved")}>Edit profile</button></div>}

function InstructorSection({section}:{section:string}) {
  if(section==="gradebook") return <div className="panel"><div className="toolbar"><h2>Web Development · Cohort 1</h2><button className="button primary">+ New assessment</button></div><Table headers={["Student","Quiz 1","Quiz 2","Assignment","Average"]} rows={[["Aisha Bello","92","88","95","91"],["Musa Ibrahim","78","82","70","79"],["Fatima Sani","85","90","88","88"]]}/></div>;
  if(section==="classes") return <div className="portal-course-grid">{["HTML Fundamentals","CSS Layouts","JavaScript Basics"].map((x,i)=><div className="panel" key={x}><Video/><h3>{x}</h3><p>Cohort 1 · {["Mon","Wed","Fri"][i]} 9:00</p><button className="button primary">Open class</button></div>)}</div>;
  return <div className="panel"><h2>{section==="attendance"?"Attendance":"Content manager"}</h2><Table headers={["Item","Course","Updated","Status"]} rows={[["Lesson 3.2","Web Development","Today","Published"],["CSS Quiz","Web Development","Yesterday","Draft"],["Security Lab","Cybersecurity","12 Dec","Published"]]}/></div>;
}

function Applications({rows,setApplications}:{rows:string[][];setApplications:React.Dispatch<React.SetStateAction<string[][]>>}) {
  const [selected,setSelected]=useState<string[]|null>(rows[0]??null);
  const [actionError,setActionError]=useState("");
  useEffect(()=>{
    if(!selected||!rows.some(row=>row[5]===selected[5]))setSelected(rows[0]??null);
  },[rows,selected]);
  const update=async(status:"Approved"|"Rejected")=>{
    setActionError("");
    if(!selected)return;
    const databaseStatus=status==="Approved"?"accepted":"rejected";
    if(supabase&&selected[5]){
      const {error}=await supabase.from("academy_applications").update({status:databaseStatus}).eq("id",selected[5]);
      if(error){setActionError(error.message);return;}
    }
    const updated=selected.map((value,index)=>index===3?status:value);
    setApplications(previous=>previous.map(row=>row[5]===selected[5]?updated:row));
    setSelected(updated);
  };
  return <div className="applications-layout"><div className="panel"><div className="table-wrap"><table><thead><tr>{["Applicant","Course","Status"].map(header=><th key={header}>{header}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row[5]??row[0]} onClick={()=>setSelected(row)} aria-selected={selected?.[5]===row[5]}><td><b>{row[0]}</b><br/><small>{row[4]}</small></td><td>{row[2]}</td><td><span className={`status ${row[3].toLowerCase()}`}>{row[3]}</span></td></tr>)}</tbody></table></div><div className="table-actions">Showing {rows.length} applications</div></div><div className="panel details"><h2>Application details</h2>{selected?<><div className="large-avatar">{selected[1]}</div><h3>{selected[0]}</h3><p><b>Course</b><span>{selected[2]}</span></p><p><b>Email</b><span>{selected[4]}</span></p><p><b>Status</b><span className={`status ${selected[3].toLowerCase()}`}>{selected[3]}</span></p>{actionError&&<p className="form-error">{actionError}</p>}<div className="detail-actions"><button className="button approve" onClick={()=>void update("Approved")}>Approve</button><button className="button reject" onClick={()=>void update("Rejected")}>Reject</button></div></>:<p>No applications are available.</p>}</div></div>;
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
  const [result,setResult]=useState<{status?:string;reference?:string;amount_minor?:number;currency?:string}|null>(null);
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    const reference=new URLSearchParams(location.search).get("reference");
    if(!reference){setError("No payment reference was provided.");setLoading(false);return;}
    fetch(`/api/paystack/verify?reference=${encodeURIComponent(reference)}`).then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error??"Unable to verify payment");setResult(data)}).catch(e=>setError(e instanceof Error?e.message:"Unable to verify payment")).finally(()=>setLoading(false));
  },[]);
  const paid=result?.status==="success";
  return <Shell><section className="success-state">{paid?<CircleCheck/>:<LockKeyhole/>}<h1>{loading?"Verifying payment...":paid?"Payment verified":error?"Payment could not be verified":`Payment ${result?.status??"pending"}`}</h1>{error&&<p className="form-error">{error}</p>}{result?.reference&&<p>Reference: {result.reference}</p>}{paid&&result.amount_minor!==undefined&&<p>Amount: ₦{(result.amount_minor/100).toLocaleString()} {result.currency}</p>}<Link to={supabase?"/dashboard/student/payments":"/login"} className="button primary">{supabase?"View payment history":"Sign in to your portal"}</Link></section></Shell>;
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
  if(path==="/register") return <Register />;
  if(path==="/dashboard/student"||path.startsWith("/dashboard/student/")) return <Portal role="student"/>;
  if(path==="/dashboard/instructor"||path.startsWith("/dashboard/instructor/")) return <Portal role="instructor"/>;
  if(path==="/dashboard/admin"||path.startsWith("/dashboard/admin/")) return <Portal role="admin"/>;
  if(path.startsWith("/learning/")) return <Learning slug={path.split("/").pop()??""}/>;
  const pages:Record<string,[string,string]>={"/about":["About the Academy","A practical technology education division of Bargazal and Sons Tech Solutions."],"/resources":["Resources","Learning guidance and Academy updates."],"/contact":["Contact","Get in touch with the Academy team."]};
  if(pages[path]) return <GenericPage title={pages[path][0]} copy={pages[path][1]} />;
  return <GenericPage title="Page not found" copy="The page you requested does not exist."/>;
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
