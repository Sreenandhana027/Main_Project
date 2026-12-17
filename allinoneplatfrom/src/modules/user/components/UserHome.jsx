import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
  Briefcase,
  Building2,
  ShoppingBag,
  GraduationCap,
  CheckCircle2,
  Layers,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import Homeheader from "./Homeheader";
import Footer from "../../../components/Footer";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

const SHOWCASE_MODES = [
  {
    id: "seeker",
    label: "Job Seekers",
    icon: GraduationCap,
    badge: "Unified Career Suite",
    headline: "From First Draft to Final Offer",
    summary:
      "Master timed aptitude rounds, practice interview insights, dress with confidence, and apply directly to curated roles.",
    metricTitle: "Candidate Readiness",
    metricValue: "4-in-1 Hub",
    highlights: [
      "Verified company vacancies & instant tracking",
      "Aptitude practice, video lessons & panel tips",
      "Interview wardrobe & portfolio atelier",
    ],
    img: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "employer",
    label: "Companies",
    icon: Building2,
    badge: "Employer Command",
    headline: "Post Roles & Spot Top Talent",
    summary:
      "Publish structured vacancies with transparent skill tags, review candidate dossiers cleanly, and streamline shortlisting.",
    metricTitle: "Hiring Pipeline",
    metricValue: "Structured",
    highlights: [
      "Rich multi-field vacancy composer & draft mode",
      "Instant applicant status & profile review",
      "Automated candidate job-alert notifications",
    ],
    img: "https://images.unsplash.com/photo-1521790361543-f645cf042ec4?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "atelier",
    label: "Prep & Atelier",
    icon: ShoppingBag,
    badge: "Confidence Studio",
    headline: "Look Sharp, Present Sharper",
    summary:
      "Pair curated formal wear, leather work carry, and resume folios with proven interview preparation playbooks.",
    metricTitle: "Prep Ecosystem",
    metricValue: "End-to-End",
    highlights: [
      "Role-matched 60-second interview kit builder",
      "Color psychology & panel dressing playbook",
      "Seamless cart, wishlist & tracked orders",
    ],
    img: "https://images.pexels.com/photos/298863/pexels-photo-298863.jpeg?auto=compress&cs=tinysrgb&w=900",
  },
];

const JOURNEY_STEPS = [
  {
    step: "01",
    title: "Prepare & Sharpen",
    desc: "Drill quantitative aptitude, watch curated prep videos, and master HR + technical confidence.",
    img: "https://i.pinimg.com/736x/3c/5f/25/3c5f25a0f4bfdeab4466cc8391775763.jpg",
    to: "/inter",
    cta: "Open Prep Studio",
  },
  {
    step: "02",
    title: "Style Your Presence",
    desc: "Explore tailored suiting, polished footwear, and executive work bags in our Atelier store.",
    img: "https://images.pexels.com/photos/298863/pexels-photo-298863.jpeg?auto=compress&cs=tinysrgb&w=800",
    to: "/shopping",
    cta: "Enter Store",
  },
  {
    step: "03",
    title: "Land Verified Roles",
    desc: "Filter open vacancies by department, work mode, and salary—and track every application live.",
    img: "https://images.pexels.com/photos/327540/pexels-photo-327540.jpeg?auto=compress&cs=tinysrgb&w=800",
    to: "/jobs",
    cta: "Browse Vacancies",
  },
];

const PLATFORM_PILLARS = [
  {
    title: "Intuitive Candidate Hub",
    desc: "Manage jobs, applications, prep modules, and wardrobe kits from one cohesive workspace.",
    icon: Layers,
  },
  {
    title: "Direct Employer Pipeline",
    desc: "Structured company listings with clear role specs, compensation types, and live updates.",
    icon: Briefcase,
  },
  {
    title: "Real-Time Alerts",
    desc: "Receive instant notifications when new matching roles go live so you apply early.",
    icon: TrendingUp,
  },
  {
    title: "Trusted Ecosystem",
    desc: "Role-gated access for job seekers, verified employers, and platform moderators.",
    icon: ShieldCheck,
  },
];

