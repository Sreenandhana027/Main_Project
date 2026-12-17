import React, { useRef, useEffect, useState } from "react";
import {
  Sparkles, Brain, Briefcase, Shirt, MessageSquare,
  Rocket, Award, CheckCircle2, ChevronRight, Zap,
  Eye, Heart, Star, Shield, Clock, Smile, Target, Mic
} from "lucide-react";
import Footer from "../../../components/Footer";
import BrandLogo from "../../../components/BrandLogo";
import { navigateBack } from "../../../utils/navigationHistory";
import { ArrowLeft, BookOpen } from "lucide-react";
import { ExpandableText, MobileListToggle, useIsMobile } from "../../../components/ExpandableContent";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link, useNavigate } from "react-router-dom";

gsap.registerPlugin(ScrollTrigger);

/* ─── Tip Card ─── */
const TipCard = ({ tip, index, accentColor, accentLight, accentDark }) => {
  const letters = ["A", "B", "C", "D", "E", "F"];
  return (
    <div
      className="tip-card group relative bg-[#FFFDF9] rounded-2xl border border-[#EFE9DC] overflow-hidden transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/10"
      style={{ "--accent": accentColor }}
    >
      {/* Top color bar */}
      <div className="h-1 w-full" style={{ background: accentColor }} />

      <div className="p-6 sm:p-7">
        {/* Index + tag row */}
        <div className="flex items-center justify-between mb-4">
          <span
            className="text-xs font-semibold tracking-wider uppercase px-3 py-1 rounded-full border"
            style={{ background: accentLight, color: accentDark, borderColor: `${accentColor}30` }}
          >
            {tip.tag}
          </span>
          <span
            className="text-3xl font-bold leading-none select-none"
            style={{ color: accentColor, opacity: 0.35 }}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        {/* Icon circle */}
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 border"
          style={{ background: accentLight, borderColor: `${accentColor}25` }}
        >
          {React.cloneElement(tip.icon, { style: { color: accentColor }, className: "w-5 h-5" })}
        </div>

        {/* Title */}
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 leading-snug">
          {tip.title}
        </h3>

        {/* Desc */}
        <ExpandableText
          text={tip.desc}
          previewChars={90}
          className="text-sm text-gray-500 leading-relaxed"
          buttonClassName="text-[#7A1C24] hover:text-[#5E1319]"
        />

        {/* Bottom hover line */}
        <div
          className="absolute bottom-0 left-0 h-[3px] w-0 group-hover:w-full transition-all duration-500"
          style={{ background: accentColor }}
        />
      </div>
    </div>
  );
};

/* ─── Featured wide card ─── */
const FeaturedCard = ({ tip, accentColor, accentLight, accentDark }) => (
  <div className="tip-card relative rounded-2xl overflow-hidden bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] shadow-2xs transition-all group">
    <div className="h-1.5 w-full bg-[#7A1C24]" />
    <div className="p-6 sm:p-8 flex flex-col md:flex-row gap-6 items-start">
      <div className="shrink-0">
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center border"
          style={{ background: accentLight, borderColor: `${accentColor}30` }}
        >
          {React.cloneElement(tip.icon, { style: { color: accentColor }, className: "w-6 h-6" })}
        </div>
      </div>
      <div className="flex-1">
        <span
          className="text-xs font-semibold tracking-wider uppercase px-3 py-1 rounded-full mb-3 inline-block border"
          style={{ background: accentLight, color: accentDark, borderColor: `${accentColor}30` }}
        >
          {tip.tag} · Featured
        </span>
        <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-2 leading-snug">
          {tip.title}
        </h3>
        <ExpandableText
          text={tip.desc}
          previewChars={110}
          className="text-gray-600 leading-relaxed text-sm md:text-base"
          buttonClassName="text-[#7A1C24] hover:text-[#5E1319]"
        />
      </div>
    </div>
  </div>
);

/* ─── Section colors (aligned with Job Vacancies Teal / Slate / Emerald palette) ─── */
const palette = {
  confidence:   { color: "#0f766e", light: "#f0fdfa", dark: "#115e59" },
  preparation:  { color: "#0284c7", light: "#f0f9ff", dark: "#075985" },
  outfits:      { color: "#059669", light: "#ecfdf5", dark: "#065f46" },
  bodylanguage: { color: "#4f46e5", light: "#eef2ff", dark: "#3730a3" },
};

