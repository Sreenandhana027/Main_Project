import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Target,
  Heart,
  Zap,
  Sparkles,
  Rocket,
  ShieldCheck,
  Play,
  Brain,
  FileText,
  ShoppingBag,
  Shirt,
  BarChart2,
  CheckCircle2,
} from "lucide-react";
import { motion } from "framer-motion";
import Footer from "../../../components/Footer";
import BrandLogo from "../../../components/BrandLogo";
import {
  ExpandableText,
  MobileListToggle,
  useMobileVisibleItems,
} from "../../../components/ExpandableContent";

const stats = [
  { value: "4 Suites", label: "Resume · Prep · Store · Jobs" },
  { value: "60s Kit", label: "Interview Outfit Builder" },
  { value: "Timed", label: "Aptitude & Logic Drills" },
  { value: "Live", label: "Job Alerts & Tracking" },
];

const modules = [
  {
    icon: Play,
    title: "Interview Video Hub",
    desc: "Explore curated HR, Technical, and communication sessions designed to sharpen presence, pacing, and delivery.",
    route: "/mainvdo",
    color: "bg-[#7A1C24]",
  },
  {
    icon: Brain,
    title: "Timed Aptitude Practice",
    desc: "Run structured practice sessions across quantitative logic and reasoning with immediate performance feedback.",
    route: "/aptitude",
    color: "bg-[#1F1618]",
  },
  {
    icon: FileText,
    title: "Interview Strategy Hub",
    desc: "Review essential preparation topics, technical checkpoints, and behavioral frameworks ahead of panel rounds.",
    route: "/inter",
    color: "bg-[#2D4A35]",
  },
  {
    icon: Shirt,
    title: "Dressing & Confidence Guide",
    desc: "Master interview dress codes, color psychology, and panel-ready styling tailored to different corporate rooms.",
    route: "/tips",
    color: "bg-[#B8860B]",
  },
  {
    icon: ShoppingBag,
    title: "PrepVault Atelier Store",
    desc: "Build your custom 3-piece interview look—blazers, formal shirts, oxfords, laptop bags, and resume portfolios.",
    route: "/shopping",
    color: "bg-[#94242E]",
  },
  {
    icon: Briefcase,
    title: "Verified Job Board",
    desc: "Filter open roles by department, experience, salary type, and work mode—and track every submitted application.",
    route: "/jobs",
    color: "bg-[#5E1319]",
  },
  {
    icon: BarChart2,
    title: "Candidate Command Hub",
    desc: "Move effortlessly across resumes, saved items, job alerts, and preparation suites from a unified dashboard.",
    route: "/main",
    color: "bg-[#7A1C24]",
  },
  {
    icon: ShieldCheck,
    title: "Employer Recruitment Suite",
    desc: "Companies publish structured role specs, manage draft/live statuses, and inspect candidate profiles in one place.",
    route: "/companyDash",
    color: "bg-[#36272A]",
  },
];

const values = [
  {
    icon: Target,
    title: "Clarity Over Clutter",
    desc: "Every vacancy, test, and garment category is structured cleanly so candidates focus on preparation rather than hunting for links.",
    color: "bg-[#7A1C24]",
  },
  {
    icon: Heart,
    title: "Complete Readiness",
    desc: "Interviews test both competence and presentation. We pair skill practice with tailored wardrobe guidance under one roof.",
    color: "bg-[#94242E]",
  },
  {
    icon: Zap,
    title: "Fast Role Discovery",
    desc: "Filter directly by IT, Engineering, Design, Finance, HR, or remote work modes with instant one-click applications.",
    color: "bg-[#B8860B]",
  },
  {
    icon: ShieldCheck,
    title: "Transparent Pipelines",
    desc: "Real-time job notifications and live application tracking keep candidates informed from submission through review.",
    color: "bg-[#2D4A35]",
  },
];

const journeySteps = [
  {
    step: "Step 01",
    title: "Assess & Sharpen",
    detail:
      "Start with timed aptitude practice, curated interview videos, and behavioral tips so you walk into screening rounds prepared.",
  },
  {
    step: "Step 02",
    title: "Refine Your Profile",
    detail:
      "Craft an ATS-friendly resume and organize your account profile so companies see crisp, verified credentials right away.",
  },
  {
    step: "Step 03",
    title: "Dress With Intent",
    detail:
      "Use the PrepVault Atelier 60-Second Kit Builder and Outfit Guide to match your attire to startup, consulting, or executive rooms.",
  },
  {
    step: "Step 04",
    title: "Apply & Track Live",
    detail:
      "Browse active listings, submit applications smoothly, and stay ahead with real-time alerts whenever new roles go live.",
  },
];

