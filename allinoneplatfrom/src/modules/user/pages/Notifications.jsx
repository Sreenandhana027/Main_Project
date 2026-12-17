import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  Briefcase,
  Check,
  CheckCheck,
  Clock,
  History,
  MapPin,
  Sparkles,
} from "lucide-react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import BrandLogo from "../../../components/BrandLogo";
import Footer from "../../../components/Footer";
import { navigateBack } from "../../../utils/navigationHistory";
import { ExpandableText, MobileListToggle, useMobileVisibleItems } from "../../../components/ExpandableContent";
import {
  fetchUserNotifications,
  markAllUserNotificationsRead,
  markNotificationAsRead,
} from "../../../services/notificationService";

export default function Notifications() {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("new"); // "new" | "history"

  useEffect(() => {
    let active = true;
    fetchUserNotifications()
      .then((list) => {
        if (active) setNotifications(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.isRead),
    [notifications]
  );

  const historyNotifications = useMemo(
    () => notifications.filter((n) => n.isRead),
    [notifications]
  );

  const displayedNotifications =
    activeTab === "history" ? historyNotifications : unreadNotifications;

  const {
    visibleItems: visibleNotifications,
    hasMore: hasMoreNotifs,
    isExpandedAll: isAllNotifsVisible,
    remainingCount: remainingNotifsCount,
    showMore: showMoreNotifs,
    showLess: showLessNotifs,
  } = useMobileVisibleItems(displayedNotifications, 5, 5);

  const handleMarkOneRead = async (notif, e) => {
    if (e) e.stopPropagation();
    if (notif.isRead) return;
    setNotifications((prev) =>
      prev.map((n) => (n._id === notif._id ? { ...n, isRead: true } : n))
    );
    await markNotificationAsRead(notif);
  };

  const handleOpenNotification = async (notif) => {
    if (!notif.isRead) {
      await handleMarkOneRead(notif);
    }
    if (notif.jobId) {
      navigate(`/jobdetails/${notif.jobId}`);
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    await markAllUserNotificationsRead(notifications);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-gray-50 text-gray-900 flex flex-col">
      {/* Top Navbar with Logo & Back Button */}
      <header className="bg-[#FFFDF9] border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
        <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                navigateBack(navigate, "/main", { allowAnyPrevious: true })
              }
              aria-label="Go back"
              className="p-2 rounded-xl border border-[#E4DEC9] text-gray-700 hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE]/70 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <Link to="/main" className="focus:outline-none">
              <BrandLogo
                size={34}
                textClassName="text-xl sm:text-2xl font-bold tracking-tight text-gray-900"
                accentClassName="text-[#7A1C24]"
              />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 pt-10 pb-16">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-[#E4DEC9]">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F8ECEE] text-[#7A1C24] border border-[#EFE1E3] text-xs font-semibold mb-3">
              <Bell size={13} />
              Updates & Alerts
              {unreadNotifications.length > 0 && (
                <span className="ml-1 px-2 py-0.5 rounded-full bg-[#7A1C24] text-white text-[10px]">
                  {unreadNotifications.length} new
                </span>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
              Your{" "}
              <span className="bg-linear-to-r from-[#7A1C24] to-[#5E1319] bg-clip-text text-transparent">
                Notifications
              </span>
            </h1>
            <p className="text-sm sm:text-base text-gray-600 mt-1.5">
              Viewed notifications automatically move to History so your inbox stays clean.
            </p>
          </div>

          {activeTab === "new" && unreadNotifications.length > 0 && (
            <button
              type="button"
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#D4B16A] text-sm font-semibold text-[#7A1C24] hover:bg-[#F8ECEE] transition-colors self-start sm:self-auto"
            >
              <CheckCheck size={16} />
              Mark all as read
            </button>
          )}
        </div>

        {/* Filter Tabs: New vs History */}
        <div className="flex items-center gap-2.5 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab("new")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
              activeTab === "new"
                ? "bg-[#7A1C24] text-white border-[#7A1C24] shadow-xs"
                : "bg-[#FFFDF9] text-gray-600 border-[#E4DEC9] hover:bg-gray-50"
            }`}
          >
            <Bell size={15} />
            New ({unreadNotifications.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
              activeTab === "history"
                ? "bg-[#7A1C24] text-white border-[#7A1C24] shadow-xs"
                : "bg-[#FFFDF9] text-gray-600 border-[#E4DEC9] hover:bg-gray-50"
            }`}
          >
            <History size={15} />
            History ({historyNotifications.length})
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center items-center py-24">
            <AiOutlineLoading3Quarters className="animate-spin text-2xl text-[#7A1C24] mr-3" />
            <span className="text-gray-600 font-medium">Loading notifications...</span>
          </div>
        ) : displayedNotifications.length === 0 ? (
          <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl p-12 text-center shadow-sm">
            {activeTab === "history" ? (
              <History size={40} className="mx-auto mb-4 text-gray-300" />
            ) : (
              <Bell size={40} className="mx-auto mb-4 text-gray-300" />
            )}
            <p className="text-xl font-bold text-gray-900">
              {activeTab === "history"
                ? "No viewed notifications yet"
                : "You're all caught up!"}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              {activeTab === "history"
                ? "Notifications you view or mark as read will appear here."
                : historyNotifications.length > 0
                ? "All notifications have been viewed. Check the History tab to see past alerts."
                : "New updates and alerts will appear here automatically."}
            </p>
            {activeTab === "new" && historyNotifications.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab("history")}
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F8ECEE] text-[#7A1C24] border border-[#E8C9CE] hover:bg-[#F8ECEE] font-semibold text-sm transition-colors"
              >
                <History size={15} />
                View History ({historyNotifications.length})
              </button>
            )}
          </div>
        ) : (
          <>
          <div className="space-y-4">
            {visibleNotifications.map((notif) => (
              <div
                key={notif._id}
                onClick={() => handleOpenNotification(notif)}
                className={`bg-[#FFFDF9] border rounded-2xl p-5 sm:p-6 cursor-pointer transition-all hover:shadow-md ${
                  notif.isRead
                    ? "border-[#E4DEC9]"
                    : "border-[#D4B16A] bg-[#F8ECEE]/30 shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
                        notif.isRead
                          ? "bg-gray-50 border-[#E4DEC9] text-gray-500"
                          : "bg-[#F8ECEE] border-[#E8C9CE] text-[#7A1C24]"
                      }`}
                    >
                      <Briefcase size={20} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {!notif.isRead && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#7A1C24] shrink-0" />
                        )}
                        <h2 className="font-bold text-gray-900 text-base sm:text-lg leading-snug">
                          {notif.title}
                        </h2>
                        {notif.isRead ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-[#E4DEC9] text-[11px] font-semibold">
                            <Check size={11} /> Viewed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F8ECEE] text-[#5E1319] text-[11px] font-semibold">
                            <Sparkles size={11} /> New
                          </span>
                        )}
                      </div>

                      <ExpandableText
                        text={notif.message}
                        previewChars={115}
                        className="text-sm text-gray-600 mt-1.5 leading-relaxed"
                      />

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-xs text-gray-500">
                        {notif.companyName && (
                          <span className="font-semibold text-[#7A1C24]">
                            {notif.companyName}
                          </span>
                        )}
                        {notif.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={12} className="text-[#7A1C24]" />
                            {notif.location}
                          </span>
                        )}
                        {notif.type && (
                          <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-[#E4DEC9] font-medium">
                            {notif.type}
                          </span>
                        )}
                        {notif.salary && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#F8ECEE] text-[#7A1C24] border border-[#EFE1E3] font-medium">
                            {notif.salary}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} />
                          {notif.createdAt
                            ? new Date(notif.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "Recently"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {!notif.isRead && (
                      <button
                        type="button"
                        onClick={(e) => handleMarkOneRead(notif, e)}
                        title="Move to History"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E4DEC9] bg-[#FFFDF9] text-xs font-medium text-gray-600 hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE] transition-colors"
                      >
                        <Check size={12} />
                        Mark read
                      </button>
                    )}
                    {notif.jobId && (
                      <span className="hidden sm:inline-flex text-xs font-semibold text-[#7A1C24] hover:underline mt-1">
                        View →
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <MobileListToggle
            hasMore={hasMoreNotifs}
            isExpandedAll={isAllNotifsVisible}
            remainingCount={remainingNotifsCount}
            onShowMore={showMoreNotifs}
            onShowLess={showLessNotifs}
            moreLabel="Show more notifications"
            lessLabel="Show fewer notifications"
          />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
