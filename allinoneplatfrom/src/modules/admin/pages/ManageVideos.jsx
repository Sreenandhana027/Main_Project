import { useEffect, useMemo, useState } from "react";
import { getVideosAPI, addVideoAPI, deleteVideoAPI } from "../../../services/AllAPI";
import { Plus, Trash } from "lucide-react";
import Pagination from "../../../components/Pagination";
import ConfirmDialog from "../../../components/ConfirmDialog";
import AdminPageHeader from "../components/AdminPageHeader";
import toast from "react-hot-toast";

const VIDEOS_PER_PAGE = 5;

export default function ManageVideos() {
  const [videos, setVideos] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    channel: "",
    views: "",
    time: "",
    youtubeId: ""
  });

  const loadVideos = async () => {
    const res = await getVideosAPI();
    setVideos(res.data || []);
  };

  useEffect(() => {
    loadVideos();
  }, []);

  const totalPages = Math.max(1, Math.ceil(videos.length / VIDEOS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedVideos = useMemo(() => {
    const start = (safePage - 1) * VIDEOS_PER_PAGE;
    return videos.slice(start, start + VIDEOS_PER_PAGE);
  }, [videos, safePage]);

  const addVideo = async () => {
    if (!form.title || !form.youtubeId) {
      toast.error("Title & Youtube ID required");
      return;
    }

    try {
      const res = await addVideoAPI(form);
      if (!res?.data?.message) toast.success("Video added successfully!");
      setForm({
        title: "",
        channel: "",
        views: "",
        time: "",
        youtubeId: ""
      });
      loadVideos();
    } catch (err) {
      if (!err?.response?.data?.message) toast.error("Failed to add video");
    }
  };

  const confirmDeleteVideo = async () => {
    const id = deleteTargetId;
    setDeleteTargetId(null);
    if (!id) return;

    try {
      const res = await deleteVideoAPI(id);
      if (!res?.data?.message) toast.success("Video deleted successfully!");
      loadVideos();
    } catch (err) {
      if (!err?.response?.data?.message) toast.error("Failed to delete video");
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f11] text-[#e8e8e8] px-6 md:px-10 py-8 font-sans">
      <AdminPageHeader
        eyebrow="LEARNING CONTENT"
        title="Manage Videos"
        subtitle={`${videos.length} video${videos.length !== 1 ? "s" : ""} uploaded`}
      />

      {/* UPLOAD PANEL */}
      <div className="rounded-xl border border-white/10 bg-[#131316] p-5 sm:p-6 mb-7">
        <h2 className="text-sm font-semibold text-zinc-200 mb-4">
          Upload New Video
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            placeholder="Title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="bg-[#09090b] border border-zinc-700 hover:border-zinc-500 focus:border-violet-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition"
          />
          <input
            placeholder="Channel"
            value={form.channel}
            onChange={(e) => setForm({ ...form, channel: e.target.value })}
            className="bg-[#09090b] border border-zinc-700 hover:border-zinc-500 focus:border-violet-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition"
          />
          <input
            placeholder="Views"
            value={form.views}
            onChange={(e) => setForm({ ...form, views: e.target.value })}
            className="bg-[#09090b] border border-zinc-700 hover:border-zinc-500 focus:border-violet-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition"
          />
          <input
            placeholder="Duration (e.g. 42 min)"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            className="bg-[#09090b] border border-zinc-700 hover:border-zinc-500 focus:border-violet-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition"
          />
          <input
            placeholder="YouTube ID *"
            value={form.youtubeId}
            onChange={(e) => setForm({ ...form, youtubeId: e.target.value })}
            className="bg-[#09090b] border border-zinc-700 hover:border-zinc-500 focus:border-violet-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition"
          />
        </div>

        {form.youtubeId && (
          <img
            src={`https://img.youtube.com/vi/${form.youtubeId}/hqdefault.jpg`}
            alt="YouTube preview"
            className="mt-4 w-56 rounded-lg border border-white/10"
          />
        )}

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={addVideo}
            className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white border border-violet-500/40 px-4 py-2 rounded-lg text-sm font-semibold transition"
          >
            <Plus size={16} /> Add Video
          </button>
        </div>
      </div>

      {/* VIDEO TABLE */}
      {videos.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-[#131316] py-16 text-center text-zinc-500 text-sm">
          No videos uploaded yet.
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-[#131316] overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-[#1a1a1f] border-b border-white/10 text-zinc-400 uppercase text-[11px] font-semibold tracking-widest">
                <th className="px-5 py-3.5 text-left w-14">#</th>
                <th className="px-5 py-3.5 text-left">Video</th>
                <th className="px-5 py-3.5 text-left">Channel</th>
                <th className="px-5 py-3.5 text-left">Stats</th>
                <th className="px-5 py-3.5 text-left">YouTube ID</th>
                <th className="px-5 py-3.5 text-right w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {paginatedVideos.map((v, index) => (
                <tr key={v._id} className="hover:bg-white/[0.03] transition-colors">
                  <td className="px-5 py-4 text-zinc-500 font-mono text-xs">
                    {(safePage - 1) * VIDEOS_PER_PAGE + index + 1}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={`https://img.youtube.com/vi/${v.youtubeId}/hqdefault.jpg`}
                        alt={v.title}
                        className="w-16 h-10 rounded-md object-cover border border-white/10 shrink-0"
                      />
                      <span className="font-medium text-white truncate max-w-[240px]">
                        {v.title}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-zinc-300">
                    {v.channel || "—"}
                  </td>
                  <td className="px-5 py-4 text-xs text-zinc-400 whitespace-nowrap">
                    {[v.views, v.time].filter(Boolean).join(" • ") || "—"}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-zinc-400">
                    {v.youtubeId}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => setDeleteTargetId(v._id)}
                      className="p-1.5 text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-md transition"
                      title="Delete video"
                    >
                      <Trash size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        currentPage={safePage}
        totalItems={videos.length}
        itemsPerPage={VIDEOS_PER_PAGE}
        onPageChange={setCurrentPage}
      />

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        variant="dark"
        tone="danger"
        icon="trash"
        title="Delete video?"
        message="This video will be permanently removed from the learning catalog."
        confirmText="Yes, Delete"
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={confirmDeleteVideo}
      />
    </div>
  );
}
