import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight, Award, BarChart3, Bell, BookOpen, BriefcaseBusiness, CalendarDays,
  ChevronRight, CircleCheck, Clock3, Code2, GraduationCap, LayoutDashboard,
  LockKeyhole, Menu, Monitor, Search, ShieldCheck, Users, X,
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
  image: string;
  icon: React.ComponentType<{ size?: number }>;
};

const programmes: Programme[] = [
  { slug: "computer-basics", shortTitle: "Computer Basics", title: "Computer Basics", description: "Build confident, practical digital skills for study, work and everyday productivity.", weeks: 4, level: "Beginner", image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=85", icon: Monitor },
  { slug: "web-development", shortTitle: "Web Development", title: "Web Development", description: "Design and build accessible, responsive websites with modern development tools.", weeks: 10, level: "Beginner", image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1000&q=85", icon: Code2 },
  { slug: "cybersecurity-fundamentals", shortTitle: "Cybersecurity", title: "Cybersecurity Fundamentals", description: "Understand digital threats and develop the foundations of secure systems.", weeks: 8, level: "Beginner", image: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1000&q=85", icon: ShieldCheck },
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
  return <header className={`site-header ${transparent ? "transparent" : ""}`}><div className="header-inner">
    <Brand inverse={transparent} />
    <button className="menu-button" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    <nav className={open ? "main-nav open" : "main-nav"}>
      <Link to="/">Home</Link><Link to="/courses">Courses</Link><Link to="/about">About</Link><Link to="/resources">Resources</Link><Link to="/contact">Contact</Link>
      <Link to="/login" className="login-link">Student Login</Link><Link to="/apply" className="header-cta">Apply now <ArrowRight size={15} /></Link>
    </nav>
  </div></header>;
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

function Home() {
  return <Shell transparentHeader>
    <section className="hero">
      <div className="hero-media" />
      <div className="hero-overlay" />
      <div className="hero-inner">
        <div className="hero-copy">
          <div className="hero-kicker"><span /> Learn • Build • Grow</div>
          <h1>Build in-demand skills.<br /><em>Shape your future.</em></h1>
          <p>Practical, mentor-led technology training built around real projects and the skills modern teams need.</p>
          <div className="hero-actions"><Link to="/apply" className="button primary">Start learning <ArrowRight /></Link><Link to="/courses" className="button secondary">Explore courses</Link></div>
        </div>
        <div className="hero-proof"><span><b>100%</b> practical learning</span><span><b>Expert</b> mentors</span><span><b>Real</b> portfolio projects</span></div>
      </div>
    </section>
    <section className="trust-bar" aria-label="Academy highlights">
      {[["1000+", "Learners target"], ["4.9/5", "Learner experience"], ["100%", "Hands-on learning"], ["Career", "Ready pathways"]].map(([value,label]) => <div key={value}><strong>{value}</strong><span>{label}</span></div>)}
    </section>
    <section className="section programmes-section"><div className="container">
      <div className="section-heading"><span>FIRST INTAKE</span><h2>Choose your learning path</h2><p>Focused programmes designed to take you from fundamentals to confident, applied skills.</p></div>
      <div className="programme-grid">{programmes.map((programme) => {
        const Icon = programme.icon;
        return <article className="programme-card" key={programme.slug}>
          <div className="programme-image" style={{backgroundImage:`url("${programme.image}")`}}><span><Icon /></span></div>
          <div className="programme-content"><h3>{programme.title}</h3><p>{programme.description}</p><div className="programme-meta"><span><Clock3 /> {programme.weeks} weeks</span><span>{programme.level}</span></div><Link to={`/courses/${programme.slug}`}>View programme <ChevronRight /></Link></div>
        </article>;
      })}</div>
    </div></section>
    <section className="why-section"><div className="container why-grid">
      <div><span className="eyebrow">WHY CHOOSE US</span><h2>Education that creates real capability.</h2><p>Learn in a supportive environment where concepts, projects and professional habits come together.</p><Link to="/apply" className="button light">Join the first intake <ArrowRight /></Link></div>
      <div className="benefit-grid">{["Practical, project-led learning","Expert and accessible instructors","Flexible online and on-site options","Recognized programme certification","Career and portfolio guidance"].map((benefit)=><span key={benefit}><CircleCheck />{benefit}</span>)}</div>
    </div></section>
    <section className="section impact-section"><div className="container"><div className="impact-copy"><span>OUR IMPACT</span><h2>Skills for today.<br />Confidence for tomorrow.</h2></div><div className="impact-stats"><div><strong>1,000+</strong><span>Learners target</span></div><div><strong>3</strong><span>Core programmes</span></div><div><strong>100%</strong><span>Practical focus</span></div></div></div></section>
  </Shell>;
}

function Courses() {
  return <Shell><section className="page-hero"><div className="container"><span>ACADEMY PROGRAMMES</span><h1>Courses built for momentum</h1><p>Explore focused, practical pathways for learners at the beginning of their technology journey.</p></div></section><section className="section"><div className="container programme-grid">{programmes.map((programme)=>{
    const Icon=programme.icon;
    return <article className="programme-card" key={programme.slug}><div className="programme-image" style={{backgroundImage:`url("${programme.image}")`}}><span><Icon /></span></div><div className="programme-content"><h3>{programme.title}</h3><p>{programme.description}</p><div className="programme-meta"><span><Clock3 /> {programme.weeks} weeks</span><span>{programme.level}</span></div><Link to={`/courses/${programme.slug}`}>View programme <ChevronRight /></Link></div></article>;
  })}</div></section></Shell>;
}

function CoursePage({slug}:{slug:string}) {
  const course=programmes.find(p=>p.slug===slug) ?? programmes[1];
  return <Shell><section className="course-hero" style={{backgroundImage:`linear-gradient(90deg,rgba(16,29,58,.96),rgba(16,29,58,.72)),url("${course.image}")`}}><div className="container"><span>ACADEMY COURSE</span><h1>{course.title}</h1><p>{course.description}</p><div className="course-facts"><span><Clock3 /> {course.weeks} weeks</span><span><BarChart3 /> {course.level}</span><span><Award /> Certificate included</span></div><Link to="/apply" className="button primary">Enroll now <ArrowRight /></Link></div></section>
    <section className="course-tabs"><div className="container"><b className="active">Overview</b><b>Curriculum</b><b>Projects</b><b>Certification</b></div></section>
    <section className="section course-detail"><div className="container"><div><span className="eyebrow">COURSE OUTCOME</span><h2>What you'll learn</h2>{["Core concepts and practical foundations","Modern tools and professional workflows","Hands-on projects and guided practice","Portfolio-ready applied work"].map(item=> <p className="check-row" key={item}><CircleCheck />{item}</p>)}</div><aside><b>Course highlights</b><p><CalendarDays /> {course.weeks} week programme</p><p><Clock3 /> 60 contact hours</p><p><Award /> Certificate included</p></aside></div></section>
  </Shell>;
}

function Apply() {
  const [submitted,setSubmitted]=useState(false);
  const [error,setError]=useState("");
  const [paymentError,setPaymentError]=useState("");
  const [paymentLoading,setPaymentLoading]=useState(false);
  const [applicationEmail,setApplicationEmail]=useState("");
  const startPayment=async()=>{
    setPaymentLoading(true);
    setPaymentError("");
    try {
      const response=await fetch("/api/paystack/initialize",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({email:applicationEmail,amount:35000,reference:`ACA-${Date.now()}`}),
      });
      const data=await response.json();
      if(!response.ok){throw new Error(data.error ?? "Unable to initialize payment");}
      if(data.authorization_url)window.location.assign(data.authorization_url);
      else throw new Error("Payment authorization URL was not returned.");
    } catch(paymentInitError) {
      setPaymentError(paymentInitError instanceof Error?paymentInitError.message:"Unable to initialize payment");
    } finally {
      setPaymentLoading(false);
    }
  };
  const submit=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    setError("");
    const data=new FormData(event.currentTarget);
    const application={
      fullName:String(data.get("fullName") ?? ""),
      email:String(data.get("email") ?? ""),
      phone:String(data.get("phone") ?? ""),
      course:"Web Development",
      status:"Submitted",
      createdAt:new Date().toISOString(),
    };
    setApplicationEmail(application.email);
    if (supabase) {
      const {data:course}=await supabase.from("academy_courses").select("id").eq("slug","web-development").maybeSingle();
      const {data:userData}=await supabase.auth.getUser();
      const {error:insertError}=await supabase.from("academy_applications").insert({
        applicant_id:userData.user?.id ?? null,
        full_name:String(application.fullName),
        email:String(application.email),
        phone:String(application.phone),
        course_id:course?.id,
      });
      if(insertError){setError(insertError.message);return;}
    } else {
      const applications=JSON.parse(localStorage.getItem("academy-applications") ?? "[]");
      localStorage.setItem("academy-applications",JSON.stringify([...applications,application]));
    }
    setSubmitted(true);
  };
  if(submitted) return <Shell><section className="success-state"><CircleCheck /><h1>Application received</h1><p>Your application is recorded. Continue to verified Paystack payment for admission processing.</p>{paymentError&&<p className="form-error">{paymentError}</p>}<button className="button primary" type="button" onClick={startPayment} disabled={paymentLoading}>{paymentLoading?"Opening Paystack...":"Proceed to payment"} <ArrowRight /></button></section></Shell>;
  return <Shell><section className="apply-page"><div className="container"><div className="apply-progress"><span className="active">1 Apply</span><i /><span>2 Pay</span><i /><span>3 Confirm</span></div><div className="apply-heading"><span>ADMISSIONS</span><h1>Apply for your course</h1><p>Take the first step towards a brighter future.</p></div><div className="application-layout"><form onSubmit={submit}><h2>Student information</h2><label>Full name *<input name="fullName" required /></label><label>Email address *<input name="email" type="email" required /></label><label>Phone number *<input name="phone" required /></label>{error&&<p className="form-error">{error}</p>}<button className="button primary" type="submit">Save & continue <ArrowRight /></button></form><aside><h2>Selected course</h2><div className="selected-course"><div className="course-thumb" /><div><b>Web Development</b><span>10 weeks · Beginner</span><strong>₦35,000</strong></div></div><p>Payment and confirmation are the next steps in the admissions journey.</p></aside></div></div></section></Shell>;
}

function GenericPage({title,copy}:{title:string;copy:string}) {
  return <Shell><section className="page-hero"><div className="container"><span>BARGAZAL TECH ACADEMY</span><h1>{title}</h1><p>{copy}</p></div></section><section className="section"><div className="container prose"><p>{copy}</p></div></section></Shell>;
}

function Login() {
  const [role,setRole]=useState("student");
  const [error,setError]=useState("");
  const signIn=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    setError("");
    const data=new FormData(event.currentTarget);
    if(!supabase){go(role==="admin"?"/dashboard/admin":role==="instructor"?"/dashboard/instructor":"/dashboard/student");return;}
    const {data:auth,error:authError}=await supabase.auth.signInWithPassword({email:String(data.get("email")),password:String(data.get("password"))});
    if(authError){setError(authError.message);return;}
    const {data:profile}=await supabase.from("academy_profiles").select("role").eq("id",auth.user.id).maybeSingle();
    const actualRole=(profile?.role as "student"|"instructor"|"admin"|undefined) ?? "student";
    if(actualRole!==role){setError(`This account does not have ${role} access.`);await supabase.auth.signOut();return;}
    go(`/dashboard/${actualRole}`);
  };
  return <div className="auth-layout"><div className="auth-visual"><Brand inverse /><div><span>ONE LEARNING COMMUNITY</span><h1>Build skills.<br />Build your future.</h1></div></div><main><Link to="/" className="auth-home">← Back to academy</Link><form onSubmit={signIn}><span>WELCOME BACK</span><h1>Sign in to Academy</h1><p>Continue to your learning workspace.</p><label>Email address<input name="email" type="email" required /></label><label>Password<input name="password" type="password" required /></label><label>Portal<select value={role} onChange={e=>setRole(e.target.value)}><option value="student">Student</option><option value="instructor">Instructor</option><option value="admin">Administrator</option></select></label>{error&&<p className="form-error">{error}</p>}<button className="button primary" type="submit">Sign in <ArrowRight /></button>{!supabaseConfigured&&<small className="demo-note">Supabase is not configured; demo portal routing is active.</small>}</form></main></div>;
}

function Portal({role}:{role:"student"|"instructor"|"admin"}) {
  const title=role==="student"?"Student dashboard":role==="instructor"?"Instructor workspace":"Academy administration";
  const nav=role==="student"?["Dashboard","My courses","Assessments","Certificates","Profile","Settings"]:role==="instructor"?["Dashboard","My courses","Students","Assessments","Attendance","Resources"]:["Dashboard","Applications","Students","Programmes","Instructors","Reports"];
  return <div className="portal"><aside><Brand /><nav>{nav.map((item,index)=><b className={index===0?"active":""} key={item}>{index===0?<LayoutDashboard />:index===1?<BookOpen />:index===2?<Users />:index===3?<BriefcaseBusiness />:<BarChart3 />}{item}</b>)}</nav><Link to="/login" className="portal-signout">Sign out</Link></aside><main><header><div className="portal-search"><Search /><input placeholder="Search..." /></div><Bell /><div className="portal-avatar">{role==="student"?"AY":role==="instructor"?"IN":"BA"}</div><span><b>{role==="student"?"Ahmed Yusuf":role==="instructor"?"Instructor":"Academy Admin"}</b><small>{role}</small></span></header>
    <section className="portal-content"><div className="portal-heading"><div><span>{role.toUpperCase()} PORTAL</span><h1>{title}</h1><p>{role==="student"?"Keep learning. You're on track!":"Manage academy operations and learning activity."}</p></div>{role==="student"&&<div className="overall-progress"><span>Overall progress <b>68%</b></span><i><b /></i></div>}</div>
      <div className="portal-stats">{(role==="student"?["Enrolled courses|3","Completed modules|8 / 24","Certificates|0"]:role==="instructor"?["Active students|64","Classes|3","Assessments|12"]:["Applications|37","Students|248","Programmes|3"]).map(value=>{const [label,count]=value.split("|");return <div key={label}><span>{label}</span><strong>{count}</strong></div>})}</div>
      {role==="student"?<><h2>My courses <Link to="/courses">View all</Link></h2><div className="dashboard-courses">{programmes.map((course,index)=><article key={course.slug}><div style={{backgroundImage:`url("${course.image}")`}}/><div><h3>{course.title}</h3><p>{index===2?"Not started":"In progress"}</p><Link to={`/courses/${course.slug}`}>{index===2?"Start course":"Continue learning"} <ArrowRight /></Link></div></article>)}</div></>:<div className="activity-panel"><h2>{role==="admin"?"Recent applications":"Upcoming classes"}</h2>{["Web Development","Computer Basics","Cybersecurity Fundamentals"].map((item,index)=><p key={item}><span>0{index+1}</span><b>{item}</b><small>{["09:00","12:00","15:00"][index]}</small></p>)}</div>}
    </section>
  </main></div>;
}

function PaymentCallback() {
  const [result,setResult]=useState<{status?:string;reference?:string}|null>(null);
  const [error,setError]=useState("");
  useEffect(()=>{
    const reference=new URLSearchParams(location.search).get("reference");
    if(!reference){setError("No payment reference was provided.");return;}
    fetch(`/api/paystack/verify?reference=${encodeURIComponent(reference)}`).then(async response=>{
      const data=await response.json();
      if(!response.ok)throw new Error(data.error ?? "Unable to verify payment");
      setResult(data);
    }).catch(error=>setError(error instanceof Error?error.message:"Unable to verify payment"));
  },[]);
  return <Shell><section className="success-state">{result?.status==="success"?<CircleCheck />:<LockKeyhole />}<h1>{result?.status==="success"?"Payment verified":"Payment status"}</h1>{error&&<p className="form-error">{error}</p>}<p>{result?.reference?`Reference: ${result.reference}`:"Waiting for verification..."}</p><Link to="/dashboard/student" className="button primary">Open student portal</Link></section></Shell>;
}

function App() {
  const path=usePath();
  if(path==="/")return <Home />;
  if(path==="/courses")return <Courses />;
  if(path.startsWith("/courses/"))return <CoursePage slug={path.split("/").pop()??""} />;
  if(path==="/apply")return <Apply />;
  if(path==="/payment/callback")return <PaymentCallback />;
  if(path==="/login")return <Login />;
  if(path==="/dashboard/student")return <Portal role="student" />;
  if(path==="/dashboard/instructor")return <Portal role="instructor" />;
  if(path==="/dashboard/admin")return <Portal role="admin" />;
  const pages:Record<string,[string,string]>={"/about":["About the Academy","A practical technology education division of Bargazal and Sons Tech Solutions."],"/resources":["Resources","Learning guidance and Academy updates."],"/contact":["Contact","Get in touch with the Academy team."]};
  if(pages[path])return <GenericPage title={pages[path][0]} copy={pages[path][1]} />;
  return <GenericPage title="Page not found" copy="The page you requested does not exist." />;
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
