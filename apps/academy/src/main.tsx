import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft, ArrowRight, Award, Bell, BookOpen, CalendarDays, Check,
  ChevronRight, CircleCheck, Clock3, Code2, CreditCard, GraduationCap,
  LayoutDashboard, LockKeyhole, Menu, Monitor, Search, Settings, ShieldCheck,
  Users, Video, X,
} from "lucide-react";
import "./styles.css";
import "./learning.css";
import { supabase, supabaseConfigured } from "./supabase";
import { getAcademyAuthRedirectUrl, getAcademyNextPath } from "./auth-flow";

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

type AcademyCourse = {
  id: string;
  slug: string;
  title: string;
  description: string;
  duration_weeks: number;
  fee_minor: number;
};

function fallbackCourses(): AcademyCourse[] {
  return programmes.map(programme => ({
    id: programme.slug,
    slug: programme.slug,
    title: programme.title,
    description: programme.description,
    duration_weeks: programme.weeks,
    fee_minor: 0,
  }));
}

function coursePresentation(course: AcademyCourse): Programme {
  const knownProgramme = programmes.find(programme => programme.slug === course.slug);
  return {
    slug: course.slug,
    title: course.title,
    shortTitle: knownProgramme?.shortTitle ?? course.title,
    description: course.description,
    weeks: course.duration_weeks,
    level: knownProgramme?.level ?? "All levels",
    tone: knownProgramme?.tone ?? "blue",
    icon: knownProgramme?.icon ?? BookOpen,
  };
}