const Tips = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [expandedTipCats, setExpandedTipCats] = useState({});
  const heroRef = useRef(null);
  const heroImgRef = useRef(null);
  const heroTextRef = useRef(null);
  const heroBadgeRef = useRef(null);
  const heroSubRef = useRef(null);
  const statRefs = useRef([]);
  const sectionRefs = useRef([]);
  const bannerRef = useRef(null);
  const quoteRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(heroBadgeRef.current,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", delay: 0.2 }
      );
      gsap.fromTo(heroTextRef.current,
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: "power4.out", delay: 0.4 }
      );
      gsap.fromTo(heroSubRef.current,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", delay: 0.65 }
      );
      gsap.to(heroImgRef.current, {
        yPercent: 25,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
      statRefs.current.forEach((el) => {
        if (!el) return;
        gsap.fromTo(el,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } }
        );
      });
      sectionRefs.current.forEach((el) => {
        if (!el) return;
        gsap.fromTo(el,
          { x: -60, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 87%" } }
        );
      });
      document.querySelectorAll(".tip-card").forEach((el, i) => {
        gsap.fromTo(el,
          { y: 50, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", delay: (i % 6) * 0.07,
            scrollTrigger: { trigger: el, start: "top 92%" } }
        );
      });
      if (quoteRef.current) {
        gsap.fromTo(quoteRef.current,
          { x: 80, opacity: 0 },
          { x: 0, opacity: 1, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: quoteRef.current, start: "top 82%" } }
        );
      }
      if (bannerRef.current) {
        gsap.fromTo(bannerRef.current,
          { scale: 0.94, opacity: 0 },
          { scale: 1, opacity: 1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: bannerRef.current, start: "top 85%" } }
        );
      }
    });
    return () => ctx.revert();
  }, []);

  const stats = [
    { value: "93%", label: "More confident after preparation", icon: "✦" },
    { value: "3×",  label: "Higher callback rate with proper attire", icon: "✦" },
    { value: "7s",  label: "Time to form a first impression", icon: "✦" },
    { value: "78%", label: "Interviewers judge body language first", icon: "✦" },
  ];

  const tipCategories = [
    {
      id: "confidence", label: "Mindset", title: "Boost Your Confidence",
      icon: <Brain className="w-5 h-5" />,
      tips: [
        { icon: <Zap className="w-5 h-5" />, title: "Power Posing", tag: "Psychology", desc: "Spend 2 minutes in a high-power pose before your interview. Research shows it naturally boosts confidence hormones and reduces stress." },
        { icon: <Heart className="w-5 h-5" />, title: "4-7-8 Breathing", tag: "Wellness", desc: "Inhale 4 seconds, hold 7, exhale 8. This activates your parasympathetic system, immediately lowering anxiety before entering the room." },
        { icon: <Eye className="w-5 h-5" />, title: "Positive Visualization", tag: "Mindset", desc: "Spend 5 minutes nightly visualizing the interview going perfectly. Athletes do this — it creates genuine neural pathways for calmness." },
        { icon: <Star className="w-5 h-5" />, title: "The Affirmation Reset", tag: "Self-Talk", desc: "Write three specific strengths and read them aloud. 'I have led teams' beats 'I am confident' — specificity sticks." },
        { icon: <Smile className="w-5 h-5" />, title: "Smile on Arrival", tag: "Body Language", desc: "Smiling triggers feel-good neurotransmitters. Walk in smiling and you immediately set a warmer, confident tone." },
        { icon: <Shield className="w-5 h-5" />, title: "Prepare for the Worst", tag: "Resilience", desc: "Write down your three biggest fear questions and rehearse calm answers. Removing unknowns eliminates the anxiety spiral." },
      ],
    },
    {
      id: "preparation", label: "Preparation", title: "Elite Interview Preparation",
      icon: <Briefcase className="w-5 h-5" />,
      tips: [
        { icon: <Target className="w-5 h-5" />, title: "The STAR+ Method", tag: "Strategy", desc: "Beyond Situation-Task-Action-Result — add a 'Reflection' to show growth. It signals maturity and genuine self-awareness." },
        { icon: <Briefcase className="w-5 h-5" />, title: "Research the Panelists", tag: "Research", desc: "Look up your interviewers on LinkedIn. Find shared interests or past projects — mentioning it naturally builds instant rapport." },
        { icon: <MessageSquare className="w-5 h-5" />, title: "Reverse Interviewing", tag: "Soft Skills", desc: "Prepare 3 high-value questions: 'How does this role impact the company's 12-month goals?' shows strategic thinking." },
        { icon: <Clock className="w-5 h-5" />, title: "The 48-Hour Rule", tag: "Timing", desc: "Do your deepest research 48 hours before — not the night before. Sleep consolidates information. Day-of is for light review only." },
        { icon: <Mic className="w-5 h-5" />, title: "Record a Mock Interview", tag: "Practice", desc: "Record yourself answering 5 common questions. Watch it back — you'll immediately spot filler words, poor eye contact, and rushed pacing." },
        { icon: <Rocket className="w-5 h-5" />, title: "The 90-Day Proposal", tag: "Advanced", desc: "Prepare a brief 90-day plan for the role. Bring it as a printed document. Almost no candidates do this — it makes you unforgettable." },
      ],
    },
    {
      id: "outfits", label: "Outfit", title: "Dressing for the Role",
      icon: <Shirt className="w-5 h-5" />,
      tips: [
        { icon: <Shirt className="w-5 h-5" />, title: "The 10% Rule", tag: "Attire", desc: "Always dress 10% more formal than the company's daily dress code. It shows respect for the process without looking out of touch." },
        { icon: <Eye className="w-5 h-5" />, title: "Color Psychology", tag: "Psychology", desc: "Navy blue signals trust. Charcoal grey signals authority. Soft white signals clarity. Avoid overly bright colors that distract." },
        { icon: <CheckCircle2 className="w-5 h-5" />, title: "Fit Over Fashion", tag: "Essentials", desc: "A perfectly fitted modest suit outperforms an expensive ill-fitting one. Tailoring a ₹2000 shirt costs ₹300 and transforms your look." },
        { icon: <Star className="w-5 h-5" />, title: "The Shoe Rule", tag: "Details", desc: "Interviewers notice shoes without realizing it. Clean, polished, closed-toe shoes in neutral tones signal professionalism." },
        { icon: <Zap className="w-5 h-5" />, title: "Virtual Professionalism", tag: "Remote", desc: "Even for online interviews, dress fully. It changes your posture, vocal projection, and mental state — you're 'at work'." },
        { icon: <Shield className="w-5 h-5" />, title: "Minimal Accessories", tag: "Polish", desc: "Keep accessories minimal — one watch, stud earrings, one ring max. Less is more. Let your words carry the room." },
      ],
    },
    {
      id: "bodylanguage", label: "Body Language", title: "Communicate Without Words",
      icon: <MessageSquare className="w-5 h-5" />,
      tips: [
        { icon: <Eye className="w-5 h-5" />, title: "Camera Eye Contact", tag: "Video Calls", desc: "On video, look at your camera lens — not the screen. It creates genuine eye contact on their end and signals directness." },
        { icon: <Zap className="w-5 h-5" />, title: "Deliberate Hand Gestures", tag: "Gestures", desc: "Keep hands visible and use them to emphasize key points. Visible hands signal honesty and passion." },
        { icon: <Heart className="w-5 h-5" />, title: "Active Listening Cues", tag: "Listening", desc: "Nod gently and use minimal encouragers while they speak. It shows engagement and builds real conversational rapport." },
        { icon: <Smile className="w-5 h-5" />, title: "The Pause Technique", tag: "Communication", desc: "Pause 2-3 seconds after a hard question. It signals thoughtfulness — not confusion. Rushed answers contain errors." },
        { icon: <Target className="w-5 h-5" />, title: "Open Posture Always", tag: "Posture", desc: "Uncross arms, sit slightly forward, shoulders relaxed but back. Open posture signals confidence and engagement." },
        { icon: <Rocket className="w-5 h-5" />, title: "Mirror & Match", tag: "Rapport", desc: "Subtly mirror the interviewer's energy and pace. This creates unconscious rapport and makes them feel understood." },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col overflow-x-hidden">
      {/* Sticky Navbar */}
      <header className="bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
        <div className="w-full px-3.5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigateBack(navigate, "/maininter")}
              aria-label="Go back"
              className="p-2 rounded-xl border border-[#E4DEC9] text-[#1F1618] hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE]/70 transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <Link to="/maininter" className="focus:outline-none truncate">
              <BrandLogo
                size={30}
                textClassName="text-lg sm:text-2xl font-bold tracking-tight text-[#1F1618]"
                accentClassName="text-[#7A1C24]"
              />
            </Link>
          </div>

          <Link
            to="/shopping"
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-[#FFFDF9] text-xs sm:text-sm font-semibold transition-colors shrink-0 whitespace-nowrap"
          >
            <BookOpen size={14} />
            <span className="sm:hidden">Outfits</span>
            <span className="hidden sm:inline">Interview Outfits</span>
          </Link>
        </div>
      </header>

      {/* ── HERO BAND ── */}
      <section ref={heroRef} className="bg-[#FFFDF9] border-b border-[#E4DEC9] w-full">
        <div className="w-full px-4 sm:px-8 lg:px-12 py-10 sm:py-14">
          <div ref={heroImgRef} className="hidden" />
          <div
            ref={heroBadgeRef}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold mb-4 opacity-0"
          >
            <span>PrepVault · Interview Playbook</span>
          </div>

          <h1
            ref={heroTextRef}
            className="text-3xl sm:text-5xl font-bold tracking-tight text-gray-900 opacity-0 mb-3"
          >
            Own Every <span className="text-[#7A1C24]">Interview.</span>
          </h1>

          <p
            ref={heroSubRef}
            className="text-gray-500 text-sm sm:text-base max-w-2xl leading-relaxed opacity-0"
          >
            Curated strategies for confidence, elite preparation, outfit psychology, and body language — everything you need to walk in and succeed.
          </p>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="py-8 sm:py-10 px-4 sm:px-8 lg:px-12 bg-[#F5F2EB]">
        <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <div
              key={i}
              ref={(el) => (statRefs.current[i] = el)}
              className="stat-card opacity-0 bg-[#FFFDF9] rounded-xl p-5 border border-[#E4DEC9] text-center shadow-2xs"
            >
              <div className="text-2xl sm:text-3xl font-bold text-[#7A1C24] mb-1">
                {s.value}
              </div>
              <div className="text-gray-500 text-xs leading-snug font-medium">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── QUOTE STRIP ── */}
      <section className="py-4 px-4 sm:px-8 lg:px-12">
        <div
          ref={quoteRef}
          className="w-full bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-6 sm:p-8 shadow-2xs opacity-0"
        >
          <p className="text-base sm:text-xl font-medium text-gray-800 italic leading-relaxed">
            &ldquo;The interview is won before you enter the room — in the preparation, the outfit, and the mindset you walk in with.&rdquo;
          </p>
          <p className="text-xs font-semibold text-[#7A1C24] uppercase tracking-wider mt-3">
            PrepVault Philosophy
          </p>
        </div>
      </section>

      {/* ── TIP SECTIONS ── */}
      <div className="w-full px-4 sm:px-8 lg:px-12 py-10 space-y-12 sm:space-y-16">
        {tipCategories.map((cat, catIdx) => {
          const pal = palette[cat.id];
          const regularTips = cat.tips.slice(1);
          const isCatExpanded = !!expandedTipCats[cat.id];
          const shownRegularTips =
            isMobile && !isCatExpanded ? regularTips.slice(0, 2) : regularTips;
          const remainingTipsCount = Math.max(0, regularTips.length - shownRegularTips.length);
          return (
            <section key={cat.id}>
              {/* Section header */}
              <div
                ref={(el) => (sectionRefs.current[catIdx] = el)}
                className="opacity-0 mb-6"
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center border"
                    style={{ background: pal.light, borderColor: `${pal.color}25` }}
                  >
                    {React.cloneElement(cat.icon, { style: { color: pal.color }, className: "w-4 h-4" })}
                  </div>
                  <span
                    className="text-xs font-semibold tracking-wider uppercase px-3 py-1 rounded-full border"
                    style={{ background: pal.light, color: pal.dark, borderColor: `${pal.color}25` }}
                  >
                    {cat.label}
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">
                  {cat.title}
                </h2>
              </div>

              {/* Featured card — tip 0 */}
              <div className="mb-5">
                <FeaturedCard
                  tip={cat.tips[0]}
                  accentColor={pal.color}
                  accentLight={pal.light}
                  accentDark={pal.dark}
                />
              </div>

              {/* Regular grid — tips 1–5 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {shownRegularTips.map((tip, i) => (
                  <TipCard
                    key={i}
                    tip={tip}
                    index={i + 1}
                    accentColor={pal.color}
                    accentLight={pal.light}
                    accentDark={pal.dark}
                  />
                ))}
              </div>
              {isMobile && regularTips.length > 2 && (
                <MobileListToggle
                  hasMore={remainingTipsCount > 0}
                  isExpandedAll={isCatExpanded}
                  remainingCount={remainingTipsCount}
                  onShowMore={() =>
                    setExpandedTipCats((prev) => ({ ...prev, [cat.id]: true }))
                  }
                  onShowLess={() =>
                    setExpandedTipCats((prev) => ({ ...prev, [cat.id]: false }))
                  }
                  moreLabel="Show all tips"
                  lessLabel="Show fewer tips"
                />
              )}
            </section>
          );
        })}

        {/* ── CTA BANNER ── */}
        <div
          ref={bannerRef}
          className="relative rounded-2xl overflow-hidden bg-[#FFFDF9] border border-[#E4DEC9] p-8 sm:p-12 text-center shadow-sm opacity-0"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#E8C9CE] bg-[#F8ECEE] mb-4">
            <Award className="w-4 h-4 text-[#7A1C24]" />
            <span className="text-[#5E1319] text-xs font-semibold uppercase tracking-wider">Level Up</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 mb-3">
            Never Stop <span className="text-[#7A1C24]">Growing.</span>
          </h2>

          <p className="text-gray-500 text-sm sm:text-base max-w-xl mx-auto mb-6 leading-relaxed">
            Pair these interview strategies with curated formal attire designed to help you look sharp and confident from the first impression.
          </p>

          <Link
            to="/shopping"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-white font-semibold text-sm transition-colors"
          >
            Shop Interview Outfits
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Tips;