const rolePerspectives = [
  {
    badge: "Graduates & Freshers",
    title: "Built for Your First Offer",
    text: "Combine aptitude drills, dressing tips, resume tools, and entry-level job filters in one structured workflow—ideal for campus and off-campus drives.",
  },
  {
    badge: "Working Professionals",
    title: "Precision Career Transitions",
    text: "Skip noisy feeds. Search directly by experience band, compensation type, and work mode while keeping every active application ordered and clear.",
  },
  {
    badge: "Hiring Teams",
    title: "Structured Candidate Sourcing",
    text: "Compose comprehensive job specifications with multi-select skills and benefits, control draft or published visibility, and review dossiers cleanly.",
  },
];

function hasSession() {
  return !!(
    localStorage.getItem("userToken") ||
    localStorage.getItem("companyToken") ||
    localStorage.getItem("adminToken")
  );
}

export default function AboutPage() {
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  const {
    visibleItems: visibleModules,
    hasMore: hasMoreModules,
    isExpandedAll: isAllModulesVisible,
    remainingCount: remainingModulesCount,
    showMore: showMoreModules,
    showLess: showLessModules,
  } = useMobileVisibleItems(modules, 4, 4);

  const {
    visibleItems: visibleValues,
    hasMore: hasMoreValues,
    isExpandedAll: isAllValuesVisible,
    remainingCount: remainingValuesCount,
    showMore: showMoreValues,
    showLess: showLessValues,
  } = useMobileVisibleItems(values, 2, 2);

  const {
    visibleItems: visibleSteps,
    hasMore: hasMoreSteps,
    isExpandedAll: isAllStepsVisible,
    remainingCount: remainingStepsCount,
    showMore: showMoreSteps,
    showLess: showLessSteps,
  } = useMobileVisibleItems(journeySteps, 2, 2);

  // Redirect to /plslogn when logged out; navigate normally when signed in
  const go = (route) => {
    if (route === "/about") {
      navigate("/about");
      return;
    }
    if (!hasSession()) {
      navigate("/plslogn");
      return;
    }
    navigate(route);
  };

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 40;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isCompanyLoggedIn = !!localStorage.getItem("companyToken");

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-[#1F1618] font-sans overflow-x-hidden">
      {/* ── STICKY NAV ── */}
      <nav
        className={`fixed top-0 w-full z-50 transition-all duration-300 border-b ${
          scrolled
            ? "bg-[#FFFDF9]/95 backdrop-blur-xl border-[#E4DEC9] py-3 shadow-xs"
            : "bg-[#F5F2EB]/90 backdrop-blur-md border-transparent py-3.5 sm:py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => go("/home")}
            className="flex items-center gap-2.5 bg-transparent border-none cursor-pointer p-0 min-w-0 truncate"
          >
            <BrandLogo
              size={32}
              textClassName="font-black text-base sm:text-lg tracking-tight text-[#1F1618]"
              accentClassName="text-[#7A1C24]"
            />
          </button>

          <div className="hidden md:flex items-center gap-10">
            <button
              type="button"
              onClick={() => go("/home")}
              className="text-sm font-bold uppercase tracking-widest text-[#5C4F51] hover:text-[#7A1C24] transition-colors bg-transparent border-none cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => go("/jobs")}
              className="text-sm font-bold uppercase tracking-widest text-[#5C4F51] hover:text-[#7A1C24] transition-colors bg-transparent border-none cursor-pointer"
            >
              Jobs
            </button>
            <button
              type="button"
              onClick={() => go(isCompanyLoggedIn ? "/companyDash" : "/jobhome")}
              className="text-sm font-bold uppercase tracking-widest text-[#5C4F51] hover:text-[#7A1C24] transition-colors bg-transparent border-none cursor-pointer"
            >
              Companies
            </button>
            <button
              type="button"
              onClick={() => go("/about")}
              className="text-sm font-bold uppercase tracking-widest text-[#7A1C24] bg-transparent border-none cursor-pointer"
            >
              About
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => go("/jobs")}
              className="md:hidden px-3 py-2 rounded-xl border border-[#E4DEC9] bg-[#FFFDF9] text-[11px] font-bold uppercase tracking-wider text-[#1F1618]"
            >
              Jobs
            </button>
            <button
              type="button"
              onClick={() => go("/main")}
              className="bg-[#7A1C24] hover:bg-[#5E1319] text-[#FFFDF9] border border-[#4A1116] px-3.5 sm:px-6 py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider sm:tracking-widest shadow-[0_2px_0_#4A1116] active:scale-95 transition-all whitespace-nowrap"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative pt-28 sm:pt-40 pb-16 sm:pb-24 px-4 sm:px-6 overflow-hidden bg-[#FFFDF9] border-b border-[#E4DEC9]">
        <div
          className="absolute inset-0 -z-10 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 12% 10%, rgba(200, 155, 60, 0.12), transparent 45%), radial-gradient(circle at 90% 90%, rgba(122, 28, 36, 0.08), transparent 45%)",
          }}
        />

        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#7A1C24] text-[10px] font-black uppercase tracking-[0.2em] mb-8">
              <Sparkles size={13} />
              PrepVault · Unified Career Ecosystem
            </div>

            <h1 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tighter leading-[0.95] sm:leading-[0.92] mb-6 sm:mb-8 text-[#1F1618]">
              Build Skills.
              <br />
              <span className="text-[#7A1C24]">Dress Sharp.</span>
              <br />
              Get Hired.
            </h1>

            <div className="mb-8 sm:mb-10">
              <ExpandableText
                text="PrepVault brings together interview video training, timed aptitude rounds, AI resume tools, an executive wardrobe atelier, and verified employer hiring — all in one focused workspace."
                previewChars={110}
                className="text-[#5C4F51] text-base sm:text-lg max-w-lg leading-relaxed"
                buttonClassName="text-[#7A1C24] hover:text-[#5E1319]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => go("/main")}
                className="bg-[#7A1C24] hover:bg-[#5E1319] text-[#FFFDF9] border border-[#4A1116] px-8 py-4 rounded-2xl font-bold flex items-center gap-3 transition-all hover:-translate-y-0.5 shadow-[0_3px_0_#4A1116,0_12px_24px_rgba(122,28,36,0.2)]"
              >
                Explore Workspace <ArrowRight size={18} />
              </button>

              <button
                type="button"
                onClick={() => go("/mainvdo")}
                className="flex items-center gap-2.5 text-[#5C4F51] hover:text-[#7A1C24] font-semibold text-sm transition-colors bg-transparent border-none cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] flex items-center justify-center">
                  <Play size={14} className="text-[#7A1C24] ml-0.5" />
                </div>
                Watch Prep Videos
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9 }}
            className="relative"
          >
            <div className="bg-[#1F1618] border border-[#3D2D31] rounded-[2.5rem] p-8 sm:p-10 text-[#FFFDF9] relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#C89B3C]/12 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-[#7A1C24]/25 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#E4B85A] mb-8">
                  Ecosystem Snapshot
                </p>
                <div className="grid grid-cols-2 gap-5 mb-8">
                  {stats.map((s) => (
                    <div
                      key={s.label}
                      className="bg-white/5 hover:bg-white/10 border border-white/10 transition rounded-2xl p-5"
                    >
                      <div className="text-2xl sm:text-3xl font-black tracking-tight text-[#FFFDF9] mb-1">
                        {s.value}
                      </div>
                      <div className="text-xs text-[#D4C8BA]">{s.label}</div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    "ATS Resume Builder",
                    "Aptitude Practice",
                    "Video Sessions",
                    "Atelier Store",
                    "Verified Hiring",
                  ].map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-semibold bg-white/10 border border-white/10 text-[#E4DEC9] px-3 py-1.5 rounded-full"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -14, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:block absolute -bottom-6 -left-6 bg-[#FFFDF9] border border-[#E4DEC9] shadow-2xl rounded-2xl p-5 max-w-[210px]"
            >
              <div className="p-2 bg-[#F8ECEE] border border-[#E8C9CE] rounded-xl w-fit mb-3">
                <Rocket className="text-[#7A1C24]" size={18} />
              </div>
              <div className="text-2xl font-black text-[#1F1618]">One Vault</div>
              <div className="text-[11px] font-bold text-[#8A6518] uppercase tracking-widest mt-1">
                Prep → Style → Offer
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── PILLAR HIGHLIGHTS BAR ── */}
      <section className="bg-[#F5F2EB] border-b border-[#E4DEC9] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-16">
            {stats.map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="text-center group"
              >
                <div className="text-3xl sm:text-5xl font-black tracking-tighter text-[#1F1618] mb-2 group-hover:text-[#7A1C24] transition-colors">
                  {stat.value}
                </div>
                <div className="text-xs font-black uppercase tracking-[0.18em] text-[#6E6063]">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── MISSION ── */}
      <section className="py-16 sm:py-24 bg-[#FFFDF9] border-b border-[#E4DEC9]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="p-4 bg-[#F8ECEE] rounded-3xl w-fit mx-auto mb-6 sm:mb-8 border border-[#E8C9CE] rotate-3">
            <Zap className="text-[#7A1C24]" size={28} />
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight mb-6 sm:mb-8 text-[#1F1618]">
            Built for candidates who take
            <br />
            <span className="text-[#7A1C24]">every detail seriously.</span>
          </h2>
          <ExpandableText
            text="Preparing for a career breakthrough takes more than memorizing sample questions. It takes structured practice, a crisp resume, confident first-impression attire, and direct access to real opportunities—connected seamlessly in one place."
            previewChars={125}
            className="text-[#5C4F51] text-base sm:text-lg leading-relaxed"
            buttonClassName="text-[#7A1C24] hover:text-[#5E1319]"
          />
        </div>
      </section>

      {/* ── MODULES — all cards protected ── */}
      <section className="py-16 sm:py-24 bg-[#F5F2EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-16 gap-4 sm:gap-8">
            <div>
              <div className="text-[#7A1C24] text-[10px] font-black uppercase tracking-[0.3em] mb-3 sm:mb-4">
                Inside PrepVault
              </div>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-[#1F1618]">
                8 Integrated Modules.
              </h2>
            </div>
            <p className="text-[#5C4F51] text-sm max-w-xs">
              Every tool links directly to your workflow—resumes, prep drills, attire, and active hiring.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {visibleModules.map((m, idx) => (
              <motion.div
                key={m.title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.07 }}
                viewport={{ once: true }}
              >
                <button
                  type="button"
                  onClick={() => go(m.route)}
                  className="w-full text-left bg-[#FFFDF9] p-6 sm:p-8 rounded-3xl border border-[#E4DEC9] group hover:border-[#C89B3C] hover:shadow-xl transition-all duration-300 flex flex-col h-full cursor-pointer"
                >
                  <div
                    className={`w-12 h-12 ${m.color} rounded-2xl flex items-center justify-center text-[#FFFDF9] mb-5 sm:mb-6 group-hover:scale-110 transition-transform`}
                  >
                    <m.icon size={22} />
                  </div>
                  <h3 className="text-base font-black tracking-tight text-[#1F1618] mb-2 sm:mb-3">
                    {m.title}
                  </h3>
                  <p className="text-[#5C4F51] text-sm leading-relaxed flex-1 line-clamp-2 sm:line-clamp-none">
                    {m.desc}
                  </p>
                  <div className="mt-4 sm:mt-5 flex items-center gap-1 text-[#7A1C24] text-xs font-bold group-hover:gap-2 transition-all">
                    Open Module <ArrowRight size={13} />
                  </div>
                </button>
              </motion.div>
            ))}
          </div>
          <MobileListToggle
            hasMore={hasMoreModules}
            isExpandedAll={isAllModulesVisible}
            remainingCount={remainingModulesCount}
            onShowMore={showMoreModules}
            onShowLess={showLessModules}
            moreLabel="Show more modules"
            lessLabel="Show fewer modules"
          />
        </div>
      </section>

      {/* ── VALUES ── */}
      <section className="py-16 sm:py-24 bg-[#FFFDF9] border-y border-[#E4DEC9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 sm:mb-16">
            <div className="text-[#7A1C24] text-[10px] font-black uppercase tracking-[0.3em] mb-3 sm:mb-4">
              Design Philosophy
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-[#1F1618]">
              What Guides PrepVault.
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {visibleValues.map((v, idx) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="bg-[#F5F2EB] p-6 sm:p-8 rounded-3xl border border-[#E4DEC9] group hover:border-[#C89B3C] hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                <div
                  className={`w-12 h-12 ${v.color} rounded-2xl flex items-center justify-center text-[#FFFDF9] mb-5 sm:mb-6 group-hover:scale-110 transition-transform`}
                >
                  <v.icon size={22} />
                </div>
                <h3 className="text-lg font-black tracking-tight text-[#1F1618] mb-2 sm:mb-3">
                  {v.title}
                </h3>
                <ExpandableText
                  text={v.desc}
                  previewChars={95}
                  className="text-[#5C4F51] text-sm leading-relaxed"
                  buttonClassName="text-[#7A1C24] hover:text-[#5E1319]"
                />
              </motion.div>
            ))}
          </div>
          <MobileListToggle
            hasMore={hasMoreValues}
            isExpandedAll={isAllValuesVisible}
            remainingCount={remainingValuesCount}
            onShowMore={showMoreValues}
            onShowLess={showLessValues}
            moreLabel="Show more values"
            lessLabel="Show fewer values"
          />
        </div>
      </section>

      {/* ── WORKFLOW JOURNEY ── */}
      <section className="py-16 sm:py-24 bg-[#F5F2EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 sm:mb-20">
            <div className="text-[#7A1C24] text-[10px] font-black uppercase tracking-[0.3em] mb-3 sm:mb-4">
              How It Works
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-[#1F1618]">
              Four Steps to Offer Day.
            </h2>
          </div>
          <div className="relative border-l-2 border-[#E4DEC9] pl-8 md:pl-20 max-w-4xl mx-auto space-y-10 sm:space-y-16">
            {visibleSteps.map((s, idx) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="relative"
              >
                <div className="absolute -left-[calc(2rem+1px)] md:-left-[calc(5rem+1px)] top-1 w-8 h-8 bg-[#FFFDF9] border-2 border-[#7A1C24] rounded-full flex items-center justify-center shadow-[0_0_0_6px_#F5F2EB]">
                  <div className="w-2.5 h-2.5 bg-[#7A1C24] rounded-full" />
                </div>
                <div className="flex flex-col md:flex-row md:items-start gap-3 md:gap-16">
                  <div className="shrink-0">
                    <span className="text-2xl sm:text-3xl font-black text-[#C89B3C] tracking-tighter block leading-none mb-1">
                      {s.step}
                    </span>
                    <span className="text-[11px] font-black text-[#7A1C24] uppercase tracking-widest">
                      {s.title}
                    </span>
                  </div>
                  <ExpandableText
                    text={s.detail}
                    previewChars={100}
                    className="text-[#5C4F51] text-sm sm:text-base leading-relaxed"
                    buttonClassName="text-[#7A1C24] hover:text-[#5E1319]"
                  />
                </div>
              </motion.div>
            ))}
          </div>
          <MobileListToggle
            hasMore={hasMoreSteps}
            isExpandedAll={isAllStepsVisible}
            remainingCount={remainingStepsCount}
            onShowMore={showMoreSteps}
            onShowLess={showLessSteps}
            moreLabel="Show all steps"
            lessLabel="Show fewer steps"
          />
        </div>
      </section>

      {/* ── WHO PREPVAULT SERVES ── */}
      <section className="py-20 sm:py-24 bg-[#FFFDF9] border-t border-[#E4DEC9]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <div className="text-[#7A1C24] text-[10px] font-black uppercase tracking-[0.3em] mb-4">
              Designed Around Roles
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-[#1F1618]">
              Built for Every Career Stage.
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
            {rolePerspectives.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="bg-[#F5F2EB] border border-[#E4DEC9] rounded-3xl p-7 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFDF9] border border-[#E4DEC9] text-[11px] font-bold text-[#7A1C24] mb-4">
                    <CheckCircle2 size={12} className="text-[#C89B3C]" />
                    {item.badge}
                  </span>
                  <h3 className="text-xl font-black text-[#1F1618] mb-3">{item.title}</h3>
                  <p className="text-[#5C4F51] text-sm sm:text-base leading-relaxed">
                    {item.text}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="px-4 sm:px-6 py-12 bg-[#FFFDF9]">
        <div className="max-w-7xl mx-auto bg-gradient-to-br from-[#7A1C24] to-[#4A1116] rounded-[2.5rem] p-10 sm:p-14 md:p-20 text-center text-[#FFFDF9] relative overflow-hidden shadow-2xl border border-[#3D2D31]">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at 90% 10%, rgba(200, 155, 60, 0.22), transparent 40%), radial-gradient(circle at 10% 90%, rgba(255, 253, 249, 0.08), transparent 40%)",
            }}
          />

          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none mb-6">
              Ready for your next interview?
            </h2>
            <p className="text-[#F3DFB1] text-base sm:text-lg font-medium mb-10 leading-relaxed">
              Practice aptitude, explore video guides, build your resume, dress with confidence,
              and apply directly to verified openings.
            </p>
            <div className="flex flex-wrap justify-center gap-4 sm:gap-5">
              <button
                type="button"
                onClick={() => go("/main")}
                className="bg-[#FFFDF9] text-[#7A1C24] px-8 sm:px-10 py-4 sm:py-5 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-widest hover:bg-[#EFE9DC] active:scale-95 transition-all shadow-xl"
              >
                Open Candidate Hub
              </button>

              <button
                type="button"
                onClick={() => go("/jobhome")}
                className="bg-[#1F1618]/50 text-[#FFFDF9] border border-[#C89B3C]/40 px-8 sm:px-10 py-4 sm:py-5 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-widest hover:bg-[#1F1618] transition-all"
              >
                Browse Hiring Hub
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
