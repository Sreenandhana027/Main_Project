import React, { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Briefcase,
  FileText,
  GraduationCap,
  ShoppingBag,
  Sparkles,
  User,
  Video,
  BookOpen,
} from "lucide-react";
import Homeheader from "./Homeheader";
import Footer from "../../../components/Footer";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

function getFirstName() {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const name = parsed?.username || parsed?.name || "";
    return String(name).trim().split(/\s+/)[0] || null;
  } catch {
    return null;
  }
}

function MainDashboard() {
  const navigate = useNavigate();
  const firstName = useMemo(() => getFirstName(), []);

  const openExternal = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-[#F5F2EB] text-[#1F1618] min-h-screen flex flex-col overflow-x-hidden">
        <Homeheader />

        <main className="flex-1 pt-24 sm:pt-28 pb-14">
          <section className="relative w-full px-4 sm:px-8 lg:px-12">
            {/* Subtle architectural linen dot texture */}
            <div
              className="pointer-events-none absolute inset-0 opacity-45"
              style={{
                backgroundImage: "radial-gradient(#D8CEB8 1px, transparent 1px)",
                backgroundSize: "28px 28px",
              }}
            />

            <div className="relative z-10 max-w-7xl mx-auto space-y-6 sm:space-y-8">
              {/* COMPACT WORKSPACE HEADER & MOBILE-BALANCED UTILITY BAR */}
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-2">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                  className="space-y-2.5"
                >
                  <div className="inline-flex items-center gap-2 bg-[#FFFDF9] border border-[#E4DEC9] px-3.5 py-1.5 rounded-full shadow-2xs">
                    <span className="w-2 h-2 bg-[#7A1C24] rounded-full animate-pulse" />
                    <span className="text-[11px] font-bold text-[#7A1C24] uppercase tracking-widest">
                      {firstName ? `${firstName}'s Career Bento` : "All-in-One Career Bento"}
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1F1618] leading-[1.08]">
                    Build Your Career,{" "}
                    <span className="text-gradient">
                      {firstName ? `${firstName}.` : "On Your Terms."}
                    </span>
                  </h1>

                  <p className="text-sm sm:text-base text-[#5C4F51] max-w-xl leading-relaxed">
                    Launch resumes, prep modules, verified roles, and executive attire directly from
                    your personal workspace grid.
                  </p>
                </motion.div>

                {/* Mobile-only quick strip (hidden on md+ / laptop view) */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT_EXPO }}
                  className="grid grid-cols-3 gap-2 md:hidden"
                >
                  <Link
                    to="/my-application"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-2 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] text-xs font-semibold text-[#1F1618] transition-colors shadow-2xs"
                  >
                    <Briefcase size={13} className="text-[#7A1C24] shrink-0" />
                    <span className="truncate">Applied</span>
                  </Link>
                  <Link
                    to="/notifications"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-2 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] text-xs font-semibold text-[#1F1618] transition-colors shadow-2xs"
                  >
                    <Bell size={13} className="text-[#7A1C24] shrink-0" />
                    <span className="truncate">Alerts</span>
                  </Link>
                  <Link
                    to="/Usersettings"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-2 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] text-xs font-semibold text-[#1F1618] transition-colors shadow-2xs"
                  >
                    <User size={13} className="text-[#7A1C24] shrink-0" />
                    <span className="truncate">Profile</span>
                  </Link>
                </motion.div>
              </div>

              {/* ASYMMETRIC EDITORIAL BENTO GRID (4 UNIQUE INTERACTIVE CARDS) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
                {/* 1. FLAGSHIP WIDE CARD: JOB VACANCIES (7 Cols) */}
                <motion.div
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                  whileHover={{ y: -4 }}
                  className="lg:col-span-7 bg-[#1F1618] text-[#FFFDF9] border border-[#3D2D31] rounded-3xl overflow-hidden shadow-lg grid grid-cols-1 sm:grid-cols-12"
                >
                  {/* Visual Column (top on mobile, right on sm+) */}
                  <div className="relative h-44 sm:h-auto sm:col-span-5 sm:order-2 overflow-hidden bg-[#2C2023]">
                    <img
                      src="https://images.pexels.com/photos/327540/pexels-photo-327540.jpeg?auto=compress&cs=tinysrgb&w=900"
                      alt="Job Vacancies"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1F1618]/85 via-transparent to-transparent sm:bg-gradient-to-r sm:from-[#1F1618] sm:via-[#1F1618]/25 sm:to-transparent" />
                    <span className="absolute top-3.5 left-3.5 sm:left-auto sm:right-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1F1618]/90 border border-[#C89B3C]/50 text-[11px] font-semibold text-[#E4B85A]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C89B3C] animate-pulse" />
                      Live Listings
                    </span>
                  </div>

                  {/* Narrative Column */}
                  <div className="p-5 sm:p-7 sm:col-span-7 sm:order-1 flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#7A1C24] text-[#FFFDF9] flex items-center justify-center shrink-0">
                          <Briefcase size={17} />
                        </div>
                        <span className="text-[11px] font-bold uppercase tracking-widest text-[#E4B85A]">
                          01 · Career Hub
                        </span>
                      </div>

                      <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                        Verified Job Vacancies
                      </h2>

                      <p className="text-xs sm:text-sm text-[#D4C8BA] leading-relaxed">
                        Browse active company openings with complete skill specs, salary types, and
                        live application tracking.
                      </p>

                      {/* Clean mobile-wrapping quick jump chips */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Link
                          to="/jobs"
                          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 text-[11px] font-medium text-[#FFFDF9] transition-colors"
                        >
                          All Openings
                        </Link>
                        <Link
                          to="/my-application"
                          className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 text-[11px] font-medium text-[#FFFDF9] transition-colors"
                        >
                          My Applications
                        </Link>
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate("/jobhome")}
                      className="w-full sm:w-fit inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#94242E] text-[#FFFDF9] border border-[#C89B3C]/35 text-xs sm:text-sm font-bold transition-colors"
                    >
                      <span>Explore Job Hub</span>
                      <ArrowRight size={15} />
                    </motion.button>
                  </div>
                </motion.div>

                {/* 2. TOP RIGHT CARD: CAREER SHOPPING (5 Cols) */}
                <motion.div
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
                  whileHover={{ y: -4 }}
                  className="lg:col-span-5 bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="relative h-44 sm:h-48 overflow-hidden bg-[#EFE9DC]">
                    <img
                      src="https://images.pexels.com/photos/298863/pexels-photo-298863.jpeg?auto=compress&cs=tinysrgb&w=900"
                      alt="Career Shopping"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                    <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1F1618]/90 border border-[#C89B3C]/50 text-[11px] font-semibold text-[#E4B85A]">
                      500+ Curated Pieces
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-widest text-[#8A6518]">
                          02 · PrepVault Atelier
                        </span>
                        <ShoppingBag size={16} className="text-[#7A1C24]" />
                      </div>
                      <h2 className="text-xl font-extrabold text-[#1F1618]">
                        Career Wardrobe &amp; Gear
                      </h2>
                      <p className="text-xs sm:text-sm text-[#5C4F51] leading-relaxed">
                        Tailored suiting, formal footwear, bags, and our 60-Second Interview Kit builder.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-[#EFE9DC]">
                      <div className="flex items-center gap-2">
                        <Link
                          to="/newarrival"
                          className="text-xs font-semibold text-[#5C4F51] hover:text-[#7A1C24]"
                        >
                          New Arrivals
                        </Link>
                        <span className="text-[#D8CEB8]">·</span>
                        <Link
                          to="/cart"
                          className="text-xs font-semibold text-[#5C4F51] hover:text-[#7A1C24]"
                        >
                          Cart
                        </Link>
                      </div>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => navigate("/shopping")}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-[#FFFDF9] text-xs font-bold transition-colors"
                      >
                        <span>Enter Store</span>
                        <ArrowRight size={13} />
                      </motion.button>
                    </div>
                  </div>
                </motion.div>

                {/* 3. BOTTOM LEFT CARD: RESUME BUILDER (5 Cols) */}
                <motion.div
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                  whileHover={{ y: -4 }}
                  className="lg:col-span-5 bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="relative h-44 sm:h-48 overflow-hidden bg-[#EFE9DC]">
                    <img
                      src="https://i.pinimg.com/736x/d4/4a/3a/d44a3accbfeafacb48f951ae70336700.jpg"
                      alt="Resume Builder"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                    <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1F1618]/90 border border-[#C89B3C]/50 text-[11px] font-semibold text-[#E4B85A]">
                      <Sparkles size={11} /> AI-Powered ATS
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-widest text-[#8A6518]">
                          03 · Document Studio
                        </span>
                        <FileText size={16} className="text-[#7A1C24]" />
                      </div>
                      <h2 className="text-xl font-extrabold text-[#1F1618]">
                        Smart Resume Builder
                      </h2>
                      <p className="text-xs sm:text-sm text-[#5C4F51] leading-relaxed">
                        Create ATS-friendly resumes with clean templates, skill scoring, and instant PDF export.
                      </p>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => openExternal("https://resume-builder-fronend.onrender.com")}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EFE9DC] hover:bg-[#7A1C24] text-[#1F1618] hover:text-[#FFFDF9] border border-[#E4DEC9] hover:border-[#7A1C24] text-xs sm:text-sm font-bold transition-colors"
                    >
                      <span>Launch Resume Studio</span>
                      <ArrowUpRight size={15} />
                    </motion.button>
                  </div>
                </motion.div>

                {/* 4. BOTTOM RIGHT WIDE CARD: INTERVIEW PREP + 3 SUB-TOOL TILES (7 Cols) */}
                <motion.div
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
                  whileHover={{ y: -4 }}
                  className="lg:col-span-7 bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="relative h-44 sm:h-48 overflow-hidden bg-[#2C2023]">
                    <img
                      src="https://i.pinimg.com/736x/3c/5f/25/3c5f25a0f4bfdeab4466cc8391775763.jpg"
                      alt="Interview Prep"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1F1618]/75 via-transparent to-transparent" />
                    <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1F1618]/90 border border-[#C89B3C]/50 text-[11px] font-semibold text-[#E4B85A]">
                      1000+ Questions &amp; Guides
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-widest text-[#8A6518]">
                          04 · Prep Studio
                        </span>
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#1F1618]">
                          Interview Preparation Hub
                        </h2>
                        <p className="text-xs sm:text-sm text-[#5C4F51] max-w-lg leading-relaxed">
                          Jump straight into aptitude drills, video masterclasses, or interview confidence tips.
                        </p>
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => navigate("/inter")}
                        className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-[#FFFDF9] text-xs font-bold transition-colors"
                      >
                        <span>Open Hub</span>
                        <ArrowRight size={14} />
                      </motion.button>
                    </div>

                    {/* 3 Direct Interactive Sub-Module Tiles (clean stack on mobile, 3-col on sm+) */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#EFE9DC]">
                      <Link
                        to="/aptitude"
                        className="group flex items-center gap-2.5 p-3 rounded-xl bg-[#F5F2EB] hover:bg-[#F8ECEE] border border-[#E4DEC9] hover:border-[#D9A7AE] transition-colors"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#FFFDF9] text-[#7A1C24] flex items-center justify-center shrink-0">
                          <GraduationCap size={15} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1F1618] group-hover:text-[#7A1C24] truncate">
                            Aptitude Test
                          </p>
                          <p className="text-[10px] text-[#6E6063] truncate">Timed Practice</p>
                        </div>
                      </Link>

                      <Link
                        to="/mainvdo"
                        className="group flex items-center gap-2.5 p-3 rounded-xl bg-[#F5F2EB] hover:bg-[#F8ECEE] border border-[#E4DEC9] hover:border-[#D9A7AE] transition-colors"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#FFFDF9] text-[#7A1C24] flex items-center justify-center shrink-0">
                          <Video size={15} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1F1618] group-hover:text-[#7A1C24] truncate">
                            Prep Videos
                          </p>
                          <p className="text-[10px] text-[#6E6063] truncate">Curated Talks</p>
                        </div>
                      </Link>

                      <Link
                        to="/tips"
                        className="group flex items-center gap-2.5 p-3 rounded-xl bg-[#F5F2EB] hover:bg-[#F8ECEE] border border-[#E4DEC9] hover:border-[#D9A7AE] transition-colors"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#FFFDF9] text-[#7A1C24] flex items-center justify-center shrink-0">
                          <BookOpen size={15} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1F1618] group-hover:text-[#7A1C24] truncate">
                            Tips &amp; Attire
                          </p>
                          <p className="text-[10px] text-[#6E6063] truncate">Playbooks</p>
                        </div>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}

export default MainDashboard;