function usePublishedCourses() {
  const [courses, setCourses] = useState<AcademyCourse[]>(supabase ? [] : fallbackCourses());
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState("");

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let active = true;
    const load = async () => {
      const { data, error: queryError } = await client.from("academy_courses")
        .select("id,slug,title,description,duration_weeks,fee_minor")
        .eq("is_published", true)
        .order("title");
      if (queryError) throw queryError;
      if (active) setCourses((data ?? []) as AcademyCourse[]);
    };
    void load()
      .catch(reason => {
        if (active) {
          setCourses([]);
          setError(errorMessage(reason, "Unable to load Academy courses."));
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return { courses, loading, error };
}

function go(path: string) {
  history.pushState({}, "", path);
  dispatchEvent(new PopStateEvent("popstate"));
  scrollTo({ top: 0 });
}

function errorMessage(error: unknown, fallback: string) {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") {
    return error.message;
  }
  return fallback;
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
  const [newsletterEmail,setNewsletterEmail]=useState("");
  const [newsletterLink,setNewsletterLink]=useState("");
  const subscribe=(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    const link=`mailto:contact@bargazal.com?subject=${encodeURIComponent("Bargazal Tech Academy email updates")}&body=${encodeURIComponent(`Please add ${newsletterEmail.trim()} to the Academy email updates list.`)}`;
    setNewsletterLink(link);
    location.href=link;
  };
  return <footer className="site-footer"><div className="footer-inner">
    <div className="footer-brand"><Brand inverse /><p>Practical technology education for ambitious learners.</p></div>
    <div><b>Academy</b><Link to="/courses">Courses</Link><Link to="/apply">Admissions</Link><Link to="/about">About us</Link></div>
    <div><b>Resources</b><Link to="/resources">Articles</Link><Link to="/contact">Support</Link><Link to="/login">Student portal</Link></div>
    <div className="newsletter"><b>Stay in the loop</b><p>Request course updates by email.</p><form onSubmit={subscribe}><div><input aria-label="Email address" type="email" placeholder="Email address" value={newsletterEmail} onChange={event=>setNewsletterEmail(event.target.value)} required /><button type="submit" aria-label="Request email updates"><ArrowRight /></button></div></form>{newsletterLink&&<small>Your email app should open. <a href={newsletterLink}>Open the request if it did not.</a></small>}</div>
  </div><div className="footer-bottom"><span>© {new Date().getFullYear()} Bargazal and Sons Tech Solutions</span><span>Privacy · Terms</span></div></footer>;
}

function Shell({ children, transparentHeader = false }: { children: React.ReactNode; transparentHeader?: boolean }) {
  return <><Header transparent={transparentHeader} /><main>{children}</main><Footer /></>;
}

function CourseVisual({ course, large = false }: { course: Programme; large?: boolean }) {
  const Icon = course.icon;
  return <div className={`course-visual ${course.tone} ${large ? "large" : ""}`}><div className="visual-grid" /><Icon size={large ? 64 : 38} /></div>;
}

function CourseCards({ courses }: { courses: AcademyCourse[] }) {
  return <div className="programme-grid">{courses.map(course => {
    const presentation = coursePresentation(course);
    return <article className="programme-card" key={course.id}>
      <CourseVisual course={presentation} />
      <div className="programme-content">
        <h3>{course.title}</h3>
        <p>{course.description}</p>
        <div className="programme-meta">
          <span><Clock3 /> {course.duration_weeks} weeks</span>
          <span>{presentation.level}</span>
        </div>
        <Link to={`/courses/${course.slug}`}>View programme <ChevronRight /></Link>
      </div>
    </article>;
  })}</div>;
}

function Home() {
  const { courses, loading: coursesLoading, error: coursesError } = usePublishedCourses();
  return <Shell transparentHeader>
    <section className="hero"><div className="hero-art"><div className="hero-code"><span /><span /><span /><i /><i /><i /></div></div><div className="hero-overlay" />
      <div className="hero-inner"><div className="hero-copy"><div className="hero-kicker"><span /> Learn • Build • Grow</div><h1>Build in-demand skills.<br /><em>Shape your future.</em></h1><p>Practical, mentor-led technology training built around real projects and the skills modern teams need.</p><div className="hero-actions"><Link to="/apply" className="button primary">Start learning <ArrowRight /></Link><Link to="/courses" className="button secondary">Explore courses</Link></div></div></div>
    </section>
    <section className="trust-bar" aria-label="Academy highlights">{[["1,000+", "Learners target"], ["4.9/5", "Learner experience"], ["100%", "Hands-on learning"], ["Career", "Ready pathways"]].map(([value,label]) => <div key={value}><strong>{value}</strong><span>{label}</span></div>)}</section>
    <section className="section programmes-section"><div className="container"><div className="section-heading"><span>FIRST INTAKE</span><h2>Choose your learning path</h2><p>Focused programmes designed to take you from fundamentals to confident, applied skills.</p></div>{coursesError?<p className="form-error">{coursesError}</p>:coursesLoading?<p>Loading courses...</p>:courses.length?<CourseCards courses={courses}/>:<p>No courses are currently available.</p>}</div></section>
    <section className="why-section"><div className="container why-grid"><div><span className="eyebrow">WHY CHOOSE US</span><h2>Education that creates real capability.</h2><p>Learn in a supportive environment where concepts, projects and professional habits come together.</p><Link to="/apply" className="button light">Join the first intake <ArrowRight /></Link></div><div className="benefit-grid">{["Practical, project-led learning","Expert and accessible instructors","Flexible online and on-site options","Recognized programme certification","Career and portfolio guidance"].map((benefit)=><span key={benefit}><CircleCheck />{benefit}</span>)}</div></div></section>
  </Shell>;
}

function Courses() {
  const { courses, loading, error } = usePublishedCourses();
  return <Shell>
    <section className="page-hero"><div className="container"><span>ACADEMY PROGRAMMES</span><h1>Courses built for momentum</h1><p>Explore focused, practical pathways for learners at the beginning of their technology journey.</p></div></section>
    <section className="section"><div className="container">
      {error?<p className="form-error">{error}</p>:loading?<p>Loading courses...</p>:courses.length?<CourseCards courses={courses}/>:<p>No courses are currently available.</p>}
    </div></section>
  </Shell>;
}

function CoursePage({slug}:{slug:string}) {
  const { courses, loading, error } = usePublishedCourses();
  const course = courses.find(item => item.slug === slug);
  if (loading) return <Shell><section className="success-state"><p>Loading course details...</p></section></Shell>;
  if (error || !course) return <Shell><section className="success-state">
    <h1>{error ? "Courses unavailable" : "Course not found"}</h1>
    {error&&<p className="form-error">{error}</p>}
    {!error&&<p>This course is unpublished or no longer available.</p>}
    <Link to="/courses" className="button primary">Browse courses</Link>
  </section></Shell>;
  const presentation = coursePresentation(course);
  return <Shell><section className={`course-hero ${presentation.tone}`}><div className="container"><span>ACADEMY COURSE</span><h1>{course.title}</h1><p>{course.description}</p><div className="course-facts"><span><Clock3 /> {course.duration_weeks} weeks</span><span><Award /> Certificate included</span></div><Link to={`/apply?course=${course.slug}`} className="button primary">Enroll now <ArrowRight /></Link></div></section><section className="section course-detail"><div className="container"><div><span className="eyebrow">COURSE OUTCOME</span><h2>What you'll learn</h2>{["Core concepts and practical foundations","Modern tools and professional workflows","Hands-on projects and guided practice","Portfolio-ready applied work"].map(item=> <p className="check-row" key={item}><CircleCheck />{item}</p>)}</div><aside><b>Course highlights</b><p><CalendarDays /> {course.duration_weeks} week programme</p><p><Clock3 /> 60 contact hours</p><p><Award /> Certificate included</p></aside></div></section></Shell>;
}

function Apply() {
  type CohortOption={id:string;name:string;starts_on:string};
  const [submitted,setSubmitted]=useState(false);
  const [error,setError]=useState("");
  const [cohortWarning,setCohortWarning]=useState("");
  const [paymentError,setPaymentError]=useState("");
  const [paymentLoading,setPaymentLoading]=useState(false);
  const [applicationLoading,setApplicationLoading]=useState(false);
  const [applicationId,setApplicationId]=useState("");
  const [signedInEmail,setSignedInEmail]=useState("");
  const [signedInRole,setSignedInRole]=useState<"student"|"instructor"|"admin"|null>(null);
  const courseSlug=new URLSearchParams(location.search).get("course")??"web-development";
  const [course,setCourse]=useState<AcademyCourse|null>(null);
  const [courseFee,setCourseFee]=useState<number|null>(null);
  const [courseId,setCourseId]=useState("");
  const [cohorts,setCohorts]=useState<CohortOption[]>([]);
  const [cohortId,setCohortId]=useState("");
  const [cohortSupportAvailable,setCohortSupportAvailable]=useState(false);
  const selectedCourse=course?coursePresentation(course):programmes.find(programme=>programme.slug===courseSlug)??{
    slug:courseSlug,title:"Selected course",shortTitle:"Selected course",description:"",weeks:0,level:"",tone:"blue",icon:BookOpen,
  };
  useEffect(()=>{
    const client=supabase;
    let active=true;
    setCohorts([]);
    setCohortId("");
    setCohortSupportAvailable(false);
    const load=async()=>{
      if(!client)throw new Error("Academy applications require the configured Academy account and database.");
      const {data:course,error:courseError}=await client.from("academy_courses")
        .select("id,slug,title,description,duration_weeks,fee_minor")
        .eq("slug",courseSlug)
        .eq("is_published",true)
        .maybeSingle();
      if(courseError)throw courseError;
      if(!course)throw new Error("This course is unpublished or no longer available for applications.");
      if(!active)return;
      setCourse(course as AcademyCourse);
      setCourseId(course.id);
      setCourseFee(course.fee_minor);
      setError("");

      const {data:cohortData,error:cohortError}=await client.from("academy_cohorts")
        .select("id,name,starts_on")
        .eq("course_id",course.id)
        .eq("status","open")
        .order("starts_on");
      if(!active)return;
      if(cohortError){
        setCohorts([]);
        setCohortSupportAvailable(false);
        setCohortWarning(`Intake selection is unavailable: ${cohortError.message}`);
      }else{
        setCohorts((cohortData??[]) as CohortOption[]);
        setCohortSupportAvailable(true);
        setCohortWarning("");
      }
      const {data:authData,error:authError}=await client.auth.getSession();
      if(authError)throw authError;
      if(!active)return;
      setCohortId("");
      const user=authData.session?.user;
      let academyRole:"student"|"instructor"|"admin"|null=null;
      if(user){
        const {data:roleData,error:roleError}=await client.from("academy_user_roles")
          .select("role")
          .eq("user_id",user.id)
          .maybeSingle();
        if(roleError)throw roleError;
        academyRole=(roleData?.role as "student"|"instructor"|"admin"|undefined)??null;
      }
      if(!active)return;
      setSignedInEmail(user?.email??"");
      setSignedInRole(academyRole);
    };
    setError("");
    setCohortWarning("");
    setCourse(null);
    setCourseId("");
    setCourseFee(null);
    setSignedInEmail("");
    setSignedInRole(null);
    void load().catch(e=>{if(active)setError(errorMessage(e,"Unable to load application options."));});
    return ()=>{active=false;};
  },[courseSlug]);
  const startPayment=async()=>{
    setPaymentLoading(true); setPaymentError("");
    try {
      const {data:authData,error:authError}=await supabase?.auth.getSession()??{data:{session:null},error:null};
      if(authError)throw authError;
      if(!authData.session)throw new Error("Sign in again before continuing to payment.");
      const response=await fetch("/api/paystack/initialize",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${authData.session.access_token}`},body:JSON.stringify({applicationId})});
      if(!response.headers.get("content-type")?.includes("application/json")){
        throw new Error("Payment service is not available on this deployment. Please contact the Academy.");
      }
      const data=await response.json();
      if(!response.ok) throw new Error(data.error ?? "Unable to initialize payment");
      if(data.authorization_url) window.location.assign(data.authorization_url); else throw new Error("Payment authorization URL was not returned.");
    } catch(e) { setPaymentError(e instanceof Error ? e.message : "Unable to initialize payment"); } finally { setPaymentLoading(false); }
  };
  const submit=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    setError("");
    const formData=new FormData(event.currentTarget);
    if(!supabase){setError("Academy applications require the configured Academy account and database.");return;}
    if(courseFee===null){setError("Course pricing is still loading. Please try again.");return;}
    setApplicationLoading(true);
    try{
      const {data:sessionData,error:sessionError}=await supabase.auth.getSession();
      if(sessionError)throw sessionError;
      if(!sessionData.session){
        go(`/login?next=${encodeURIComponent(location.pathname+location.search)}`);
        return;
      }
      if(signedInRole!=="student"){
        throw new Error(signedInRole
          ? "Only student accounts can submit course applications. Sign in with a student account."
          : "This account has no Academy role. Contact an Academy administrator.");
      }
      const {data:authData,error:authError}=await supabase.auth.getUser();
      if(authError)throw authError;
      if(!authData.user){
        go(`/login?next=${encodeURIComponent(location.pathname+location.search)}`);
        return;
      }
      if(!courseId)throw new Error("Course details are unavailable. Reload the page and try again.");
      const id=crypto.randomUUID();
      const {error:insertError}=await supabase.from("academy_applications").insert({
        id,
        applicant_id:authData.user.id,
        full_name:String(formData.get("fullName")??""),
        email:authData.user.email??String(formData.get("email")??""),
        phone:String(formData.get("phone")??""),
        course_id:courseId,
        ...(cohortSupportAvailable?{cohort_id:String(formData.get("cohortId")??"")||null}:{}),
      });
      if(insertError)throw insertError;
      setApplicationId(id);
      setSubmitted(true);
    }catch(reason){
      setError(errorMessage(reason,"Unable to submit your application. Please try again."));
    }finally{
      setApplicationLoading(false);
    }
  };
  if(submitted)return <Shell><section className="success-state"><CircleCheck /><h1>Application received</h1><p>Your application is recorded. Continue to secure Paystack checkout for the course fee of ₦{((courseFee??0)/100).toLocaleString()}.</p>{paymentError&&<p className="form-error">{paymentError}</p>}<button className="button primary" type="button" onClick={startPayment} disabled={paymentLoading}>{paymentLoading?"Opening Paystack...":"Proceed to payment"} <ArrowRight /></button></section></Shell>;
  return <Shell><section className="apply-page"><div className="container"><div className="apply-progress"><span className="active">1 Apply</span><i /><span>2 Pay</span><i /><span>3 Confirm</span></div><div className="apply-heading"><span>ADMISSIONS</span><h1>Apply for your course</h1><p>Take the first step towards a brighter future.</p></div><div className="application-layout"><form onSubmit={submit}><h2>Student information</h2><label>Full name *<input name="fullName" autoComplete="name" required /></label><label>Academy account email *<input name="email" type="email" autoComplete="email" value={signedInEmail} readOnly required /></label><label>Phone number *<input name="phone" type="tel" autoComplete="tel" required /></label><label>Intake<select name="cohortId" value={cohortId} onChange={event=>setCohortId(event.target.value)}><option value="">Assign me to the next available intake</option>{cohorts.map(cohort=><option key={cohort.id} value={cohort.id}>{cohort.name} · Starts {new Date(`${cohort.starts_on}T00:00:00`).toLocaleDateString()}</option>)}</select></label>{cohortWarning&&<p className="form-error">{cohortWarning} You can still submit without selecting an intake.</p>}  {!cohorts.length&&courseId&&!cohortWarning&&<small>No open intakes yet. Admissions can assign your cohort after review.</small>}{signedInEmail&&signedInRole&&signedInRole!=="student"&&<p className="form-error">This account has {signedInRole} access. Only student accounts can submit applications.</p>}{signedInEmail&&!signedInRole&&<p className="form-error">This account has no Academy role. Contact an Academy administrator.</p>}{error&&<p className="form-error">{error}</p>}{supabase&&!signedInEmail&&<p><Link to={`/login?next=${encodeURIComponent(location.pathname+location.search)}`}>Sign in</Link> with your Academy account to apply.</p>}<button className="button primary" type="submit" disabled={!supabase||courseFee===null||!signedInEmail||signedInRole!=="student"||applicationLoading}>{applicationLoading?"Saving...":"Save & continue"} <ArrowRight /></button></form><aside><h2>Selected course</h2><div className="selected-course"><CourseVisual course={selectedCourse} /><div><b>{selectedCourse.title}</b><span>{selectedCourse.weeks} weeks · {selectedCourse.level}</span><strong>{courseFee===null?"Loading fee...":`₦${(courseFee/100).toLocaleString()}`}</strong></div></div><p>Payment and confirmation are the next steps in the admissions journey.</p></aside></div></div></section></Shell>;
}

function Login() {
  const [role,setRole]=useState("student");
  const [error,setError]=useState("");
  const [submitting,setSubmitting]=useState(false);
  const nextPath=getAcademyNextPath(location.search,location.origin,"");
  const registerNextPath=nextPath||"/apply";
  const signIn=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault(); setError("");
    const data=new FormData(event.currentTarget);
    if(!supabase){go(`/dashboard/${role}`);return;}
    setSubmitting(true);
    let authenticated=false;
    try{
      const {data:auth,error:authError}=await supabase.auth.signInWithPassword({email:String(data.get("email")),password:String(data.get("password"))});
      if(authError)throw authError;
      authenticated=true;
      const {data:profile,error:roleError}=await supabase.from("academy_user_roles").select("role").eq("user_id",auth.user.id).maybeSingle();
      if(roleError)throw roleError;
      const actualRole=(profile?.role as "student"|"instructor"|"admin"|undefined);
      if(!actualRole)throw new Error("This account has no Academy role. Contact an Academy administrator.");
      if(actualRole!==role)throw new Error(`This account does not have ${role} access.`);
      go(nextPath||`/dashboard/${actualRole}`);
    }catch(reason){
      setError(errorMessage(reason,"Unable to sign in. Please try again."));
      if(authenticated){
        const {error:signOutError}=await supabase.auth.signOut();
        if(signOutError)setError(previous=>`${previous} Sign-out also failed: ${signOutError.message}`);
      }
    }finally{
      setSubmitting(false);
    }
  };
  return <div className="auth-layout"><div className="auth-visual"><Brand inverse /><div><span>ONE LEARNING COMMUNITY</span><h1>Build skills.<br />Build your future.</h1></div></div><main><Link to="/" className="auth-home">← Back to academy</Link><form onSubmit={signIn}><span>WELCOME BACK</span><h1>Sign in to Academy</h1><p>Continue to your learning workspace.</p><label>Email address<input name="email" type="email" autoComplete="email" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" required /></label><label>Portal<select value={role} onChange={e=>setRole(e.target.value)}><option value="student">Student</option><option value="instructor">Instructor</option><option value="admin">Administrator</option></select></label>{error&&<p className="form-error">{error}</p>}<button className="button primary" type="submit" disabled={submitting}>{submitting?"Signing in...":"Sign in"} <ArrowRight /></button>{!supabaseConfigured&&<small className="demo-note">Supabase is not configured; portal preview only. Authentication and payments are disabled.</small>}<small className="demo-note">New to the Academy? <Link to={`/register?next=${encodeURIComponent(registerNextPath)}`}>Create an account</Link></small></form></main></div>;
}

function AuthCallback() {
  const [error,setError]=useState("");
  const started=useRef(false);
  const nextPath=getAcademyNextPath(location.search,location.origin);
  useEffect(()=>{
    if(started.current)return;
    started.current=true;
    const completeConfirmation=async()=>{
      try{
        if(!supabase)throw new Error("Email confirmation is unavailable until the Academy database is configured.");
        const params=new URLSearchParams(location.search);
        const callbackError=params.get("error_description");
        if(callbackError)throw new Error(callbackError);
        const tokenHash=params.get("token_hash");
        if(tokenHash){
          if(params.get("type")!=="signup")throw new Error("This is not a valid Academy signup confirmation link.");
          const {data,error:verifyError}=await supabase.auth.verifyOtp({token_hash:tokenHash,type:"signup"});
          if(verifyError)throw verifyError;
          if(!data.user)throw new Error("The confirmation link was accepted, but no Academy account was returned.");
        }else{
          const {data,error:sessionError}=await supabase.auth.getSession();
          if(sessionError)throw sessionError;
          if(!data.session)throw new Error("This confirmation link is invalid or expired. Request a new confirmation email.");
        }
        go(nextPath);
      }catch(reason){
        setError(errorMessage(reason,"Unable to confirm your email. Request a new confirmation email and try again."));
      }
    };
    void completeConfirmation();
  },[nextPath]);
  return <div className="auth-layout"><div className="auth-visual"><Brand inverse /><div><span>EMAIL CONFIRMATION</span><h1>Almost there.</h1></div></div><main><Link to="/" className="auth-home">← Back to academy</Link><section><span>EMAIL CONFIRMATION</span><h1>{error?"Confirmation link unavailable":"Confirming your email"}</h1>{error?<><p className="form-error">{error}</p><Link to="/register" className="button primary">Return to registration <ArrowRight /></Link></>:<p>Please wait while we finish verifying your account.</p>}</section></main></div>;
}

function Register() {
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [submitting,setSubmitting]=useState(false);
  const [verificationEmail,setVerificationEmail]=useState("");
  const [verificationCode,setVerificationCode]=useState("");
  const [verifying,setVerifying]=useState(false);
  const [resending,setResending]=useState(false);
  const nextPath=getAcademyNextPath(location.search,location.origin);
  const emailRedirectTo=getAcademyAuthRedirectUrl(location.origin,location.search);
  const verifySignupCode=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();setError("");setNotice("");
    if(!supabase){setError("Email verification is unavailable until the Academy database is configured.");return;}
    const token=verificationCode.trim();
    if(!/^\d{6,8}$/.test(token)){setError("Enter the 6–8 digit code from your email.");return;}
    setVerifying(true);
    try{
      const {data:result,error:verifyError}=await supabase.auth.verifyOtp({
        email:verificationEmail,
        token,
        type:"email",
      });
      if(verifyError)throw verifyError;
      if(!result.user)throw new Error("The verification code was accepted, but no Academy account was returned.");
      if(!result.session){
        go(`/login?next=${encodeURIComponent(nextPath)}`);
        return;
      }
      go(nextPath);
    }catch(reason){
      setError(errorMessage(reason,"Unable to verify the code. Check it and try again."));
    }finally{
      setVerifying(false);
    }
  };
  const resendSignupCode=async()=>{
    setError("");setNotice("");
    if(!supabase){setError("Email verification is unavailable until the Academy database is configured.");return;}
    setResending(true);
    try{
      const {error:resendError}=await supabase.auth.resend({
        type:"signup",
        email:verificationEmail,
        options:{emailRedirectTo},
      });
      if(resendError)throw resendError;
      setVerificationCode("");
      setNotice("A new confirmation email was requested. Check your inbox and spam folder for a code or link.");
    }catch(reason){
      setError(errorMessage(reason,"Unable to resend the verification code. Please try again."));
    }finally{
      setResending(false);
    }
  };
  const register=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();setError("");setNotice("");
    if(!supabase){setError("Account registration is unavailable until the Academy database is configured.");return;}
    const data=new FormData(event.currentTarget);
    const email=String(data.get("email")).trim();
    setSubmitting(true);
    try{
      const {data:result,error:registerError}=await supabase.auth.signUp({
        email,
        password:String(data.get("password")),
        options:{
          data:{full_name:String(data.get("fullName")),phone:String(data.get("phone"))},
          emailRedirectTo,
        },
      });
      if(registerError){
        if(!/already registered|already exists/i.test(registerError.message))throw registerError;
        const {error:resendError}=await supabase.auth.resend({
          type:"signup",
          email,
          options:{emailRedirectTo},
        });
        if(resendError)throw resendError;
        setVerificationEmail(email);
        setNotice("If this account still needs verification, a confirmation email was requested. Check your inbox for a code or link. If it is already verified, sign in instead.");
        return;
      }
      if(result.user?.identities?.length===0){
        const {error:resendError}=await supabase.auth.resend({
          type:"signup",
          email,
          options:{emailRedirectTo},
        });
        if(resendError)throw resendError;
        setVerificationEmail(email);
        setNotice("If this account still needs verification, a confirmation email was requested. Check your inbox for a code or link. If it is already verified, sign in instead.");
        return;
      }
      if(result.session){
        const {error:signOutError}=await supabase.auth.signOut();
        if(signOutError)throw signOutError;
        throw new Error("No confirmation email was sent because email confirmation is disabled. Enable it in Lovable and use an unverified email to test.");
      }
      setVerificationEmail(email);
      setVerificationCode("");
      setNotice("Check your inbox for a confirmation code or link. Enter the code below, or open the link to continue.");
    }catch(reason){
      setError(errorMessage(reason,"Unable to create your Academy account. Please try again."));
    }finally{
      setSubmitting(false);
    }
  };
  if(verificationEmail)return <div className="auth-layout"><div className="auth-visual"><Brand inverse /><div><span>VERIFY YOUR EMAIL</span><h1>One quick step<br />to get started.</h1></div></div><main><Link to="/" className="auth-home">← Back to academy</Link><form onSubmit={verifySignupCode}><span>EMAIL VERIFICATION</span><h1>Check your email</h1><p>Look for a confirmation code or link sent to <b>{verificationEmail}</b>. Enter the code here, or open the link to continue.</p><label>Verification code<input name="verificationCode" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" minLength={6} maxLength={8} value={verificationCode} onChange={event=>setVerificationCode(event.target.value.replace(/\D/g,"").slice(0,8))} required /></label>{error&&<p className="form-error">{error}</p>}{notice&&<p className="success-text">{notice}</p>}<button className="button primary" type="submit" disabled={verifying}>{verifying?"Verifying...":"Verify and continue"} <ArrowRight /></button><button className="button secondary" type="button" onClick={()=>void resendSignupCode()} disabled={resending}>{resending?"Sending email...":"Resend confirmation email"}</button><button className="button secondary" type="button" onClick={()=>{setVerificationEmail("");setVerificationCode("");setNotice("");setError("");}}>Use a different email</button><small className="demo-note">Already verified? <Link to={`/login?next=${encodeURIComponent(nextPath)}`}>Sign in</Link></small></form></main></div>;
  return <div className="auth-layout"><div className="auth-visual"><Brand inverse /><div><span>START LEARNING</span><h1>Your next skill<br />starts here.</h1></div></div><main><Link to="/" className="auth-home">← Back to academy</Link><form onSubmit={register}><span>CREATE ACCOUNT</span><h1>Join the Academy</h1><p>Create a student account to submit an application and track your learning.</p><label>Full name<input name="fullName" autoComplete="name" required /></label><label>Email address<input name="email" type="email" autoComplete="email" required /></label><label>Phone number<input name="phone" type="tel" autoComplete="tel" required /></label><label>Password<input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>{error&&<p className="form-error">{error}</p>}{notice&&<p className="success-text">{notice}</p>}<button className="button primary" type="submit" disabled={submitting}>{submitting?"Creating account...":"Create account"} <ArrowRight /></button><small className="demo-note">Already registered? <Link to={`/login?next=${encodeURIComponent(nextPath)}`}>Sign in</Link></small></form></main></div>;
}

const roleNav = {
  student: [["Dashboard","dashboard"],["My Courses","courses"],["Assessments","assessments"],["Certificates","certificates"],["Payments","payments"],["Profile","profile"]],
  instructor: [["Dashboard","dashboard"],["My Classes","classes"],["Content Manager","content"],["Gradebook","gradebook"],["Attendance","attendance"]],
  admin: [["Dashboard","dashboard"],["Users & Roles","users"],["Applications","applications"],["Students","students"],["Instructors","instructors"],["Courses & Cohorts","courses"],["Payments","payments"],["Certificates","certificates"]],
};

function NotificationCenter({role,onNavigate}:{role:"student"|"instructor"|"admin";onNavigate:(section:string)=>void}) {
  const [open,setOpen]=useState(false);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [message,setMessage]=useState("");
  const [destination,setDestination]=useState("");

  const loadNotifications=async()=>{
    setError("");setMessage("");setDestination("");setLoading(true);
    try{
      if(!supabase)throw new Error("Academy notifications require the configured database.");
      const {data:authData,error:authError}=await supabase.auth.getUser();
      if(authError)throw authError;
      if(!authData.user)throw new Error("Sign in to view Academy notifications.");
      if(role==="student"){
        const {count,error:queryError}=await supabase.from("academy_applications")
          .select("id",{count:"exact",head:true})
          .eq("applicant_id",authData.user.id)
          .neq("status","rejected")
          .in("payment_status",["not_started","pending","failed"]);
        if(queryError)throw queryError;
        if(count){setMessage(`${count} application payment${count===1?"":"s"} need action.`);setDestination("payments");}
      }else if(role==="admin"){
        const {count,error:queryError}=await supabase.from("academy_applications")
          .select("id",{count:"exact",head:true})
          .in("status",["submitted","under_review"]);
        if(queryError)throw queryError;
        if(count){setMessage(`${count} application${count===1?"":"s"} await review.`);setDestination("applications");}
      }else{
        const {data:assignments,error:assignmentError}=await supabase.from("academy_course_instructors")
          .select("course_id")
          .eq("instructor_id",authData.user.id);
        if(assignmentError)throw assignmentError;
        const courseIds=(assignments??[]).map(assignment=>assignment.course_id);
        if(courseIds.length){
          const {data:assessments,error:assessmentError}=await supabase.from("academy_assessments")
            .select("id")
            .in("course_id",courseIds);
          if(assessmentError)throw assessmentError;
          const assessmentIds=(assessments??[]).map(assessment=>assessment.id);
          if(assessmentIds.length){
            const {count,error:submissionError}=await supabase.from("academy_assessment_submissions")
              .select("id",{count:"exact",head:true})
              .in("assessment_id",assessmentIds)
              .is("score",null);
            if(submissionError)throw submissionError;
            if(count){setMessage(`${count} submission${count===1?"":"s"} need grading.`);setDestination("gradebook");}
          }
        }
      }
    }catch(reason){
      setError(errorMessage(reason,"Unable to load Academy notifications."));
    }finally{
      setLoading(false);
    }
  };

  const toggle=()=>{
    const nextOpen=!open;
    setOpen(nextOpen);
    if(nextOpen)void loadNotifications();
  };
  return <div className="notification-center"><button className="notification-toggle" type="button" aria-label="Notifications" aria-expanded={open} onClick={toggle}><Bell/></button>{open&&<div className="notification-panel" role="region" aria-label="Academy notifications">{loading?<p>Checking for updates...</p>:error?<p className="form-error">{error}</p>:message?<><p>{message}</p><button className="button secondary" onClick={()=>{setOpen(false);onNavigate(destination);}}>Open</button></>:<p>You&apos;re all caught up.</p>}</div>}</div>;
}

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
  const pageMatches=nav.filter(([label])=>label.toLowerCase().includes(query.trim().toLowerCase()));
  if(!authorized)return <div className="success-state">{accessError?<><p className="form-error">{accessError}</p><button className="button secondary" onClick={()=>location.reload()}>Retry</button></>:<p>Checking Academy access...</p>}</div>;
  const initials=title.split(/\s+/).map(part=>part[0]).join("").slice(0,2).toUpperCase();
  return <div className="portal"><aside><Brand /><nav>{nav.map(([label,key])=><button className={section===key?"active":""} key={key} onClick={()=>goSection(key)}>{key==="dashboard"?<LayoutDashboard/>:key==="courses"?<BookOpen/>:key==="users"||key==="students"||key==="classes"?<Users/>:key==="payments"?<CreditCard/>:<CalendarDays/>}<span>{label}</span></button>)}</nav><button className="portal-signout" onClick={async()=>{if(supabase){const {error}=await supabase.auth.signOut();if(error){setPortalError(error.message);return;}}go("/login");}}>Sign out</button></aside>
    <main><header><div className="portal-search"><Search/><input aria-label="Search portal pages" placeholder={role==="admin"&&section==="applications"?"Search applications or pages...":"Search portal pages..."} value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={event=>{if(event.key==="Enter"&&pageMatches[0]){goSection(pageMatches[0][1]);setQuery("");}}}/>{query&&pageMatches.length>0&&<div className="portal-search-results" role="listbox">{pageMatches.map(([label,key])=><button role="option" key={key} onClick={()=>{goSection(key);setQuery("");}}>{label}</button>)}</div>}</div><NotificationCenter role={role} onNavigate={goSection}/><div className="portal-avatar">{initials}</div><span><b>{title}</b><small>{role}</small></span></header>
      <section className="portal-content">{portalError&&<p className="form-error">{portalError}</p>}<div className="portal-heading"><div><span>{role.toUpperCase()} PORTAL</span><h1>{activeLabel}</h1><p>{role==="student"?`Welcome back, ${title}. Keep your learning streak going.`:"Manage academy operations and learning activity."}</p></div>{role==="admin"&&<button className="button primary" onClick={()=>goSection("applications")}>Review applications</button>}</div>
        {section==="dashboard"&&<Dashboard role={role}/>}
        {role==="student"&&section==="courses"&&<StudentCourses />}
        {role==="student"&&section==="assessments"&&<Assessments />}
        {role==="student"&&section==="certificates"&&<Certificates />}
        {role==="student"&&section==="payments"&&<StudentPayments />}
        {role==="student"&&section==="profile"&&<Profile onProfileChange={setTitle} />}
        {role==="instructor"&&["classes","content","gradebook","attendance"].includes(section)&&<InstructorSection section={section}/>}
        {role==="admin"&&section==="applications"&&<>{applicationsError&&<p className="form-error">{applicationsError}</p>}<Applications rows={appRows} setApplications={setApplications}/></>}
        {role==="admin"&&["users","students","instructors","courses","payments","certificates"].includes(section)&&<AdminSection section={section}/>}
      </section>
    </main></div>;
}

function StatCards({role}:{role:"student"|"instructor"|"admin"}) {
  const [values,setValues]=useState(["—","—","—","—"]);
  const [error,setError]=useState("");
  const labels=role==="student"?["Enrolled courses","Course progress","Average grade","Certificates"]:role==="instructor"?["My students","Lessons published","Pending grading","Attendance"]:["Total students","Revenue","Applications","Certificates issued"];
  useEffect(()=>{
    const client=supabase;
    if(!client)return;
    let active=true;
    const load=async()=>{
      const {data:auth,error:authError}=await client.auth.getUser();
      if(authError)throw authError;
      if(!auth.user)throw new Error("Sign in to load dashboard statistics.");
      if(role==="student"){
        const [enrolmentResult,gradeResult,certificateResult]=await Promise.all([
          client.from("academy_enrolments").select("progress_percent").eq("student_id",auth.user.id),
          client.from("academy_assessment_submissions").select("score").eq("student_id",auth.user.id).not("score","is",null),
          client.from("academy_certificates").select("id").eq("student_id",auth.user.id),
        ]);
        if(enrolmentResult.error)throw enrolmentResult.error;
        if(gradeResult.error)throw gradeResult.error;
        if(certificateResult.error)throw certificateResult.error;
        const enrolments=enrolmentResult.data??[];
        const grades=(gradeResult.data??[]).map(row=>Number(row.score)).filter(Number.isFinite);
        const progress=enrolments.length?Math.round(enrolments.reduce((sum,row)=>sum+row.progress_percent,0)/enrolments.length):0;
        const averageGrade=grades.length?Math.round(grades.reduce((sum,grade)=>sum+grade,0)/grades.length):0;
        if(active)setValues([String(enrolments.length),`${progress}%`,grades.length?`${averageGrade}%`:"—",String(certificateResult.data?.length??0)]);
      }else if(role==="admin"){
        const [studentResult,paymentResult,applicationResult,certificateResult]=await Promise.all([
          client.from("academy_user_roles").select("user_id").eq("role","student"),
          client.from("academy_payments").select("amount_minor").eq("status","paid"),
          client.from("academy_applications").select("id"),
          client.from("academy_certificates").select("id"),
        ]);
        if(studentResult.error)throw studentResult.error;
        if(paymentResult.error)throw paymentResult.error;
        if(applicationResult.error)throw applicationResult.error;
        if(certificateResult.error)throw certificateResult.error;
        const revenue=(paymentResult.data??[]).reduce((sum,payment)=>sum+payment.amount_minor,0);
        if(active)setValues([String(studentResult.data?.length??0),`₦${(revenue/100).toLocaleString()}`,String(applicationResult.data?.length??0),String(certificateResult.data?.length??0)]);
      }else{
        const {data:assignments,error:assignmentError}=await client.from("academy_course_instructors")
          .select("course_id").eq("instructor_id",auth.user.id);
        if(assignmentError)throw assignmentError;
        const courseIds=(assignments??[]).map(assignment=>assignment.course_id);
        if(!courseIds.length){if(active)setValues(["0","0","0","0%"]);return;}
        const [enrolmentResult,lessonResult,assessmentResult,attendanceResult]=await Promise.all([
          client.from("academy_enrolments").select("student_id").in("course_id",courseIds).eq("status","active"),
          client.from("academy_lessons").select("id").in("course_id",courseIds).eq("is_published",true),
          client.from("academy_assessments").select("id").in("course_id",courseIds),
          client.from("academy_lessons").select("id").in("course_id",courseIds),
        ]);
        if(enrolmentResult.error)throw enrolmentResult.error;
        if(lessonResult.error)throw lessonResult.error;
        if(assessmentResult.error)throw assessmentResult.error;
        if(attendanceResult.error)throw attendanceResult.error;
        const assessmentIds=(assessmentResult.data??[]).map(item=>item.id);
        const lessonIds=(attendanceResult.data??[]).map(item=>item.id);
        const [submissionResult,attendanceRecords]=await Promise.all([
          assessmentIds.length?client.from("academy_assessment_submissions").select("id").in("assessment_id",assessmentIds).is("score",null):Promise.resolve({data:[],error:null}),
          lessonIds.length?client.from("academy_attendance").select("attended").in("lesson_id",lessonIds):Promise.resolve({data:[],error:null}),
        ]);
        if(submissionResult.error)throw submissionResult.error;
        if(attendanceRecords.error)throw attendanceRecords.error;
        const attendance=attendanceRecords.data??[];
        const attendanceRate=attendance.length?Math.round(attendance.filter(item=>item.attended).length*100/attendance.length):0;
        if(active)setValues([
          String(new Set((enrolmentResult.data??[]).map(item=>item.student_id)).size),
          String(lessonResult.data?.length??0),
          String(submissionResult.data?.length??0),
          `${attendanceRate}%`,
        ]);
      }
    };
    void load().catch(e=>{if(active)setError(e instanceof Error?e.message:"Unable to load dashboard statistics.");});
    return ()=>{active=false;};
  },[role]);
  return <>{error&&<p className="form-error">{error}</p>}<div className="stat-grid">{labels.map((label,index)=><div className="stat-card" key={label}><span>{label}</span><strong>{values[index]}</strong><small className={supabaseConfigured?"positive":""}>{supabaseConfigured?"Live records":"Preview mode"}</small></div>)}</div></>;
}

function Dashboard({role}:{role:"student"|"instructor"|"admin"}) {
  return <><StatCards role={role}/>{role==="student"
    ?<div className="panel"><div className="panel-title"><h2>My courses</h2><Link to="/dashboard/student/courses">View all</Link></div><StudentCourses/></div>
    :role==="admin"
      ?<div className="dashboard-grid"><AdminRecentApplications/><div className="panel"><h2>Academy operations</h2><p>Review applications, enrolments, payments and course delivery from the administration workspace.</p><div className="dashboard-links"><Link to="/dashboard/admin/users">Manage users & roles</Link><Link to="/dashboard/admin/applications">Review applications</Link><Link to="/dashboard/admin/students">Manage students</Link><Link to="/dashboard/admin/courses">Manage courses</Link><Link to="/dashboard/admin/payments">View payments</Link></div></div></div>
      :<div className="dashboard-grid"><div className="panel"><h2>Gradebook & submissions</h2><InstructorSection section="gradebook"/></div><div className="panel"><h2>Instructor tools</h2><div className="dashboard-links"><Link to="/dashboard/instructor/classes">My classes</Link><Link to="/dashboard/instructor/content">Content manager</Link><Link to="/dashboard/instructor/attendance">Take attendance</Link></div><p>Class schedules appear here when an Academy timetable is configured.</p></div></div>}
  </>;
}

function AdminRecentApplications() {
  const [rows,setRows]=useState<string[][]>([]);
  const [error,setError]=useState("");
  useEffect(()=>{
    const client=supabase;
    if(!client)return;
    let active=true;
    client.from("academy_applications")
      .select("id,full_name,status,created_at,academy_courses(title)")
      .order("created_at",{ascending:false})
      .limit(5)
      .then(({data,error:queryError})=>{
        if(!active)return;
        if(queryError){setError(queryError.message);return;}
        setRows((data??[]).map(application=>{
          const courseData=application.academy_courses as {title:string}|{title:string}[]|null;
          const course=Array.isArray(courseData)?courseData[0]:courseData;
          const status=application.status==="accepted"?"Approved":application.status==="rejected"?"Rejected":application.status==="under_review"?"Review":"Pending";
          return [application.full_name,course?.title??"Course",new Date(application.created_at).toLocaleDateString(),status];
        }));
      });
    return ()=>{active=false;};
  },[]);
  return <div className="panel"><div className="panel-title"><h2>Recent applications</h2><Link to="/dashboard/admin/applications">View all</Link></div>{error&&<p className="form-error">{error}</p>}<Table headers={["Applicant","Course","Date","Status"]} rows={rows}/>{!rows.length&&!error&&<p>No applications have been received yet.</p>}</div>;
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
  type Submission={id:string;assessment_id:string;submission:string|null;score:number|null;submitted_at:string};
  type Assessment={id:string;title:string;instructions:string|null;due_at:string|null;academy_courses:{title:string}|null;submission:Submission|null};
  const [assessments,setAssessments]=useState<Assessment[]>([]);
  const [answers,setAnswers]=useState<Record<string,string>>({});
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [saving,setSaving]=useState("");
  useEffect(()=>{
    const client=supabase;
    if(!client){setError("Assessments require the configured Academy database.");return;}
    let active=true;
    const load=async()=>{
      const {data:auth,error:authError}=await client.auth.getUser();
      if(authError)throw authError;
      if(!auth.user)throw new Error("Sign in to view your assessments.");
      const {data:enrolments,error:enrolmentError}=await client.from("academy_enrolments")
        .select("course_id").eq("student_id",auth.user.id).eq("status","active");
      if(enrolmentError)throw enrolmentError;
      const courseIds=(enrolments??[]).map(enrolment=>enrolment.course_id);
      if(!courseIds.length){if(active)setAssessments([]);return;}
      const {data:assessmentRows,error:assessmentError}=await client.from("academy_assessments")
        .select("id,title,instructions,due_at,academy_courses(title)")
        .in("course_id",courseIds)
        .order("due_at");
      if(assessmentError)throw assessmentError;
      const assessmentIds=(assessmentRows??[]).map(assessment=>assessment.id);
      const {data:submissionRows,error:submissionError}=assessmentIds.length
        ?await client.from("academy_assessment_submissions").select("id,assessment_id,submission,score,submitted_at")
          .eq("student_id",auth.user.id).in("assessment_id",assessmentIds)
        :{data:[],error:null};
      if(submissionError)throw submissionError;
      if(!active)return;
      const submissions=(submissionRows??[]) as Submission[];
      setAssessments((assessmentRows??[]).map(assessment=>{
        const courseData=assessment.academy_courses as {title:string}|{title:string}[]|null;
        const course=Array.isArray(courseData)?courseData[0]:courseData;
        const submission=submissions.find(item=>item.assessment_id===assessment.id)??null;
        return {...assessment,academy_courses:course,submission} as Assessment;
      }));
      setAnswers(Object.fromEntries(submissions.map(submission=>[submission.assessment_id,submission.submission??""])));
    };
    void load().catch(e=>{if(active)setError(e instanceof Error?e.message:"Unable to load assessments.");});
    return ()=>{active=false;};
  },[]);
  const submit=async(assessment:Assessment)=>{
    const client=supabase;
    const answer=answers[assessment.id]?.trim();
    if(!client||!answer){setError("Write a response before submitting.");return;}
    setSaving(assessment.id);setError("");setNotice("");
    const {data:auth,error:authError}=await client.auth.getUser();
    if(authError||!auth.user){setError(authError?.message??"Sign in to submit your work.");setSaving("");return;}
    const payload={assessment_id:assessment.id,student_id:auth.user.id,submission:answer,score:null,submitted_at:new Date().toISOString()};
    let submissionId=assessment.submission?.id;
    if(assessment.submission){
      const {error:updateError}=await client.from("academy_assessment_submissions")
        .update({submission:answer,submitted_at:payload.submitted_at})
        .eq("id",assessment.submission.id);
      if(updateError){setSaving("");setError(updateError.message);return;}
    }else{
      const {data:inserted,error:insertError}=await client.from("academy_assessment_submissions")
        .insert(payload).select("id").single();
      if(insertError){setSaving("");setError(insertError.message);return;}
      submissionId=inserted.id;
    }
    if(!submissionId){setSaving("");setError("Submission was saved but its ID was not returned. Reload to continue.");return;}
    setSaving("");
    setAssessments(previous=>previous.map(item=>item.id===assessment.id?{
      ...item,submission:{id:submissionId,assessment_id:assessment.id,submission:answer,score:null,submitted_at:payload.submitted_at},
    }:item));
    setNotice("Assessment response submitted.");
  };
  return <div className="assessment-list">{error&&<p className="form-error">{error}</p>}{notice&&<p className="success-text">{notice}</p>}{assessments.map(assessment=><article className="panel" key={assessment.id}><div className="panel-title"><h2>{assessment.title}</h2><span className={`status ${assessment.submission?.score!==null&&assessment.submission?"paid":assessment.submission?"submitted":"pending"}`}>{assessment.submission?.score!==null&&assessment.submission?`Graded · ${assessment.submission.score}%`:assessment.submission?"Submitted":"Not submitted"}</span></div><p>{assessment.academy_courses?.title??"Course"}{assessment.due_at?` · Due ${new Date(assessment.due_at).toLocaleString()}`:""}</p><p>{assessment.instructions??"Submit your work for instructor review."}</p><label>Your response<textarea rows={5} value={answers[assessment.id]??""} disabled={assessment.submission?.score!==null&&assessment.submission!==null} onChange={event=>setAnswers(previous=>({...previous,[assessment.id]:event.target.value}))}/></label>{!assessment.submission||assessment.submission.score===null?<button className="button primary" disabled={saving===assessment.id} onClick={()=>void submit(assessment)}>{saving===assessment.id?"Submitting...":assessment.submission?"Update submission":"Submit assessment"}</button>:<p>Graded on {new Date(assessment.submission.submitted_at).toLocaleDateString()}</p>}</article>)}{!assessments.length&&!error&&<div className="panel"><h2>No assessments due</h2><p>Assessments appear here once they are assigned to your active courses.</p></div>}</div>;
}

function Certificates() {
  type Certificate={id:string;certificate_number:string;issued_at:string;academy_courses:{title:string;duration_weeks:number}|null};
  const [certificates,setCertificates]=useState<Certificate[]>([]);
  const [studentName,setStudentName]=useState("");
  const [selectedCertificateId,setSelectedCertificateId]=useState("");
  const [error,setError]=useState("");
  useEffect(()=>{
    const client=supabase;
    if(!client){setError("Certificate records require the configured Academy database.");return;}
    let active=true;
    const load=async()=>{
      const {data:auth,error:authError}=await client.auth.getUser();
      if(authError)throw authError;
      if(!auth.user)throw new Error("Sign in to view your certificates.");
      const [{data:profile,error:profileError},{data:certs,error:certError}]=await Promise.all([
        client.from("academy_profiles").select("full_name").eq("id",auth.user.id).maybeSingle(),
        client.from("academy_certificates").select("id,certificate_number,issued_at,academy_courses(title,duration_weeks)").eq("student_id",auth.user.id).order("issued_at",{ascending:false}),
      ]);
      if(profileError)throw profileError;
      if(certError)throw certError;
      if(!active)return;
      setStudentName(profile?.full_name??auth.user.email??"Student");
      setCertificates((certs??[]) as unknown as Certificate[]);
      setSelectedCertificateId((certs??[])[0]?.id??"");
    };
    void load().catch(e=>{if(active)setError(e instanceof Error?e.message:"Unable to load certificates.");});
    return ()=>{active=false;};
  },[]);
  const certificate=certificates.find(item=>item.id===selectedCertificateId)??certificates[0];
  if(error&&!certificate)return <div className="panel"><p className="form-error">{error}</p></div>;
  if(!certificate)return <div className="panel"><h2>Your certificates</h2><p>Certificates are issued automatically after you complete every published lesson in an enrolled course.</p></div>;
  const course=certificate.academy_courses;
  return <div className="certificate-layout"><div className="certificate-preview"><div className="certificate-inner"><Brand/><p>CERTIFICATE OF COMPLETION</p><h1>{studentName}</h1><h2>{course?.title??"Academy course"}</h2><span>Successfully completed the {course?.duration_weeks??""}-week programme</span><p>{certificate.certificate_number}</p></div></div><div className="panel"><h2>Certificate details</h2>{certificates.length>1&&<label>Choose certificate<select value={certificate.id} onChange={event=>setSelectedCertificateId(event.target.value)}>{certificates.map(item=>{const itemCourse=item.academy_courses;return <option key={item.id} value={item.id}>{itemCourse?.title??"Academy course"} · {new Date(item.issued_at).toLocaleDateString()}</option>;})}</select></label>}<p><b>Course</b><span>{course?.title??"Academy course"}</span></p><p><b>Issued</b><span>{new Date(certificate.issued_at).toLocaleDateString()}</span></p><p><b>Certificate ID</b><span>{certificate.certificate_number}</span></p><p><b>Status</b><span className="status paid">Active</span></p><button className="button primary" onClick={()=>window.print()}>Download / print</button></div></div>;
}

function StudentPayments() {
  type StudentApplication={id:string;payment_status:string;status:string;created_at:string;academy_courses:{title:string;fee_minor:number}|null};
  const [applications,setApplications]=useState<StudentApplication[]>([]);
  const [error,setError]=useState("");
  const [paying,setPaying]=useState("");
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    const client=supabase;
    if(!client){setError("Payment history is unavailable until the Academy database is configured.");setLoading(false);return;}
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
    void load()
      .catch(e=>{if(active)setError(e instanceof Error?e.message:"Unable to load payment history.");})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[]);
  const pay=async(applicationId:string)=>{
    setPaying(applicationId);setError("");
    try{
      const {data:authData,error:authError}=await supabase?.auth.getSession()??{data:{session:null},error:null};
      if(authError)throw authError;
      if(!authData.session)throw new Error("Sign in again before continuing to payment.");
      const response=await fetch("/api/paystack/initialize",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${authData.session.access_token}`},body:JSON.stringify({applicationId})});
      if(!response.headers.get("content-type")?.includes("application/json")){
        throw new Error("Payment service is not available on this deployment. Please contact the Academy.");
      }
      const data=await response.json();
      if(!response.ok)throw new Error(data.error??"Unable to initialize payment");
      if(typeof data.authorization_url!=="string")throw new Error("Payment authorization URL was not returned.");
      location.assign(data.authorization_url);
    }catch(e){setError(e instanceof Error?e.message:"Unable to initialize payment");setPaying("");}
  };
  const paid=applications.filter(application=>application.payment_status==="paid").reduce((sum,application)=>sum+(application.academy_courses?.fee_minor??0),0);
  const outstanding=applications
    .filter(application=>!["paid","refunded"].includes(application.payment_status)&&application.status!=="rejected")
    .reduce((sum,application)=>sum+(application.academy_courses?.fee_minor??0),0);
  const applicationLabels:Record<string,string>={draft:"Draft",submitted:"Submitted",under_review:"Under review",accepted:"Accepted",rejected:"Rejected"};
  const paymentLabels:Record<string,string>={not_started:"Unpaid",pending:"Pending",paid:"Paid",failed:"Failed",refunded:"Refunded"};
  return <><div className="stat-grid"><div className="stat-card"><span>Total paid</span><strong>₦{(paid/100).toLocaleString()}</strong></div><div className="stat-card"><span>Outstanding</span><strong>₦{(outstanding/100).toLocaleString()}</strong></div></div>{error&&<p className="form-error">{error}</p>}<div className="panel"><h2>Applications & payments</h2><div className="table-wrap"><table><thead><tr>{["Course","Applied","Application status","Amount","Payment status","Action"].map(header=><th key={header}>{header}</th>)}</tr></thead><tbody>{loading?<tr><td colSpan={6}>Loading payment history...</td></tr>:applications.map(application=>{const amount=application.academy_courses?.fee_minor??0;const paymentLabel=paymentLabels[application.payment_status]??"Unknown";const paymentClass=application.payment_status==="paid"?"paid":application.payment_status==="failed"?"failed":application.payment_status==="refunded"?"refunded":"pending";const canPay=application.status!=="rejected"&&!["paid","refunded"].includes(application.payment_status)&&["not_started","pending","failed"].includes(application.payment_status);const actionLabel=application.payment_status==="paid"?"Paid":application.payment_status==="refunded"?"Refunded":application.status==="rejected"?"Unavailable":application.payment_status==="pending"?"Continue payment":application.payment_status==="failed"?"Retry payment":canPay?"Pay now":"Unavailable";return <tr key={application.id}><td>{application.academy_courses?.title??"Course"}</td><td>{new Date(application.created_at).toLocaleDateString()}</td><td><span className={`status ${application.status==="accepted"?"accepted":application.status==="rejected"?"rejected":application.status==="under_review"?"review":"pending"}`}>{applicationLabels[application.status]??"Unknown"}</span></td><td>₦{(amount/100).toLocaleString()}</td><td><span className={`status ${paymentClass}`}>{paymentLabel}</span></td><td>{canPay?<button className="button primary" disabled={paying===application.id} onClick={()=>void pay(application.id)}>{paying===application.id?"Opening...":actionLabel}</button>:actionLabel}</td></tr>;})}{!loading&&!error&&applications.length===0&&<tr><td colSpan={6}>No applications or payments found.</td></tr>}</tbody></table></div></div></>;
}

