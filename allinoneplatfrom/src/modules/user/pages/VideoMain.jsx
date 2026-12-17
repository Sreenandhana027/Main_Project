import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Play,
  Search,
  ArrowLeft,
  Clock,
  Eye,
  MonitorPlay,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Footer from "../../../components/Footer";
import BrandLogo from "../../../components/BrandLogo";
import { getVideosAPI } from "../../../services/AllAPI";
import { MobileListToggle, useMobileVisibleItems } from "../../../components/ExpandableContent";
import { navigateBack } from "../../../utils/navigationHistory";

export default function VideoMain() {
  const navigate = useNavigate();
  const [videos, setVideos] = useState([]);
  const [search, setSearch] = useState("");
  const [activeVideo, setActiveVideo] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "Interview", "Aptitude", "HR Tips", "Technical", "Soft Skills"];

  const loadVideos = async () => {
    try {
      const res = await getVideosAPI();
      setVideos(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error loading videos:", err);
    }
  };

  useEffect(() => {
    loadVideos();
  }, []);

  const filteredVideos = videos.filter((v) => {
    const q = search.toLowerCase();
    const matchesSearch =
      (v.title || "").toLowerCase().includes(q) ||
      (v.channel || "").toLowerCase().includes(q);
    const matchesCategory =
      selectedCategory === "All" ||
      (v.title || "").toLowerCase().includes(selectedCategory.toLowerCase()) ||
      (v.category || "").toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const {
    visibleItems: visibleVideos,
    hasMore: hasMoreVideos,
    isExpandedAll: isAllVideosVisible,
    remainingCount: remainingVideosCount,
    showMore: showMoreVideos,
    showLess: showLessVideos,
  } = useMobileVisibleItems(filteredVideos, 4, 4);

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
      {/* Top Navbar */}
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
            {filteredVideos.length} Video{filteredVideos.length !== 1 ? "s" : ""}
          </span>
        </div>
      </header>

      {/* Filter & Heading Band matching CompanyVacancies */}
      <section className="bg-[#FFFDF9] border-b border-[#E4DEC9] w-full">
        <div className="w-full px-4 sm:px-8 lg:px-12 py-6 sm:py-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">
                Video <span className="text-[#7A1C24]">tutorials</span>
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Curated interview preparation sessions, mock walkthroughs, and skill masterclasses.
              </p>
            </div>
          </div>

          <div className="bg-[#F5F2EB] border border-[#E4DEC9] rounded-xl p-3 flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Search by topic, skill, or channel..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#FFFDF9] border border-[#E4DEC9] rounded-lg pl-10 pr-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#7A1C24] outline-none transition-colors"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors border ${
                    selectedCategory === cat
                      ? "bg-[#7A1C24] text-white border-[#7A1C24]"
                      : "bg-[#FFFDF9] text-gray-600 border-[#E4DEC9] hover:border-[#D4B16A] hover:text-[#7A1C24]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Video Grid */}
      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-7 sm:py-8">
        {filteredVideos.length === 0 ? (
          <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-12 text-center text-gray-500 shadow-2xs">
            <MonitorPlay size={44} strokeWidth={1.3} className="mx-auto mb-3 text-gray-300" />
            <p className="text-lg font-semibold text-gray-900">No tutorials matched your search</p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setSelectedCategory("All");
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-[#7A1C24] hover:bg-[#5E1319] text-white text-xs font-semibold transition-colors"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {visibleVideos.map((video) => (
                <div
                  key={video._id}
                  onClick={() => setActiveVideo(video)}
                  className="bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-xl group cursor-pointer overflow-hidden flex flex-col shadow-2xs hover:shadow-sm transition-all"
                >
                  <div className="relative aspect-video overflow-hidden border-b border-[#EFE9DC] bg-gray-100">
                    <img
                      src={`https://img.youtube.com/vi/${video.youtubeId}/maxresdefault.jpg`}
                      onError={(e) => {
                        e.currentTarget.src = `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`;
                      }}
                      alt={video.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gray-900/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="w-12 h-12 bg-[#FFFDF9] rounded-full flex items-center justify-center shadow-lg">
                        <Play size={20} className="text-[#7A1C24] ml-0.5 fill-[#7A1C24]" />
                      </div>
                    </div>
                    <div className="absolute bottom-2.5 right-2.5 bg-gray-900/80 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md">
                      {video.time || "12:45"}
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 flex flex-col flex-1">
                    <div className="flex items-center gap-2 mb-2.5">
                      <span className="text-[11px] font-semibold text-[#5E1319] py-0.5 px-2.5 rounded-full bg-[#F8ECEE] border border-[#EFE1E3]">
                        Video Lesson
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-semibold text-gray-900 group-hover:text-[#7A1C24] transition-colors line-clamp-2 leading-snug flex-1">
                      {video.title}
                    </h3>

                    <div className="mt-4 pt-3 border-t border-[#EFE9DC] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-6 h-6 rounded-full bg-[#F8ECEE] border border-[#EFE1E3] text-[#7A1C24] flex items-center justify-center text-[11px] font-bold shrink-0">
                          {video.channel?.charAt(0) || "P"}
                        </div>
                        <span className="text-xs text-gray-500 font-medium truncate">
                          {video.channel || "PrepVault"}
                        </span>
                      </div>
                      <span className="flex items-center gap-1 text-xs text-gray-400 shrink-0">
                        <Eye size={12} /> {video.views || "HD"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <MobileListToggle
              hasMore={hasMoreVideos}
              isExpandedAll={isAllVideosVisible}
              remainingCount={remainingVideosCount}
              onShowMore={showMoreVideos}
              onShowLess={showLessVideos}
              moreLabel="Show more videos"
              lessLabel="Show fewer videos"
              className="mt-6 flex justify-center md:hidden"
            />
          </>
        )}
      </main>

      {/* Theater Modal */}
      <AnimatePresence>
        {activeVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-gray-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4 md:p-8"
          >
            <motion.div
              initial={{ scale: 0.95, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-[#FFFDF9] border border-[#E4DEC9] w-full max-w-5xl rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="flex items-center justify-between p-4 sm:p-5 bg-[#FFFDF9] border-b border-[#E4DEC9] gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 bg-[#F8ECEE] rounded-xl border border-[#EFE1E3] shrink-0">
                    <MonitorPlay className="text-[#7A1C24]" size={20} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-lg font-bold text-gray-900 truncate">
                      {activeVideo.title}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      {activeVideo.channel} · Now Playing
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors rounded-xl border border-[#E4DEC9] shrink-0"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="bg-black">
                <div className="aspect-video w-full">
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${activeVideo.youtubeId}?autoplay=1&modestbranding=1&rel=0`}
                    allowFullScreen
                    title={activeVideo.title}
                  />
                </div>
              </div>

              <div className="px-5 py-3.5 bg-gray-50 border-t border-[#E4DEC9] flex flex-wrap items-center justify-between gap-3 text-xs text-gray-600">
                <div className="flex items-center gap-5">
                  <span className="inline-flex items-center gap-1.5">
                    <Eye size={14} className="text-[#7A1C24]" /> {activeVideo.views} Views
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={14} className="text-[#7A1C24]" /> {activeVideo.time || "Tutorial"}
                  </span>
                </div>
                <span className="px-2.5 py-0.5 bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] rounded-full font-semibold">
                  PrepVault Learning
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
