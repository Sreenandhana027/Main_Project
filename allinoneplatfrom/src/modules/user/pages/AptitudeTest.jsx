import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, RotateCcw } from "lucide-react";
import { getAptitudeQuestionsAPI } from "../../../services/AllAPI";
import BrandLogo from "../../../components/BrandLogo";
import Footer from "../../../components/Footer";
import { navigateBack } from "../../../utils/navigationHistory";

const CATEGORIES = [
  { key: "quant", label: "Quantitative", icon: "∑" },
  { key: "logical", label: "Logical Reasoning", icon: "⬡" },
  { key: "verbal", label: "Verbal Ability", icon: "Aa" },
];

function AptitudeTest() {
  const navigate = useNavigate();
  const [allQuestions, setAllQuestions] = useState({ quant: [], logical: [], verbal: [] });
  const [category, setCategory] = useState("quant");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        const res = await getAptitudeQuestionsAPI();
        if (res.status === 200 && Array.isArray(res.data)) {
          const data = res.data;
          setAllQuestions({
            quant: data.filter((q) => q.category === "quant"),
            logical: data.filter((q) => q.category === "logical"),
            verbal: data.filter((q) => q.category === "verbal"),
          });
        }
      } catch (err) {
        console.error("Failed to fetch questions:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  const currentCategoryQuestions = allQuestions[category] || [];
  const currentQuestion = currentCategoryQuestions[currentIndex];
  const totalQuestions = currentCategoryQuestions.length;
  const selectedOption = currentQuestion ? answers[currentQuestion._id] || "" : "";
  const activeCat = CATEGORIES.find((c) => c.key === category);

  useEffect(() => {
    if (loading || !currentQuestion || showResult) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [loading, currentQuestion?._id, showResult]);

  useEffect(() => {
    if (!loading && currentQuestion && !showResult && timeLeft === 0) {
      handleNext();
    }
  }, [timeLeft]);

  useEffect(() => {
    setTimeLeft(45);
  }, [currentIndex, category]);

  const handleOptionSelect = (option) => {
    if (!currentQuestion || showAnswer) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion._id]: option }));
    setShowAnswer(true);
  };

  const handleNext = () => {
    if (!currentQuestion) return;
    const selected = answers[currentQuestion._id];
    if (selected === currentQuestion.answer) setScore((prev) => prev + 1);
    setShowAnswer(false);
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setShowResult(true);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setShowAnswer(false);
    }
  };

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setCurrentIndex(0);
    setAnswers({});
    setScore(0);
    setShowAnswer(false);
    setShowResult(false);
    setTimeLeft(45);
  };

  const restartTest = () => {
    setCurrentIndex(0);
    setAnswers({});
    setScore(0);
    setShowResult(false);
    setShowAnswer(false);
    setTimeLeft(45);
  };

  const progress = totalQuestions > 0 ? ((currentIndex + 1) / totalQuestions) * 100 : 0;
  const timerPct = (timeLeft / 45) * 100;
  const timerStroke = timeLeft < 10 ? "#dc2626" : timeLeft < 20 ? "#d97706" : "#0f766e";

  const TopNavbar = () => (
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

        <span className="px-3 py-1.5 rounded-xl bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold shrink-0 whitespace-nowrap">
          Aptitude
          <span className="hidden sm:inline"> Practice</span>
        </span>
      </div>
    </header>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
        <TopNavbar />
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-20">
          <div className="w-10 h-10 rounded-full border-3 border-[#E4DEC9] border-t-[#7A1C24] animate-spin mb-4" />
          <p className="text-sm text-gray-500 font-medium">Loading aptitude questions...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (showResult) {
    const pct = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const passed = pct >= 70;
    return (
      <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
        <TopNavbar />
        <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-10 sm:py-16 flex items-center justify-center">
          <div className="w-full max-w-md bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl p-8 sm:p-10 text-center shadow-sm">
            <div className="relative w-28 h-28 mx-auto mb-6">
              <svg viewBox="0 0 120 120" className="w-28 h-28 -rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke={passed ? "#0f766e" : "#d97706"}
                  strokeWidth="8"
                  strokeDasharray={`${(2 * Math.PI * 52 * pct) / 100} ${2 * Math.PI * 52}`}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold text-gray-900">{pct}%</span>
              </div>
            </div>

            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#7A1C24] mb-1">
              Test Completed
            </p>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {passed ? "Well done!" : "Keep practising"}
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              You scored <strong className="text-gray-900">{score}</strong> out of {totalQuestions}
            </p>

            <div
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold border mb-7 ${
                passed
                  ? "bg-[#F8ECEE] border-[#E8C9CE] text-[#5E1319]"
                  : "bg-amber-50 border-amber-200 text-amber-800"
              }`}
            >
              <CheckCircle2 size={14} />
              {passed ? "Interview ready" : "Room to grow — try again"}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={restartTest}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-white text-sm font-semibold transition-colors"
              >
                <RotateCcw size={15} />
                Retake Test
              </button>
              <Link
                to="/maininter"
                className="flex-1 inline-flex items-center justify-center px-5 py-3 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:bg-gray-50 text-gray-700 text-sm font-semibold transition-colors"
              >
                Prep Hub
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const optionLetters = ["A", "B", "C", "D"];

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
      <TopNavbar />

      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">
              Aptitude <span className="text-[#7A1C24]">practice test</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Choose a category and complete each timed question to evaluate your readiness.
            </p>
          </div>

          {/* Category Tabs */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 mb-7">
            {CATEGORIES.map((cat) => {
              const active = category === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleCategoryChange(cat.key)}
                  className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                    active
                      ? "bg-[#F8ECEE] border-[#D4B16A] text-[#5E1319] font-semibold shadow-2xs"
                      : "bg-[#FFFDF9] border-[#E4DEC9] text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <span className="text-base sm:text-lg leading-none">{cat.icon}</span>
                  <span className="text-[11px] sm:text-xs leading-tight">{cat.label}</span>
                </button>
              );
            })}
          </div>

          {!currentQuestion ? (
            <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-12 text-center shadow-2xs">
              <p className="text-base font-semibold text-gray-900">
                No questions yet in this category
              </p>
              <p className="text-sm text-gray-500 mt-1">
                Try another category or ask your admin to add questions.
              </p>
            </div>
          ) : (
            <>
              {/* Progress & Timer */}
              <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-4 sm:p-5 mb-5 shadow-2xs flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="text-gray-500">
                      Question <strong className="text-gray-900">{currentIndex + 1}</strong> / {totalQuestions}
                    </span>
                    <span className="text-gray-500">
                      Score: <strong className="text-[#7A1C24]">{score}</strong>
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#7A1C24] rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 48 48" className="w-12 h-12 -rotate-90">
                    <circle cx="24" cy="24" r="20" fill="none" stroke="#e5e7eb" strokeWidth="3.5" />
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      fill="none"
                      stroke={timerStroke}
                      strokeWidth="3.5"
                      strokeDasharray={`${(2 * Math.PI * 20 * timerPct) / 100} ${2 * Math.PI * 20}`}
                      strokeLinecap="round"
                      className="transition-all duration-700"
                    />
                  </svg>
                  <span
                    className="absolute text-xs font-bold tabular-nums"
                    style={{ color: timerStroke }}
                  >
                    {timeLeft}
                  </span>
                </div>
              </div>

              {/* Question Card */}
              <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-5 sm:p-7 mb-4 shadow-2xs">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-[11px] font-semibold uppercase tracking-wider mb-4">
                  <span>{activeCat?.icon}</span>
                  <span>{activeCat?.label}</span>
                  <Clock size={11} className="ml-1 text-[#7A1C24]" />
                </div>
                <h2 className="text-base sm:text-lg font-medium text-gray-900 leading-relaxed">
                  {currentQuestion.question}
                </h2>
              </div>

              {/* Options */}
              <div className="space-y-2.5 mb-6">
                {currentQuestion.options.map((option, index) => {
                  const isSelected = selectedOption === option;
                  const isCorrect = currentQuestion.answer === option;

                  let cardClass =
                    "bg-[#FFFDF9] border-[#E4DEC9] hover:border-[#D4B16A] hover:bg-[#F8ECEE]/50 text-gray-800";
                  let badgeClass = "bg-gray-100 text-gray-500";
                  let badgeText = optionLetters[index];

                  if (showAnswer) {
                    if (isCorrect) {
                      cardClass = "bg-emerald-50 border-emerald-300 text-emerald-900";
                      badgeClass = "bg-emerald-100 text-emerald-700";
                      badgeText = "✓";
                    } else if (isSelected) {
                      cardClass = "bg-rose-50 border-rose-300 text-rose-900";
                      badgeClass = "bg-rose-100 text-rose-700";
                      badgeText = "✕";
                    } else {
                      cardClass = "bg-[#FFFDF9] border-[#E4DEC9] text-gray-400 opacity-60";
                    }
                  } else if (isSelected) {
                    cardClass = "bg-[#F8ECEE] border-[#C89B3C] text-[#4A1116]";
                    badgeClass = "bg-[#F8ECEE] text-[#7A1C24]";
                  }

                  return (
                    <button
                      key={index}
                      type="button"
                      disabled={showAnswer}
                      onClick={() => handleOptionSelect(option)}
                      className={`w-full text-left flex items-center gap-3.5 border rounded-xl px-4 py-3.5 transition-all shadow-2xs ${cardClass}`}
                    >
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${badgeClass}`}
                      >
                        {badgeText}
                      </span>
                      <span className="text-sm leading-snug font-medium">{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* Controls */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={currentIndex === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ArrowLeft size={15} />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!selectedOption}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-white text-xs sm:text-sm font-semibold disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  <span>{currentIndex === totalQuestions - 1 ? "Finish Test" : "Next Question"}</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default AptitudeTest;