function Profile({onProfileChange}:{onProfileChange:(name:string)=>void}) {
  const [fullName,setFullName]=useState("");
  const [email,setEmail]=useState("");
  const [phone,setPhone]=useState("");
  const [loading,setLoading]=useState(true);
  const [loaded,setLoaded]=useState(false);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const client=supabase;

  useEffect(()=>{
    let active=true;
    const load=async()=>{
      if(!client)throw new Error("Profile access requires the configured Academy database.");
      const {data:authData,error:authError}=await client.auth.getUser();
      if(authError)throw authError;
      if(!authData.user)throw new Error("Sign in to view your profile.");
      const {data:profile,error:profileError}=await client.from("academy_profiles")
        .select("full_name,phone")
        .eq("id",authData.user.id)
        .maybeSingle();
      if(profileError)throw profileError;
      if(!profile)throw new Error("Academy profile not found. Contact an Academy administrator.");
      if(active){
        setFullName(profile.full_name??"");
        setEmail(authData.user.email??"");
        setPhone(profile.phone??"");
        setLoaded(true);
      }
    };
    void load().catch(e=>{if(active)setError(errorMessage(e,"Unable to load your profile."));})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[client]);

  const save=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    setError("");
    setNotice("");
    const normalizedName=fullName.trim();
    if(!normalizedName){setError("Enter your full name.");return;}
    if(!client){setError("Profile updates require the configured Academy database.");return;}
    setSaving(true);
    try{
      const {data:authData,error:authError}=await client.auth.getUser();
      if(authError)throw authError;
      if(!authData.user)throw new Error("Sign in again before updating your profile.");
      const {data:profile,error:updateError}=await client.from("academy_profiles")
        .update({
          full_name:normalizedName,
          phone:phone.trim()||null,
          updated_at:new Date().toISOString(),
        })
        .eq("id",authData.user.id)
        .select("full_name,phone")
        .single();
      if(updateError)throw updateError;
      setFullName(profile.full_name??"");
      setPhone(profile.phone??"");
      onProfileChange(profile.full_name??normalizedName);
      setNotice("Profile updated.");
    }catch(e){
      setError(errorMessage(e,"Unable to update your profile."));
    }finally{
      setSaving(false);
    }
  };

  const initials=fullName.trim().split(/\s+/).filter(Boolean).map(part=>part[0]).join("").slice(0,2).toUpperCase();
  return <div className="panel profile-panel">
    <div className="profile-heading"><div className="large-avatar">{initials||"?"}</div><div><h2>Your profile</h2><p>Update the details associated with your Academy account.</p></div></div>
    {loading?<p>Loading your profile...</p>:!loaded?<p className="form-error">{error}</p>:<form className="profile-form" onSubmit={save}>
      <label>Full name<input autoComplete="name" required value={fullName} onChange={event=>setFullName(event.target.value)} /></label>
      <label>Academy account email<input type="email" autoComplete="email" value={email} readOnly /></label>
      <label>Phone number<input type="tel" autoComplete="tel" value={phone} onChange={event=>setPhone(event.target.value)} /></label>
      {error&&<p className="form-error">{error}</p>}
      {notice&&<p className="success-text">{notice}</p>}
      <button className="button primary" type="submit" disabled={saving}>{saving?"Saving...":"Save changes"}</button>
    </form>}
  </div>;
}

