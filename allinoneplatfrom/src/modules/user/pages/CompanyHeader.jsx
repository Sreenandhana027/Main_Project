import { ArrowLeft, Bell, User } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "../../../components/BrandLogo";
import { navigateBack } from "../../../utils/navigationHistory";
import { fetchUserNotifications } from "../../../services/notificationService";

export default function CompanyHeader() {
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let active = true;
    const loadUnread = () => {
      fetchUserNotifications().then((list) => {
        if (active) setUnreadCount(list.filter((n) => !n.isRead).length);
      });
    };
    loadUnread();
    window.addEventListener("pv-notifications-updated", loadUnread);
    return () => {
      active = false;
      window.removeEventListener("pv-notifications-updated", loadUnread);
    };
  }, [location.pathname]);

  const handleBack = () => {
    if (location.pathname.startsWith("/jobdetails")) {
      navigateBack(navigate, "/jobs");
    } else if (location.pathname === "/jobs") {
      navigateBack(navigate, "/jobhome", {
        allowAnyPrevious: true,
        excludePrefixes: ["/jobdetails", "/apply", "/my-application", "/userJobs", "/notifications"],
      });
    } else {
      navigateBack(navigate, "/main", {
        allowAnyPrevious: true,
        excludePrefixes: ["/jobdetails", "/apply", "/my-application", "/userJobs", "/notifications"],
      });
    }
  };

  return (
    <header className="bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
      <div className="w-full px-3.5 sm:px-8 lg:px-12 h-16 flex justify-between items-center gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back"
            className="p-2 rounded-xl border border-[#E4DEC9] text-[#1F1618] hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE]/70 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <Link to="/jobs" className="focus:outline-none truncate">
            <BrandLogo
              size={32}
              textClassName="text-lg sm:text-2xl font-bold tracking-tight text-[#1F1618]"
              accentClassName="text-[#7A1C24]"
            />
          </Link>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4 relative shrink-0">
          <button
            type="button"
            onClick={() => navigate("/notifications")}
            aria-label="Notifications"
            className="relative p-2 rounded-full text-gray-600 hover:text-[#7A1C24] hover:bg-[#F8ECEE] transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-[#7A1C24] text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {/* PROFILE ICON */}
          <div>
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label="User menu"
              className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
            >
              <User className="w-6 h-6 text-gray-700" />
            </button>

            {open && (
              <div className="absolute right-0 mt-2 w-44 bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl shadow-lg py-1.5 z-50">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate("/Usersettings");
                  }}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-[#F8ECEE] hover:text-[#7A1C24] transition-colors"
                >
                  Settings
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate("/my-application");
                  }}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-[#F8ECEE] hover:text-[#7A1C24] transition-colors"
                >
                  My Applications
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate("/notifications");
                  }}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-[#F8ECEE] hover:text-[#7A1C24] transition-colors"
                >
                  Notifications
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