function UserHome() {
  const navigate = useNavigate();
  const [modeIdx, setModeIdx] = useState(0);

  const isLoggedIn = !!localStorage.getItem("userToken");
  const activeMode = SHOWCASE_MODES[modeIdx];

  const handleStart = () => {
    if (isLoggedIn) {
      navigate("/main");
    } else {
      navigate("/plslogn");
    }
  };

  const goProtected = (path) => {
    if (isLoggedIn) {
      navigate(path);
    } else {
      navigate("/plslogn");
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F5F2EB] text-[#1F1618] flex flex-col overflow-x-hidden">
        <Homeheader />

        <main className="flex-1 pt-24 sm:pt-28">
          {/* HERO SECTION: EDITORIAL SPLIT + INTERACTIVE SHOWCASE STAGE */}
          <section className="relative w-full px-4 sm:px-8 lg:px-12 pb-12 sm:pb-16">
            <div
              className="pointer-events-none absolute inset-0 opacity-45"
              style={{
                backgroundImage: "radial-gradient(#D8CEB8 1px, transparent 1px)",
                backgroundSize: "28px 28px",
              }}
            />

            <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Narrative Column */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                className="lg:col-span-6 space-y-6"
              >
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFFDF9] border border-[#E4DEC9] shadow-2xs">
                  <span className="w-2 h-2 rounded-full bg-[#7A1C24] animate-pulse" />
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#7A1C24]">
                    PrepVault · Career Ecosystem
                  </span>
                </div>

                <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight leading-[1.06] text-[#1F1618]">
                  Welcome to{" "}
                  <span className="text-gradient">PrepVault</span>
                  <span className="block text-2xl sm:text-3xl font-semibold text-[#5C4F51] mt-2 tracking-normal">
                    Prepare. Present. Get Hired.
                  </span>
                </h1>

                <p className="text-sm sm:text-base text-[#5C4F51] max-w-xl leading-relaxed">
                  A unified platform connecting ambitious job seekers, verified companies, interview
                  training, and curated professional attire—engineered for every step from prep to offer.
                </p>

                {/* Interactive Mode Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {SHOWCASE_MODES.map((m, idx) => {
                    const active = idx === modeIdx;
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setModeIdx(idx)}
                        className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors inline-flex items-center gap-1.5 ${
                          active
                            ? "text-[#FFFDF9] border-[#1F1618]"
                            : "bg-[#FFFDF9] text-[#5C4F51] border-[#E4DEC9] hover:border-[#C89B3C] hover:text-[#1F1618]"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="userHomeModePill"
                            transition={{ type: "spring", stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-[#1F1618]"
                          />
                        )}
                        <Icon size={13} className="relative z-10" />
                        <span className="relative z-10">{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Live Highlights for Selected Mode */}
                <AnimatePresence mode="wait">
                  <motion.ul
                    key={activeMode.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                    className="space-y-2 pt-1"
                  >
                    {activeMode.highlights.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#1F1618]"
                      >
                        <CheckCircle2 size={15} className="text-[#7A1C24] shrink-0" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </motion.ul>
                </AnimatePresence>

                {/* Primary & Secondary Actions */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <motion.button
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleStart}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-[#FFFDF9] border border-[#4A1116] shadow-[0_3px_0_#4A1116,0_10px_24px_rgba(122,28,36,0.2)] text-sm font-bold transition-colors"
                  >
                    <span>{isLoggedIn ? "Open Workspace Hub" : "Start Your Path"}</span>
                    <ArrowRight size={16} />
                  </motion.button>

                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                    <Link
                      to="/about"
                      className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-[#FFFDF9] hover:bg-[#EFE9DC] border border-[#E4DEC9] text-[#1F1618] text-sm font-semibold transition-colors"
                    >
                      Explore Platform
                    </Link>
                  </motion.div>
                </div>
              </motion.div>

              {/* Right Interactive Visual Stage */}
              <div className="lg:col-span-6">
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                  className="relative rounded-3xl bg-[#1F1618] border border-[#3D2D31] p-3.5 sm:p-5 shadow-xl overflow-hidden"
                >
                  <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#C89B3C]/15 blur-3xl" />

                  <div className="relative h-[220px] sm:h-[340px] rounded-2xl overflow-hidden bg-[#2C2023]">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={activeMode.img}
                        src={activeMode.img}
                        alt={activeMode.headline}
                        initial={{ opacity: 0, scale: 1.07 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                        className="w-full h-full object-cover"
                      />
                    </AnimatePresence>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1F1618]/75 via-transparent to-transparent" />

                    {/* Top Brass Floating Pill */}
                    <div className="absolute top-3 left-3 sm:top-4 sm:left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1F1618]/85 backdrop-blur-md border border-[#C89B3C]/45 text-[11px] font-semibold text-[#E4B85A]">
                      <Sparkles size={11} />
                      {activeMode.badge}
                    </div>

                    {/* Floating Metric Card (sm+ cleanly tucked) */}
                    <div className="hidden sm:block absolute top-4 right-4 rounded-xl bg-[#FFFDF9]/95 backdrop-blur-md border border-[#E4DEC9] px-3 py-2 text-right shadow-md">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6E6063]">
                        {activeMode.metricTitle}
                      </p>
                      <p className="text-sm font-extrabold text-[#7A1C24]">{activeMode.metricValue}</p>
                    </div>
                  </div>

                  {/* Clean Dedicated Caption Footer Inside Frame (Zero overlap on mobile!) */}
                  <div className="pt-4 px-1.5 pb-1 text-[#FFFDF9]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeMode.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.3 }}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <h2 className="text-lg sm:text-xl font-bold leading-snug">
                            {activeMode.headline}
                          </h2>
                          <p className="text-xs sm:text-sm text-[#D4C8BA] mt-1 leading-relaxed">
                            {activeMode.summary}
                          </p>
                        </div>
                        <div className="sm:hidden inline-flex items-center gap-2 self-start px-3 py-1 rounded-lg bg-white/10 border border-white/10 text-xs font-semibold text-[#E4B85A]">
                          <span>{activeMode.metricTitle}:</span>
                          <span className="text-white">{activeMode.metricValue}</span>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* SECTION 2: 3-STEP COLOR EDITORIAL JOURNEY */}
          <section className="w-full px-4 sm:px-8 lg:px-12 py-10 sm:py-14 bg-[#FFFDF9] border-y border-[#E4DEC9]">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#7A1C24] mb-1">
                    Your 3-Stage Path
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F1618]">
                    Built for every milestone <span className="text-[#7A1C24]">to offer day</span>
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleStart}
                  className="text-xs sm:text-sm font-semibold text-[#7A1C24] hover:underline inline-flex items-center gap-1 self-start sm:self-auto"
                >
                  Open Hub <ArrowRight size={14} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                {JOURNEY_STEPS.map((card, idx) => (
                  <motion.div
                    key={card.step}
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: idx * 0.08, ease: EASE_OUT_EXPO }}
                    whileHover={{ y: -6 }}
                    onClick={() => goProtected(card.to)}
                    className="group cursor-pointer bg-[#F5F2EB] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-2xl overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="relative h-52 overflow-hidden bg-[#2C2023]">
                      <img
                        src={card.img}
                        alt={card.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-lg bg-[#1F1618]/90 border border-[#C89B3C]/50 text-xs font-bold text-[#E4B85A] tabular-nums">
                        {card.step}
                      </span>
                    </div>

                    <div className="p-5 bg-[#FFFDF9] flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold text-[#1F1618] group-hover:text-[#7A1C24] transition-colors">
                          {card.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#5C4F51] mt-1.5 leading-relaxed">
                          {card.desc}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7A1C24] group-hover:gap-2.5 transition-all">
                        {card.cta} <ArrowRight size={13} />
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 3: WHY PREPVAULT — ESPRESSO & IVORY BENTO MANIFESTO */}
          <section className="w-full px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                className="lg:col-span-5 bg-[#1F1618] text-[#FFFDF9] rounded-3xl p-7 sm:p-9 border border-[#3D2D31] flex flex-col justify-between relative overflow-hidden"
              >
                <div className="pointer-events-none absolute -bottom-16 -right-16 w-56 h-56 rounded-full bg-[#7A1C24]/30 blur-3xl" />
                <div className="relative z-10 space-y-4">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#E4B85A]">
                    <Sparkles size={12} /> Why PrepVault
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
                    Everything serious candidates need, stitched together cleanly.
                  </h2>
                  <p className="text-xs sm:text-sm text-[#D4C8BA] leading-relaxed">
                    Instead of juggling disconnected job boards, random PDF tips, and generic stores,
                    PrepVault gives every candidate and company a single calm atelier.
                  </p>
                </div>

                <div className="relative z-10 pt-6 mt-6 border-t border-white/10">
                  <motion.button
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleStart}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#94242E] text-[#FFFDF9] text-sm font-semibold transition-colors"
                  >
                    {isLoggedIn ? "Go to Command Hub" : "Join PrepVault"}
                    <ArrowRight size={15} />
                  </motion.button>
                </div>
              </motion.div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PLATFORM_PILLARS.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.4, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
                      whileHover={{ y: -4 }}
                      className="bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-2xl p-5 sm:p-6 shadow-2xs transition-colors flex flex-col justify-between gap-3"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#F8ECEE] border border-[#EFE1E3] text-[#7A1C24] flex items-center justify-center">
                        <Icon size={18} />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-[#1F1618]">{item.title}</h3>
                        <p className="text-xs sm:text-sm text-[#5C4F51] mt-1 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}

export default UserHome;