function InstructorSection({section}:{section:string}) {
  type Course={id:string;slug:string;title:string;duration_weeks:number};
  type Lesson={id:string;course_id:string;title:string;content:string|null;is_published:boolean;created_at:string};
  type Submission={id:string;student_id:string;score:number|null;submitted_at:string;academy_assessments:{title:string;course_id:string}|null};
  type Attendance={id:string;lesson_id:string;student_id:string;attended:boolean;academy_lessons:{title:string;course_id:string}|null};
  const [courses,setCourses]=useState<Course[]>([]);
  const [lessons,setLessons]=useState<Lesson[]>([]);
  const [submissions,setSubmissions]=useState<Submission[]>([]);
  const [attendance,setAttendance]=useState<Attendance[]>([]);
  const [profiles,setProfiles]=useState<Record<string,string>>({});
  const [scoreDrafts,setScoreDrafts]=useState<Record<string,string>>({});
  const [selectedLesson,setSelectedLesson]=useState("");
  const [editingLesson,setEditingLesson]=useState<string|null>(null);
  const [lessonDraft,setLessonDraft]=useState({title:"",content:"",is_published:false});
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [saving,setSaving]=useState(false);
  const client=supabase;

  const load=async()=>{
    if(!client){setError("Instructor tools require the configured Academy database.");return;}
    setError("");
    const {data:auth,error:authError}=await client.auth.getUser();
    if(authError)throw authError;
    if(!auth.user)throw new Error("Sign in to access instructor tools.");
    const {data:assignments,error:assignmentError}=await client.from("academy_course_instructors")
      .select("course_id,academy_courses(id,slug,title,duration_weeks)")
      .eq("instructor_id",auth.user.id);
    if(assignmentError)throw assignmentError;
    const availableCourses=(assignments??[]).flatMap(assignment=>{
      const course=assignment.academy_courses as Course|Course[]|null;
      return (Array.isArray(course)?course:course?[course]:[]);
    });
    setCourses(availableCourses);
    const courseIds=availableCourses.map(course=>course.id);
    if(!courseIds.length){setLessons([]);setSubmissions([]);setAttendance([]);setProfiles({});return;}
    const {data:courseLessons,error:lessonError}=await client.from("academy_lessons")
      .select("id,course_id,title,content,is_published,created_at")
      .in("course_id",courseIds)
      .order("sort_order");
    if(lessonError)throw lessonError;
    setLessons((courseLessons??[]) as Lesson[]);
    if(section==="gradebook"){
      const {data:assessments,error:assessmentError}=await client.from("academy_assessments")
        .select("id,title,course_id")
        .in("course_id",courseIds);
      if(assessmentError)throw assessmentError;
      const assessmentIds=(assessments??[]).map(assessment=>assessment.id);
      const {data:work,error:workError}=assessmentIds.length
        ?await client.from("academy_assessment_submissions")
          .select("id,student_id,score,submitted_at,academy_assessments(title,course_id)")
          .in("assessment_id",assessmentIds)
          .order("submitted_at",{ascending:false})
        :{data:[],error:null};
      if(workError)throw workError;
      const submissionsData=(work??[]) as unknown as Submission[];
      setSubmissions(submissionsData);
      const studentIds=[...new Set(submissionsData.map(item=>item.student_id))];
      if(studentIds.length){
        const {data:students,error:studentError}=await client.from("academy_profiles").select("id,full_name").in("id",studentIds);
        if(studentError)throw studentError;
        setProfiles(Object.fromEntries((students??[]).map(student=>[student.id,student.full_name??"Student"])));
      }else setProfiles({});
    }
    if(section==="attendance"){
      const lessonIds=(courseLessons??[]).map(lesson=>lesson.id);
      const {data:records,error:attendanceError}=lessonIds.length
        ?await client.from("academy_attendance")
          .select("id,lesson_id,student_id,attended,academy_lessons(title,course_id)")
          .in("lesson_id",lessonIds)
          .order("recorded_at",{ascending:false})
        :{data:[],error:null};
      if(attendanceError)throw attendanceError;
      const attendanceData=(records??[]) as unknown as Attendance[];
      setAttendance(attendanceData);
      const studentIds=[...new Set(attendanceData.map(item=>item.student_id))];
      if(studentIds.length){
        const {data:students,error:studentError}=await client.from("academy_profiles").select("id,full_name").in("id",studentIds);
        if(studentError)throw studentError;
        setProfiles(Object.fromEntries((students??[]).map(student=>[student.id,student.full_name??"Student"])));
      }else setProfiles({});
      if(!selectedLesson&&courseLessons?.[0])setSelectedLesson(courseLessons[0].id);
    }
  };

  useEffect(()=>{
    let active=true;
    void load().catch(e=>{if(active)setError(e instanceof Error?e.message:"Unable to load instructor data.");});
    return ()=>{active=false;};
  },[section]);

  const createLesson=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();setError("");setNotice("");
    if(!client)return;
    const form=event.currentTarget;
    const data=new FormData(form);
    const courseId=String(data.get("courseId")??"");
    const title=String(data.get("title")??"").trim();
    const content=String(data.get("content")??"").trim();
    if(!courseId||!title){setError("Choose a course and enter a lesson title.");return;}
    setSaving(true);
    const {error:insertError}=await client.from("academy_lessons").insert({
      course_id:courseId,title,content:content||null,is_published:data.get("published")==="on",
      sort_order:lessons.filter(lesson=>lesson.course_id===courseId).length+1,
    });
    setSaving(false);
    if(insertError){setError(insertError.message);return;}
    setNotice("Lesson created.");
    form.reset();
    await load();
  };

  const editLesson=(lesson:Lesson)=>{
    setEditingLesson(lesson.id);
    setLessonDraft({title:lesson.title,content:lesson.content??"",is_published:lesson.is_published});
  };

  const saveLesson=async(lesson:Lesson)=>{
    setError("");setNotice("");
    if(!client)return;
    const title=lessonDraft.title.trim();
    if(!title){setError("Enter a lesson title.");return;}
    setSaving(true);
    const {error:updateError}=await client.from("academy_lessons").update({
      title,
      content:lessonDraft.content.trim()||null,
      is_published:lessonDraft.is_published,
    }).eq("id",lesson.id);
    setSaving(false);
    if(updateError){setError(updateError.message);return;}
    setLessons(previous=>previous.map(item=>item.id===lesson.id?{...item,...lessonDraft,title,content:lessonDraft.content.trim()||null}:item));
    setEditingLesson(null);
    setNotice("Lesson updated.");
  };

  const deleteLesson=async(lesson:Lesson)=>{
    setError("");setNotice("");
    if(!client)return;
    if(!window.confirm(`Delete "${lesson.title}"? This also removes its attendance and progress records.`))return;
    setSaving(true);
    const {error:deleteError}=await client.from("academy_lessons").delete().eq("id",lesson.id);
    setSaving(false);
    if(deleteError){setError(deleteError.message);return;}
    setLessons(previous=>previous.filter(item=>item.id!==lesson.id));
    setEditingLesson(null);
    setNotice("Lesson deleted.");
  };

  const createAssessment=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();setError("");setNotice("");
    if(!client)return;
    const form=event.currentTarget;
    const data=new FormData(form);
    const courseId=String(data.get("courseId")??"");
    const title=String(data.get("title")??"").trim();
    if(!courseId||!title){setError("Choose a course and enter an assessment title.");return;}
    setSaving(true);
    const {error:insertError}=await client.from("academy_assessments").insert({
      course_id:courseId,title,instructions:String(data.get("instructions")??"").trim()||null,
    });
    setSaving(false);
    if(insertError){setError(insertError.message);return;}
    setNotice("Assessment created.");
    form.reset();
    await load();
  };

  const saveGrade=async(submission:Submission)=>{
    setError("");setNotice("");
    if(!client)return;
    const rawScore=scoreDrafts[submission.id]?.trim();
    const score=Number(rawScore);
    if(!rawScore||!Number.isFinite(score)||score<0||score>100){setError("Enter a grade from 0 to 100.");return;}
    const {error:updateError}=await client.from("academy_assessment_submissions").update({score}).eq("id",submission.id);
    if(updateError){setError(updateError.message);return;}
    setSubmissions(previous=>previous.map(item=>item.id===submission.id?{...item,score}:item));
    setNotice("Grade saved.");
  };

  const startAttendance=async()=>{
    setError("");setNotice("");
    if(!client||!selectedLesson)return;
    const lesson=lessons.find(item=>item.id===selectedLesson);
    if(!lesson)return;
    setSaving(true);
    const {data:enrolments,error:enrolmentError}=await client.from("academy_enrolments")
      .select("student_id")
      .eq("course_id",lesson.course_id)
      .eq("status","active");
    if(enrolmentError){setSaving(false);setError(enrolmentError.message);return;}
    if(!enrolments?.length){setSaving(false);setError("No active students are enrolled in this course.");return;}
    const {error:upsertError}=await client.from("academy_attendance").upsert(
      enrolments.map(enrolment=>({lesson_id:selectedLesson,student_id:enrolment.student_id,attended:false})),
      {onConflict:"lesson_id,student_id",ignoreDuplicates:true},
    );
    setSaving(false);
    if(upsertError){setError(upsertError.message);return;}
    setNotice("Attendance list is ready.");
    await load();
  };

  const toggleAttendance=async(record:Attendance)=>{
    if(!client)return;
    const {error:updateError}=await client.from("academy_attendance").update({attended:!record.attended}).eq("id",record.id);
    if(updateError){setError(updateError.message);return;}
    setAttendance(previous=>previous.map(item=>item.id===record.id?{...item,attended:!item.attended}:item));
  };

  if(error&&!courses.length)return <div className="panel"><p className="form-error">{error}</p></div>;
  if(section==="classes")return <>{error&&<p className="form-error">{error}</p>}{courses.length?<div className="portal-course-grid">{courses.map(course=><article className="panel" key={course.id}><Video/><h3>{course.title}</h3><p>{course.duration_weeks} weeks · Assigned course</p><button className="button primary" onClick={()=>go(`/dashboard/instructor/content`)}>Open course content</button></article>)}</div>:<div className="panel"><p>No courses are assigned to your instructor account yet.</p></div>}</>;
  if(section==="content")return <><div className="panel"><h2>Publish a lesson</h2><form className="application-layout" onSubmit={createLesson}><label>Course<select name="courseId" required>{courses.map(course=><option key={course.id} value={course.id}>{course.title}</option>)}</select></label><label>Lesson title<input name="title" required /></label><label>Lesson content<textarea name="content" rows={3}/></label><label><input name="published" type="checkbox"/> Publish immediately</label><button className="button primary" disabled={!courses.length||saving}>{saving?"Saving...":"Add lesson"}</button></form></div><div className="panel"><h2>Lessons</h2>{error&&<p className="form-error">{error}</p>}<div className="table-wrap"><table><thead><tr>{["Lesson","Course","Status","Actions"].map(header=><th key={header}>{header}</th>)}</tr></thead><tbody>{lessons.map(lesson=><tr key={lesson.id}><td>{editingLesson===lesson.id?<><input aria-label="Lesson title" value={lessonDraft.title} onChange={event=>setLessonDraft(previous=>({...previous,title:event.target.value}))}/><textarea aria-label="Lesson content" rows={2} value={lessonDraft.content} onChange={event=>setLessonDraft(previous=>({...previous,content:event.target.value}))}/><label><input type="checkbox" checked={lessonDraft.is_published} onChange={event=>setLessonDraft(previous=>({...previous,is_published:event.target.checked}))}/> Published</label></>:lesson.title}</td><td>{courses.find(course=>course.id===lesson.course_id)?.title??"Course"}</td><td>{editingLesson===lesson.id?"Editing":lesson.is_published?"Published":"Draft"}</td><td>{editingLesson===lesson.id?<><button className="button primary" disabled={saving} onClick={()=>void saveLesson(lesson)}>Save</button><button className="button secondary" disabled={saving} onClick={()=>setEditingLesson(null)}>Cancel</button></>:<><button className="button secondary" disabled={saving} onClick={()=>editLesson(lesson)}>Edit</button><button className="button reject" disabled={saving} onClick={()=>void deleteLesson(lesson)}>Delete</button></>}</td></tr>)}</tbody></table></div>{!lessons.length&&<p>No lessons created for your assigned courses yet.</p>}</div>{notice&&<p className="success-text">{notice}</p>}</>;
  if(section==="gradebook")return <><div className="panel"><h2>New assessment</h2><form className="application-layout" onSubmit={createAssessment}><label>Course<select name="courseId" required>{courses.map(course=><option key={course.id} value={course.id}>{course.title}</option>)}</select></label><label>Assessment title<input name="title" required /></label><label>Instructions<textarea name="instructions" rows={2}/></label><button className="button primary" disabled={!courses.length||saving}>{saving?"Saving...":"Create assessment"}</button></form></div><div className="panel"><h2>Submissions to grade</h2>{error&&<p className="form-error">{error}</p>}<div className="table-wrap"><table><thead><tr>{["Student","Assessment","Submitted","Score","Action"].map(header=><th key={header}>{header}</th>)}</tr></thead><tbody>{submissions.map(submission=><tr key={submission.id}><td>{profiles[submission.student_id]??"Student"}</td><td>{submission.academy_assessments?.title??"Assessment"}</td><td>{new Date(submission.submitted_at).toLocaleDateString()}</td><td>{submission.score===null?"Ungraded":`${submission.score}%`}</td><td>{submission.score===null?<div className="grade-control"><input aria-label={`Grade ${profiles[submission.student_id]??"student"}`} type="number" min="0" max="100" value={scoreDrafts[submission.id]??""} onChange={event=>setScoreDrafts(previous=>({...previous,[submission.id]:event.target.value}))}/><button className="button primary" onClick={()=>void saveGrade(submission)}>Save</button></div>:"Graded"}</td></tr>)}</tbody></table></div>{!submissions.length&&<p>No assessment submissions to grade.</p>}</div>{notice&&<p className="success-text">{notice}</p>}</>;
  return <><div className="panel"><h2>Take attendance</h2><div className="toolbar"><select value={selectedLesson} onChange={event=>setSelectedLesson(event.target.value)}><option value="">Select a lesson</option>{lessons.map(lesson=><option key={lesson.id} value={lesson.id}>{courses.find(course=>course.id===lesson.course_id)?.title} · {lesson.title}</option>)}</select><button className="button primary" disabled={!selectedLesson||saving} onClick={()=>void startAttendance()}>{saving?"Preparing...":"Prepare class list"}</button></div>{error&&<p className="form-error">{error}</p>}{notice&&<p className="success-text">{notice}</p>}<div className="table-wrap"><table><thead><tr>{["Student","Lesson","Attendance","Action"].map(header=><th key={header}>{header}</th>)}</tr></thead><tbody>{attendance.filter(record=>record.lesson_id===selectedLesson).map(record=><tr key={record.id}><td>{profiles[record.student_id]??"Student"}</td><td>{record.academy_lessons?.title}</td><td>{record.attended?"Present":"Not recorded"}</td><td><button className="button secondary" onClick={()=>void toggleAttendance(record)}>{record.attended?"Undo":"Mark present"}</button></td></tr>)}</tbody></table></div></div></>;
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
  type AcademyRole="student"|"instructor"|"admin";
  type AcademyUser={user_id:string;email:string|null;full_name:string|null;role:AcademyRole;created_at:string};
  type Course={id:string;slug:string;title:string;description:string;duration_weeks:number;fee_minor:number;is_published:boolean};
  type Cohort={id:string;course_id:string;name:string;starts_on:string;capacity:number;status:"open"|"closed";filled:number};
  type InstructorChoice={id:string;name:string};
  type InstructorAssignment={instructor_id:string;course_id:string;instructor_name:string;course_name:string};
  const [courses,setCourses]=useState<Course[]>([]);
  const [cohorts,setCohorts]=useState<Cohort[]>([]);
  const [instructors,setInstructors]=useState<InstructorChoice[]>([]);
  const [instructorAssignments,setInstructorAssignments]=useState<InstructorAssignment[]>([]);
  const [academyUsers,setAcademyUsers]=useState<AcademyUser[]>([]);
  const [roleDrafts,setRoleDrafts]=useState<Record<string,AcademyRole>>({});
  const [currentUserId,setCurrentUserId]=useState("");
  const [rows,setRows]=useState<string[][]>([]);
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [showNewCourse,setShowNewCourse]=useState(false);
  const [showNewCohort,setShowNewCohort]=useState(false);
  const [editingCourseId,setEditingCourseId]=useState<string|null>(null);
  const [courseDraft,setCourseDraft]=useState({title:"",description:"",duration_weeks:""});
  const client=supabase;

  const load=async()=>{
    if(!client){setLoading(false);setError("Administrator data requires the configured Academy database.");return;}
    setLoading(true);setError("");
    try{
      if(section==="users"){
        const {data:authData,error:authError}=await client.auth.getUser();
        if(authError)throw authError;
        if(!authData.user)throw new Error("Sign in to manage Academy roles.");
        setCurrentUserId(authData.user.id);
        const {data:userData,error:userError}=await client.rpc("academy_admin_list_users");
        if(userError)throw userError;
        setAcademyUsers((userData??[]) as AcademyUser[]);
        setRoleDrafts({});
      }else if(section==="courses"){
        const {data,error:queryError}=await client.from("academy_courses")
          .select("id,slug,title,description,duration_weeks,fee_minor,is_published")
          .order("title");
        if(queryError)throw queryError;
        setCourses((data??[]) as Course[]);
        const [{data:cohortData,error:cohortError},{data:applications,error:applicationError}]=await Promise.all([
          client.from("academy_cohorts").select("id,course_id,name,starts_on,capacity,status").order("starts_on"),
          client.from("academy_applications").select("cohort_id,status"),
        ]);
        if(cohortError)throw cohortError;
        if(applicationError)throw applicationError;
        setCohorts((cohortData??[]).map(cohort=>({
          ...cohort,
          status:cohort.status as "open"|"closed",
          filled:(applications??[]).filter(application=>application.cohort_id===cohort.id&&application.status!=="rejected").length,
        })));
      }else if(section==="students"){
        const {data:enrolments,error:enrolmentError}=await client.from("academy_enrolments")
          .select("student_id,status,progress_percent,academy_courses(title)")
          .order("created_at",{ascending:false});
        if(enrolmentError)throw enrolmentError;
        const ids=[...new Set((enrolments??[]).map(enrolment=>enrolment.student_id))];
        const {data:profiles,error:profileError}=ids.length
          ?await client.from("academy_profiles").select("id,full_name").in("id",ids)
          :{data:[],error:null};
        if(profileError)throw profileError;
        const names=Object.fromEntries((profiles??[]).map(profile=>[profile.id,profile.full_name??"Student"]));
        setRows((enrolments??[]).map(enrolment=>{
          const courseData=enrolment.academy_courses as {title:string}|{title:string}[]|null;
          const course=Array.isArray(courseData)?courseData[0]:courseData;
          return [names[enrolment.student_id]??"Student",course?.title??"Course",`${enrolment.progress_percent}%`,enrolment.status==="completed"?"Completed":"Active"];
        }));
      }else if(section==="instructors"){
        const [
          {data:assignments,error:assignmentError},
          {data:roleData,error:roleError},
          {data:courseData,error:courseError},
        ]=await Promise.all([
          client.from("academy_course_instructors")
            .select("instructor_id,course_id,academy_courses(title)")
            .order("assigned_at",{ascending:false}),
          client.from("academy_user_roles").select("user_id").eq("role","instructor"),
          client.from("academy_courses").select("id,slug,title,description,duration_weeks,fee_minor,is_published").order("title"),
        ]);
        if(assignmentError)throw assignmentError;
        if(roleError)throw roleError;
        if(courseError)throw courseError;
        setCourses((courseData??[]) as Course[]);
        const ids=[...new Set([
          ...(assignments??[]).map(assignment=>assignment.instructor_id),
          ...(roleData??[]).map(role=>role.user_id),
        ])];
        const {data:profiles,error:profileError}=ids.length
          ?await client.from("academy_profiles").select("id,full_name").in("id",ids)
          :{data:[],error:null};
        if(profileError)throw profileError;
        const names=Object.fromEntries((profiles??[]).map(profile=>[profile.id,profile.full_name??"Instructor"]));
        setInstructors((roleData??[]).map(role=>({id:role.user_id,name:names[role.user_id]??"Instructor"})));
        const assignmentRows=(assignments??[]).map(assignment=>{
          const courseData=assignment.academy_courses as {title:string}|{title:string}[]|null;
          const course=Array.isArray(courseData)?courseData[0]:courseData;
          return {
            instructor_id:assignment.instructor_id,
            course_id:assignment.course_id,
            instructor_name:names[assignment.instructor_id]??"Instructor",
            course_name:course?.title??"Course",
          };
        });
        setInstructorAssignments(assignmentRows);
        setRows((assignments??[]).map(assignment=>{
          const courseData=assignment.academy_courses as {title:string}|{title:string}[]|null;
          const course=Array.isArray(courseData)?courseData[0]:courseData;
          return [names[assignment.instructor_id]??"Instructor",course?.title??"Course","Assigned","Active"];
        }));
      }else if(section==="payments"){
        const {data:payments,error:paymentError}=await client.from("academy_payments")
          .select("reference,amount_minor,status,channel,created_at,academy_applications(full_name,academy_courses(title))")
          .order("created_at",{ascending:false});
        if(paymentError)throw paymentError;
        setRows((payments??[]).map(payment=>{
          const applicationData=payment.academy_applications as {full_name:string;academy_courses:{title:string}|{title:string}[]|null}|{full_name:string;academy_courses:{title:string}|{title:string}[]|null}[]|null;
          const application=Array.isArray(applicationData)?applicationData[0]:applicationData;
          const courseData=application?.academy_courses;
          const course=Array.isArray(courseData)?courseData[0]:courseData;
          return [payment.reference,application?.full_name??"Applicant",course?.title??"Course",`₦${(payment.amount_minor/100).toLocaleString()}`,payment.channel??"Paystack",payment.status==="paid"?"Paid":payment.status==="failed"?"Failed":"Pending"];
        }));
      }else if(section==="certificates"){
        const {data:certificates,error:certificateError}=await client.from("academy_certificates")
          .select("certificate_number,student_id,issued_at,academy_courses(title)")
          .order("issued_at",{ascending:false});
        if(certificateError)throw certificateError;
        const ids=[...new Set((certificates??[]).map(certificate=>certificate.student_id))];
        const {data:profiles,error:profileError}=ids.length
          ?await client.from("academy_profiles").select("id,full_name").in("id",ids)
          :{data:[],error:null};
        if(profileError)throw profileError;
        const names=Object.fromEntries((profiles??[]).map(profile=>[profile.id,profile.full_name??"Student"]));
        setRows((certificates??[]).map(certificate=>{
          const courseData=certificate.academy_courses as {title:string}|{title:string}[]|null;
          const course=Array.isArray(courseData)?courseData[0]:courseData;
          return [names[certificate.student_id]??"Student",course?.title??"Course",certificate.certificate_number,new Date(certificate.issued_at).toLocaleDateString(),"Active"];
        }));
      }else setRows([]);
    }catch(e){setError(e instanceof Error?e.message:"Unable to load administrator data.");}
    finally{setLoading(false);}
  };

  useEffect(()=>{void load();},[section]);

  const saveUserRole=async(user:AcademyUser)=>{
    if(!client)return;
    const role=roleDrafts[user.user_id]??user.role;
    if(role===user.role)return;
    setError("");
    setSaving(true);
    try{
      const {error:updateError}=await client.rpc("academy_admin_set_user_role",{
        _user_id:user.user_id,
        _role:role,
      });
      if(updateError)throw updateError;
      setAcademyUsers(previous=>previous.map(item=>item.user_id===user.user_id?{...item,role}:item));
      setRoleDrafts(previous=>({...previous,[user.user_id]:role}));
    }catch(reason){
      setError(errorMessage(reason,"Unable to update the Academy role."));
    }finally{
      setSaving(false);
    }
  };

  const assignInstructor=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();setError("");
    if(!client)return;
    const data=new FormData(event.currentTarget);
    const instructorId=String(data.get("instructorId")??"");
    const courseId=String(data.get("courseId")??"");
    if(!instructorId||!courseId){setError("Choose an instructor and course.");return;}
    setSaving(true);
    const {error:insertError}=await client.from("academy_course_instructors").insert({
      instructor_id:instructorId,
      course_id:courseId,
    });
    setSaving(false);
    if(insertError){setError(insertError.message);return;}
    await load();
  };

  const removeInstructorAssignment=async(assignment:InstructorAssignment)=>{
    setError("");
    if(!client)return;
    setSaving(true);
    const {error:deleteError}=await client.from("academy_course_instructors")
      .delete()
      .eq("instructor_id",assignment.instructor_id)
      .eq("course_id",assignment.course_id);
    setSaving(false);
    if(deleteError){setError(deleteError.message);return;}
    setInstructorAssignments(previous=>previous.filter(item=>item.instructor_id!==assignment.instructor_id||item.course_id!==assignment.course_id));
  };

  const createCourse=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();setError("");
    if(!client)return;
    const form=event.currentTarget;
    const data=new FormData(form);
    const title=String(data.get("title")??"").trim();
    const fee=Number(data.get("fee"));
    const weeks=Number(data.get("weeks"));
    const slug=title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    if(!title||!slug||!Number.isInteger(weeks)||weeks<1||!Number.isSafeInteger(Math.round(fee*100))||fee<=0){
      setError("Enter a course name, a positive fee, and a valid duration.");
      return;
    }
    const {data:course,error:insertError}=await client.from("academy_courses").insert({
      slug,title,description:String(data.get("description")??"").trim(),duration_weeks:weeks,fee_minor:Math.round(fee*100),
    }).select("id,slug,title,description,duration_weeks,fee_minor,is_published").single();
    if(insertError){setError(insertError.message);return;}
    setCourses(previous=>[...previous,course as Course]);
    form.reset();setShowNewCourse(false);
  };

  const createCohort=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();setError("");
    if(!client)return;
    const form=event.currentTarget;
    const data=new FormData(form);
    const courseId=String(data.get("courseId")??"");
    const name=String(data.get("name")??"").trim();
    const startsOn=String(data.get("startsOn")??"");
    const capacity=Number(data.get("capacity"));
    if(!courseId||!name||!startsOn||!Number.isInteger(capacity)||capacity<1){
      setError("Enter a cohort name, start date, and positive seat capacity.");
      return;
    }
    const {data:cohort,error:insertError}=await client.from("academy_cohorts").insert({
      course_id:courseId,name,starts_on:startsOn,capacity,
    }).select("id,course_id,name,starts_on,capacity,status").single();
    if(insertError){setError(insertError.message);return;}
    setCohorts(previous=>[...previous,{...cohort,status:cohort.status as "open"|"closed",filled:0}]);
    form.reset();setShowNewCohort(false);
  };

  const editCourse=(course:Course)=>{
    setEditingCourseId(course.id);
    setCourseDraft({title:course.title,description:course.description,duration_weeks:String(course.duration_weeks)});
  };

  const saveCourse=async(course:Course)=>{
    setError("");
    if(!client)return;
    const title=courseDraft.title.trim();
    const weeks=Number(courseDraft.duration_weeks);
    if(!title||!Number.isInteger(weeks)||weeks<1){setError("Enter a course title and a positive duration.");return;}
    setSaving(true);
    const update={title,description:courseDraft.description.trim(),duration_weeks:weeks};
    const {error:updateError}=await client.from("academy_courses").update(update).eq("id",course.id);
    setSaving(false);
    if(updateError){setError(updateError.message);return;}
    setCourses(previous=>previous.map(item=>item.id===course.id?{...item,...update}:item));
    setEditingCourseId(null);
  };

  const toggleCohort=async(cohort:Cohort)=>{
    if(!client)return;
    const status=cohort.status==="open"?"closed":"open";
    const {error:updateError}=await client.from("academy_cohorts").update({status}).eq("id",cohort.id);
    if(updateError){setError(updateError.message);return;}
    setCohorts(previous=>previous.map(item=>item.id===cohort.id?{...item,status}:item));
  };

  const toggleCourse=async(course:Course)=>{
    if(!client)return;
    const {error:updateError}=await client.from("academy_courses").update({is_published:!course.is_published}).eq("id",course.id);
    if(updateError){setError(updateError.message);return;}
    setCourses(previous=>previous.map(item=>item.id===course.id?{...item,is_published:!item.is_published}:item));
  };

  if(loading)return <div className="panel"><p>Loading Academy records...</p></div>;
  if(section==="users")return <div className="panel"><div className="panel-title"><h2>Academy users & roles</h2><span>{academyUsers.length} account{academyUsers.length===1?"":"s"}</span></div>{error&&<p className="form-error">{error}</p>}<p>Manage roles for accounts that have been added to the Academy. Bargazal accounts without an Academy role are not listed or granted Academy access automatically.</p><div className="table-wrap"><table><thead><tr>{["User","Email","Academy role","Joined","Action"].map(header=><th key={header}>{header}</th>)}</tr></thead><tbody>{academyUsers.map(user=><tr key={user.user_id}><td><b>{user.full_name||"Unnamed user"}</b><br/><small>{user.user_id===currentUserId?"Your account":user.user_id}</small></td><td>{user.email??"No email on record"}</td><td><select aria-label={`Role for ${user.email??user.user_id}`} value={roleDrafts[user.user_id]??user.role} disabled={user.user_id===currentUserId||saving} onChange={event=>{const nextRole=event.target.value;if(nextRole==="student"||nextRole==="instructor"||nextRole==="admin")setRoleDrafts(previous=>({...previous,[user.user_id]:nextRole}));}}><option value="student">Student</option><option value="instructor">Instructor</option><option value="admin">Administrator</option></select>{user.user_id===currentUserId&&<small> Your own role is protected.</small>}</td><td>{new Date(user.created_at).toLocaleDateString()}</td><td><button className="button secondary" type="button" disabled={saving||user.user_id===currentUserId||(roleDrafts[user.user_id]??user.role)===user.role} onClick={()=>void saveUserRole(user)}>{saving?"Saving...":"Save role"}</button></td></tr>)}</tbody></table></div>{!academyUsers.length&&!error&&<p>No users have been assigned an Academy role yet.</p>}</div>;
  if(section==="students")return <div className="panel"><h2>Students</h2>{error&&<p className="form-error">{error}</p>}<Table headers={["Student","Course","Progress","Status"]} rows={rows}/>{!rows.length&&!error&&<p>No enrolled students yet.</p>}</div>;
  if(section==="courses")return <><div className="toolbar"><h2>Courses & cohorts</h2><div className="course-actions"><button className="button secondary" onClick={()=>setShowNewCohort(value=>!value)}>{showNewCohort?"Cancel cohort":"New cohort"}</button><button className="button primary" onClick={()=>setShowNewCourse(value=>!value)}>{showNewCourse?"Cancel course":"New course"}</button></div></div>{showNewCourse&&<form className="panel application-layout" onSubmit={createCourse}><label>Course title<input name="title" required/></label><label>Duration (weeks)<input name="weeks" type="number" min="1" step="1" required/></label><label>Fee (₦)<input name="fee" type="number" min="1" step="0.01" required/></label><label>Description<textarea name="description" rows={3} required/></label><button className="button primary">Create course</button></form>}{showNewCohort&&<form className="panel application-layout" onSubmit={createCohort}><label>Course<select name="courseId" required>{courses.map(course=><option key={course.id} value={course.id}>{course.title}</option>)}</select></label><label>Cohort name<input name="name" placeholder="Cohort 1" required/></label><label>Start date<input name="startsOn" type="date" required/></label><label>Seat capacity<input name="capacity" type="number" min="1" step="1" required/></label><button className="button primary" disabled={!courses.length}>Create cohort</button></form>}{error&&<p className="form-error">{error}</p>}<div className="portal-course-grid">{courses.map(course=>{const visual=programmes.find(programme=>programme.slug===course.slug)??programmes[1];return <article className="panel" key={course.id}><CourseVisual course={visual}/>{editingCourseId===course.id?<div className="application-layout"><label>Title<input value={courseDraft.title} onChange={event=>setCourseDraft(previous=>({...previous,title:event.target.value}))}/></label><label>Duration (weeks)<input type="number" min="1" step="1" value={courseDraft.duration_weeks} onChange={event=>setCourseDraft(previous=>({...previous,duration_weeks:event.target.value}))}/></label><label>Description<textarea rows={3} value={courseDraft.description} onChange={event=>setCourseDraft(previous=>({...previous,description:event.target.value}))}/></label><button className="button primary" disabled={saving} onClick={()=>void saveCourse(course)}>Save course</button><button className="button secondary" disabled={saving} onClick={()=>setEditingCourseId(null)}>Cancel</button></div>:<><h3>{course.title}</h3><p>{course.duration_weeks} weeks · ₦{(course.fee_minor/100).toLocaleString()} · {course.is_published?"Published":"Draft"}</p><button className="button secondary" onClick={()=>editCourse(course)}>Edit details</button><button className="button secondary" onClick={()=>void toggleCourse(course)}>{course.is_published?"Unpublish":"Publish"}</button></>}</article>;})}</div><div className="panel"><h2>Cohorts & intakes</h2><div className="table-wrap"><table><thead><tr>{["Cohort","Course","Starts","Seats filled","Status","Action"].map(header=><th key={header}>{header}</th>)}</tr></thead><tbody>{cohorts.map(cohort=><tr key={cohort.id}><td>{cohort.name}</td><td>{courses.find(course=>course.id===cohort.course_id)?.title??"Course"}</td><td>{new Date(`${cohort.starts_on}T00:00:00`).toLocaleDateString()}</td><td>{cohort.filled}/{cohort.capacity}</td><td><span className={`status ${cohort.status==="open"?"active":"rejected"}`}>{cohort.status}</span></td><td><button className="button secondary" onClick={()=>void toggleCohort(cohort)}>{cohort.status==="open"?"Close intake":"Reopen"}</button></td></tr>)}</tbody></table></div>{!cohorts.length&&<p>No cohorts have been created.</p>}</div>{!courses.length&&!error&&<div className="panel"><p>No courses have been created.</p></div>}</>;
  if(section==="payments")return <div className="panel"><h2>Payments & transactions</h2>{error&&<p className="form-error">{error}</p>}<Table headers={["Reference","Student","Course","Amount","Method","Status"]} rows={rows}/>{!rows.length&&!error&&<p>No payments have been recorded.</p>}</div>;
  if(section==="certificates")return <div className="panel"><h2>Certificates issued</h2>{error&&<p className="form-error">{error}</p>}<Table headers={["Recipient","Course","Certificate ID","Issued","Status"]} rows={rows}/>{!rows.length&&!error&&<p>No certificates have been issued yet.</p>}</div>;
  return <><div className="panel"><h2>Assign an instructor</h2>{error&&<p className="form-error">{error}</p>}<form className="application-layout" onSubmit={assignInstructor}><label>Instructor<select name="instructorId" required defaultValue=""><option value="" disabled>Select an instructor</option>{instructors.map(instructor=><option key={instructor.id} value={instructor.id}>{instructor.name}</option>)}</select></label><label>Course<select name="courseId" required defaultValue=""><option value="" disabled>Select a course</option>{courses.map(course=><option key={course.id} value={course.id}>{course.title}</option>)}</select></label><button className="button primary" disabled={!instructors.length||!courses.length||saving}>{saving?"Saving...":"Assign instructor"}</button>{!instructors.length&&<p>No accounts currently have the Academy instructor role.</p>}</form></div><div className="panel"><h2>Course assignments</h2><div className="table-wrap"><table><thead><tr>{["Instructor","Course","Action"].map(header=><th key={header}>{header}</th>)}</tr></thead><tbody>{instructorAssignments.map(assignment=><tr key={`${assignment.instructor_id}-${assignment.course_id}`}><td>{assignment.instructor_name}</td><td>{assignment.course_name}</td><td><button className="button reject" disabled={saving} onClick={()=>void removeInstructorAssignment(assignment)}>Remove assignment</button></td></tr>)}</tbody></table></div>{!instructorAssignments.length&&<p>No instructors have been assigned to courses yet.</p>}</div></>;
}

