import { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";
import ConfirmDialog from "../../../components/ConfirmDialog";
import Pagination from "../../../components/Pagination";
import AdminPageHeader from "../components/AdminPageHeader";
import {
  getAptitudeQuestionsAPI,
  addAptitudeQuestionAPI,
  updateAptitudeQuestionAPI,
  deleteAptitudeQuestionAPI
} from "../../../services/AllAPI";
import {
  Plus, Edit, Trash, X, Brain,
  Calculator, MessageSquare, Lightbulb, CheckCircle2, Circle
} from "lucide-react";

const QUESTIONS_PER_PAGE = 5;

const CATEGORIES = [
  { key: "all",     label: "All",               icon: Brain },
  { key: "quant",   label: "Quantitative",      icon: Calculator },
  { key: "logical", label: "Logical Reasoning", icon: Lightbulb },
  { key: "verbal",  label: "Verbal Ability",    icon: MessageSquare },
];

const CATEGORY_COLORS = {
  quant:   { tab: "border-blue-500 text-blue-400 bg-blue-500/10",   badge: "border-blue-800 text-blue-400 bg-blue-500/10" },
  logical: { tab: "border-amber-500 text-amber-400 bg-amber-500/10", badge: "border-amber-800 text-amber-400 bg-amber-500/10" },
  verbal:  { tab: "border-rose-500 text-rose-400 bg-rose-500/10",   badge: "border-rose-800 text-rose-400 bg-rose-500/10" },
  all:     { tab: "border-zinc-400 text-white bg-white/10",          badge: "" },
};

const OPTION_LABELS = ["A", "B", "C", "D"];

const EMPTY_FORM = {
  question: "",
  options: ["", "", "", ""],
  answer: "",
  category: "quant"
};

export default function ManageAptitudeQuestions() {
  const [allQuestions, setAllQuestions]     = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [currentPage, setCurrentPage]       = useState(1);
  const [isModalOpen, setIsModalOpen]       = useState(false);
  const [isEditing, setIsEditing]           = useState(false);
  const [currentId, setCurrentId]           = useState(null);
  const [form, setForm]                     = useState(EMPTY_FORM);
  const [loading, setLoading]               = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [editConfirmQ, setEditConfirmQ]     = useState(null);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const res = await getAptitudeQuestionsAPI("");
      if (res.status === 200) setAllQuestions(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load questions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadQuestions(); }, []);

  const questions = useMemo(() => (
    activeCategory === "all"
      ? allQuestions
      : allQuestions.filter(q => q.category === activeCategory)
  ), [allQuestions, activeCategory]);

  const totalPages = Math.max(1, Math.ceil(questions.length / QUESTIONS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedQuestions = useMemo(() => {
    const start = (safePage - 1) * QUESTIONS_PER_PAGE;
    return questions.slice(start, start + QUESTIONS_PER_PAGE);
  }, [questions, safePage]);

  const getCount = (cat) =>
    cat === "all" ? allQuestions.length : allQuestions.filter(q => q.category === cat).length;

  const handleOpenModal = (question = null) => {
    if (question) {
      setIsEditing(true);
      setCurrentId(question._id);
      setForm({
        question: question.question,
        options:  [...question.options],
        answer:   question.answer,
        category: question.category
      });
    } else {
      setIsEditing(false);
      setCurrentId(null);
      setForm(EMPTY_FORM);
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => setIsModalOpen(false);

  const handleOptionChange = (index, value) => {
    const updated = [...form.options];
    updated[index] = value;
    // Clear answer if the option it matched changed
    const newAnswer = form.answer === form.options[index] ? "" : form.answer;
    setForm({ ...form, options: updated, answer: newAnswer });
  };

  const handleSave = async () => {
    const { question, options, answer, category } = form;
    if (!question.trim()) { toast.error("Please enter a question."); return; }
    if (options.some(o => !o.trim())) { toast.error("Please fill in all 4 options."); return; }
    if (!answer) { toast.error("Please select the correct answer."); return; }
    if (!options.includes(answer)) { toast.error("Correct answer must match one of the options."); return; }
    try {
      if (isEditing) {
        const res = await updateAptitudeQuestionAPI(currentId, form);
        if (!res?.data?.message) toast.success("Question updated successfully.");
      } else {
        const res = await addAptitudeQuestionAPI(form);
        if (!res?.data?.message) toast.success("Question added successfully.");
      }
      handleCloseModal();
      loadQuestions();
    } catch (err) {
      if (!err?.response) return;
      if (!err?.response?.data?.message) toast.error("Failed to save question.");
    }
  };

  const confirmDelete = async () => {
    const id = deleteTargetId;
    setDeleteTargetId(null);
    if (!id) return;
    try {
      const res = await deleteAptitudeQuestionAPI(id);
      if (!res?.data?.message) toast.success("Question deleted.");
      loadQuestions();
    } catch (err) {
      if (!err?.response) return;
      if (!err?.response?.data?.message) toast.error("Failed to delete question.");
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f11] text-[#e8e8e8] px-6 md:px-10 py-8 font-sans">
      <AdminPageHeader
        eyebrow="APTITUDE EVALUATION"
        title="Manage Aptitude Questions"
        subtitle={`${questions.length} question${questions.length !== 1 ? "s" : ""} in ${activeCategory === "all" ? "All Categories" : activeCategory}`}
        actions={
          <button
            type="button"
            onClick={() => handleOpenModal()}
            className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white border border-violet-500/40 px-4 py-2 rounded-lg text-sm font-semibold transition"
          >
            <Plus size={16} /> Add Question
          </button>
        }
      />

      {/* CATEGORY TABS */}
      <div className="mb-6 flex flex-wrap gap-2">
        {CATEGORIES.map(({ key, label, icon: Icon }) => {
          const isActive = activeCategory === key;
          const colors = CATEGORY_COLORS[key] || CATEGORY_COLORS.all;
          return (
            <button
              key={key}
              onClick={() => {
                setActiveCategory(key);
                setCurrentPage(1);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-semibold transition-all duration-150
                ${isActive ? colors.tab : "border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-200 bg-[#131316]"}`}
            >
              <Icon size={14} />
              {label}
              <span className={`text-xs px-2 py-0.5 rounded-md font-mono ${isActive ? "bg-white/15" : "bg-white/5 text-zinc-400"}`}>
                {getCount(key)}
              </span>
            </button>
          );
        })}
      </div>

      {/* TABLE */}
      <div>
        {loading ? (
          <div className="rounded-xl border border-white/10 bg-[#131316] py-20 text-center text-zinc-500">
            <div className="w-8 h-8 border-2 border-zinc-700 border-t-zinc-300 rounded-full animate-spin mx-auto mb-3" />
            Loading questions...
          </div>
        ) : questions.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#131316] py-20 text-center text-zinc-500">
            <Brain size={40} className="mx-auto mb-4 opacity-25" />
            <p className="text-base font-medium text-zinc-300">No questions found.</p>
            <p className="text-sm mt-1">Click &ldquo;Add Question&rdquo; to get started.</p>
          </div>
        ) : (
          <>
          <div className="rounded-xl border border-white/10 bg-[#131316] overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-[#1a1a1f] border-b border-white/10 text-zinc-400 uppercase text-[11px] font-semibold tracking-widest">
                  <th className="px-5 py-3.5 text-left w-14">#</th>
                  <th className="px-5 py-3.5 text-left">Question</th>
                  <th className="px-5 py-3.5 text-left w-56">Options</th>
                  <th className="px-5 py-3.5 text-left w-36">Answer</th>
                  <th className="px-5 py-3.5 text-left w-28">Category</th>
                  <th className="px-5 py-3.5 text-right w-28">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {paginatedQuestions.map((q, index) => {
                  const colors = CATEGORY_COLORS[q.category];
                  return (
                    <tr key={q._id} className="hover:bg-white/[0.03] transition-colors">

                      {/* INDEX */}
                      <td className="px-5 py-4 text-zinc-500 font-mono text-xs">
                        {(safePage - 1) * QUESTIONS_PER_PAGE + index + 1}
                      </td>

                      {/* QUESTION */}
                      <td className="px-5 py-4">
                        <p className="text-zinc-100 text-sm leading-relaxed line-clamp-2 max-w-sm">{q.question}</p>
                      </td>

                      {/* OPTIONS — 2x2 grid */}
                      <td className="px-5 py-4">
                        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                          {q.options.map((opt, i) => (
                            <div key={i} className="flex items-center gap-1.5">
                              <span className="text-zinc-600 font-mono text-xs w-4 shrink-0">{OPTION_LABELS[i]}.</span>
                              <span className={`text-xs truncate ${opt === q.answer ? "text-green-400 font-medium" : "text-zinc-400"}`}>
                                {opt}
                              </span>
                            </div>
                          ))}
                        </div>
                      </td>

                      {/* ANSWER */}
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-400 bg-green-500/10 border border-green-800 px-2.5 py-1 rounded-md">
                          <CheckCircle2 size={11} />
                          {q.answer}
                        </span>
                      </td>

                      {/* CATEGORY */}
                      <td className="px-5 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-md border capitalize font-medium ${colors?.badge || "border-zinc-700 text-zinc-400"}`}>
                          {q.category}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setEditConfirmQ(q)}
                            className="p-1.5 text-zinc-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-md transition"
                            title="Edit"
                          >
                            <Edit size={13} />
                          </button>
                          <button
                            onClick={() => setDeleteTargetId(q._id)}
                            className="p-1.5 text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-md transition"
                            title="Delete"
                          >
                            <Trash size={13} />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={safePage}
            totalItems={questions.length}
            itemsPerPage={QUESTIONS_PER_PAGE}
            onPageChange={setCurrentPage}
          />
          </>
        )}
      </div>

      {/* MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 w-full max-w-xl rounded-2xl border border-zinc-800 shadow-2xl flex flex-col max-h-[90vh]">

            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-5 border-b border-zinc-800">
              <div>
                <h2 className="text-base font-semibold text-white">
                  {isEditing ? "Edit Question" : "Add New Question"}
                </h2>
                <p className="text-zinc-500 text-xs mt-0.5">Fill in all fields below</p>
              </div>
              <button onClick={handleCloseModal} className="text-zinc-500 hover:text-white transition p-1">
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-5 overflow-y-auto flex-1 space-y-6">

              {/* CATEGORY SELECTOR */}
              <div>
                <label className="block text-xs text-zinc-400 mb-2.5 uppercase tracking-widest font-semibold">Category</label>
                <div className="flex gap-2">
                  {CATEGORIES.filter(c => c.key !== "all").map(({ key, label, icon: Icon }) => {
                    const isSelected = form.category === key;
                    const colors = CATEGORY_COLORS[key];
                    return (
                      <button
                        key={key}
                        onClick={() => setForm({ ...form, category: key })}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition
                          ${isSelected ? colors.tab : "border-zinc-700 text-zinc-500 hover:border-zinc-600"}`}
                      >
                        <Icon size={12} /> {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* QUESTION */}
              <div>
                <label className="block text-xs text-zinc-400 mb-2 uppercase tracking-widest font-semibold">Question</label>
                <textarea
                  rows="3"
                  value={form.question}
                  onChange={(e) => setForm({ ...form, question: e.target.value })}
                  placeholder="Type your aptitude question here..."
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg p-3 text-sm text-white placeholder-zinc-600 focus:border-zinc-500 outline-none transition resize-none leading-relaxed"
                />
              </div>

              {/* OPTIONS — clean 2x2 grid */}
              <div>
                <label className="block text-xs text-zinc-400 mb-2.5 uppercase tracking-widest font-semibold">Options</label>
                <div className="grid grid-cols-2 gap-3">
                  {form.options.map((opt, i) => (
                    <div key={i} className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600 font-mono text-xs font-bold">
                        {OPTION_LABELS[i]}
                      </span>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => handleOptionChange(i, e.target.value)}
                        placeholder={`Option ${OPTION_LABELS[i]}`}
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg pl-7 pr-3 py-2.5 text-sm text-white placeholder-zinc-600 focus:border-zinc-500 outline-none transition"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* CORRECT ANSWER — click to select */}
              <div>
                <label className="block text-xs text-zinc-400 mb-2.5 uppercase tracking-widest font-semibold">
                  Correct Answer
                  {form.answer && (
                    <span className="ml-2 normal-case text-green-400 font-normal">— selected</span>
                  )}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {form.options.map((opt, i) => {
                    if (!opt.trim()) return null;
                    const isSelected = form.answer === opt;
                    return (
                      <button
                        key={i}
                        onClick={() => setForm({ ...form, answer: opt })}
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-sm text-left transition
                          ${isSelected
                            ? "border-green-600 bg-green-500/10 text-green-400"
                            : "border-zinc-700 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300"
                          }`}
                      >
                        {isSelected
                          ? <CheckCircle2 size={14} className="shrink-0 text-green-400" />
                          : <Circle size={14} className="shrink-0 text-zinc-600" />
                        }
                        <span className="text-zinc-500 font-mono text-xs shrink-0">{OPTION_LABELS[i]}.</span>
                        <span className="truncate">{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {!form.options.some(o => o.trim()) && (
                  <p className="text-zinc-600 text-xs mt-2">Fill in the options above to select an answer</p>
                )}
              </div>

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-zinc-800 flex justify-end gap-2.5">
              <button
                onClick={handleCloseModal}
                className="px-5 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-5 py-2 rounded-lg text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white border border-violet-500/40 transition"
              >
                {isEditing ? "Update Question" : "Save Question"}
              </button>
            </div>

          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        variant="dark"
        tone="danger"
        icon="trash"
        title="Delete aptitude question?"
        message="This question will be permanently removed from the aptitude bank."
        confirmText="Yes, Delete"
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={confirmDelete}
      />

      <ConfirmDialog
        open={Boolean(editConfirmQ)}
        variant="dark"
        tone="primary"
        icon="edit"
        title="Edit aptitude question?"
        message="Do you want to edit this question?"
        confirmText="Yes, Edit"
        onCancel={() => setEditConfirmQ(null)}
        onConfirm={() => {
          const target = editConfirmQ;
          setEditConfirmQ(null);
          if (target) handleOpenModal(target);
        }}
      />
    </div>
  );
}