function Learning({slug}:{slug:string}) {
  type Lesson={id:string;title:string;content:string|null;sort_order:number};
  const [course,setCourse]=useState<{id:string;title:string;duration_weeks:number}|null>(null);
  const [lessons,setLessons]=useState<Lesson[]>([]);
  const [completed,setCompleted]=useState<string[]>([]);
  const [selectedId,setSelectedId]=useState("");
  const [progress,setProgress]=useState(0);
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const client=supabase;

  useEffect(()=>{
    let active=true;
    const load=async()=>{
      if(!client)throw new Error("Course learning requires the configured Academy database.");
      const {data:auth,error:authError}=await client.auth.getUser();
      if(authError)throw authError;
      if(!auth.user)throw new Error("Sign in to access course lessons.");
      const {data:courseData,error:courseError}=await client.from("academy_courses")
        .select("id,title,duration_weeks")
        .eq("slug",slug)
        .maybeSingle();
      if(courseError)throw courseError;
      if(!courseData)throw new Error("Course not found.");
      const {data:enrolment,error:enrolmentError}=await client.from("academy_enrolments")
        .select("progress_percent,status")
        .eq("student_id",auth.user.id)
        .eq("course_id",courseData.id)
        .maybeSingle();
      if(enrolmentError)throw enrolmentError;
      if(!enrolment||!["active","completed"].includes(enrolment.status)){
        throw new Error("An active enrolment is required to access this course.");
      }
      const {data:lessonData,error:lessonError}=await client.from("academy_lessons")
        .select("id,title,content,sort_order")
        .eq("course_id",courseData.id)
        .eq("is_published",true)
        .order("sort_order");
      if(lessonError)throw lessonError;
      const lessonRows=(lessonData??[]) as Lesson[];
      const lessonIds=lessonRows.map(lesson=>lesson.id);
      const {data:progressData,error:progressError}=lessonIds.length
        ?await client.from("academy_lesson_progress").select("lesson_id").eq("student_id",auth.user.id).in("lesson_id",lessonIds)
        :{data:[],error:null};
      if(progressError)throw progressError;
      if(!active)return;
      const completedIds=(progressData??[]).map(item=>item.lesson_id);
      setCourse(courseData);
      setLessons(lessonRows);
      setCompleted(completedIds);
      setProgress(enrolment.progress_percent);
      setSelectedId(current=>current&&lessonIds.includes(current)?current:lessonRows.find(lesson=>!completedIds.includes(lesson.id))?.id??lessonRows[0]?.id??"");
    };
    void load().catch(e=>{if(active)setError(e instanceof Error?e.message:"Unable to load course lessons.");})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[slug]);

  const selectedIndex=lessons.findIndex(lesson=>lesson.id===selectedId);
  const selected=lessons[selectedIndex];
  const completeLesson=async()=>{
    if(!client||!selected)return;
    setSaving(true);setError("");
    const {data,error:completeError}=await client.rpc("academy_complete_lesson",{_lesson_id:selected.id});
    setSaving(false);
    if(completeError){setError(completeError.message);return;}
    const result=data as {progress_percent:number};
    setProgress(result.progress_percent);
    setCompleted(previous=>previous.includes(selected.id)?previous:[...previous,selected.id]);
    const next=lessons[selectedIndex+1];
    if(next)setSelectedId(next.id);
  };

  if(loading)return <div className="success-state"><p>Loading your course...</p></div>;
  if(error&&!course)return <div className="success-state"><p className="form-error">{error}</p><Link to="/dashboard/student/courses" className="button primary">Back to my courses</Link></div>;
  const visual=programmes.find(programme=>programme.slug===slug)??programmes[1];
  return <div className="learning-page"><header><Brand/><div className="learning-progress">Course progress <b>{progress}%</b><i><b style={{width:`${progress}%`}}/></i></div><NotificationCenter role="student" onNavigate={()=>go("/dashboard/student/payments")}/></header><div className="learning-layout"><main>{error&&<p className="form-error">{error}</p>}{selected?<><div className={`learning-video ${visual.tone}`}><div className="lesson-material"><span>LESSON {selectedIndex+1}</span><h2>{selected.title}</h2><p>{selected.content||"Lesson material will be added by your instructor."}</p></div></div><div className="lesson-heading"><div><h1>{selected.title}</h1><p>{course?.title} · {course?.duration_weeks} weeks</p></div><div className="lesson-navigation"><button className="button secondary" disabled={selectedIndex<=0} onClick={()=>setSelectedId(lessons[selectedIndex-1]?.id??"")}>Previous</button><button className="button primary" disabled={completed.includes(selected.id)||saving} onClick={()=>void completeLesson()}>{saving?"Saving...":completed.includes(selected.id)?"Completed":"Mark complete & next"} <ArrowRight/></button></div></div></>:<div className="panel"><h2>No published lessons yet</h2><p>Your instructor has not published lessons for this course.</p></div>}</main><aside><h2>Course content</h2>{course&&<p>{lessons.length} lessons · {progress}% complete</p>}{lessons.map((lesson,index)=><button className={`lesson-list-item ${selectedId===lesson.id?"active":""}`} key={lesson.id} onClick={()=>setSelectedId(lesson.id)}><b>{completed.includes(lesson.id)?"✓":index+1}</b><span>{lesson.title}<small>{completed.includes(lesson.id)?"Completed":"Lesson"}</small></span></button>)}</aside></div></div>;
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

function ContactPage() {
  const [emailLink,setEmailLink]=useState("");
  const sendMessage=(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    const fields=new FormData(event.currentTarget);
    const subject=String(fields.get("subject")??"Academy enquiry").trim()||"Academy enquiry";
    const body=[
      `Name: ${String(fields.get("name")??"").trim()}`,
      `Reply email: ${String(fields.get("email")??"").trim()}`,
      "",
      String(fields.get("message")??"").trim(),
    ].join("\n");
    const link=`mailto:contact@bargazal.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setEmailLink(link);
    location.href=link;
  };
  return <Shell><section className="page-hero"><div className="container"><span>BARGAZAL TECH ACADEMY</span><h1>Contact the Academy</h1><p>Send an admissions, course, or learner-support enquiry.</p></div></section><section className="section"><div className="container contact-content"><div><h2>How can we help?</h2><p>Your default email app will open with your message addressed to the Academy team. Review it and press Send there.</p><p><a href="mailto:contact@bargazal.com">contact@bargazal.com</a></p></div><form className="contact-form" onSubmit={sendMessage}><label>Your name<input name="name" autoComplete="name" required /></label><label>Your email<input name="email" type="email" autoComplete="email" required /></label><label>Subject<input name="subject" required /></label><label>Message<textarea name="message" rows={6} required /></label><button className="button primary" type="submit">Open email to send <ArrowRight /></button>{emailLink&&<p className="success-text">If your email app did not open, <a href={emailLink}>open your message draft</a>.</p>}</form></div></section></Shell>;
}

function App() {
  const path=usePath();
  if(path==="/") return <Home />;
  if(path==="/courses") return <Courses />;
  if(path.startsWith("/courses/")) return <CoursePage slug={path.split("/").pop()??""} />;
  if(path==="/apply") return <Apply />;
  if(path==="/payment/callback") return <PaymentCallback />;
  if(path==="/auth/callback") return <AuthCallback />;
  if(path==="/login") return <Login />;
  if(path==="/register") return <Register />;
  if(path==="/contact") return <ContactPage />;
  if(path==="/dashboard/student"||path.startsWith("/dashboard/student/")) return <Portal role="student"/>;
  if(path==="/dashboard/instructor"||path.startsWith("/dashboard/instructor/")) return <Portal role="instructor"/>;
  if(path==="/dashboard/admin"||path.startsWith("/dashboard/admin/")) return <Portal role="admin"/>;
  if(path.startsWith("/learning/")) return <Learning slug={path.split("/").pop()??""}/>;
  const pages:Record<string,[string,string]>={"/about":["About the Academy","A practical technology education division of Bargazal and Sons Tech Solutions."],"/resources":["Resources","Learning guidance and Academy updates."],"/contact":["Contact","Get in touch with the Academy team."]};
  if(pages[path]) return <GenericPage title={pages[path][0]} copy={pages[path][1]} />;
  return <GenericPage title="Page not found" copy="The page you requested does not exist."/>;
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);
