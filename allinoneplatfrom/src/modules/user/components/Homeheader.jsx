import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    Menu,
    X,
    Bell,
    LogOut,
    LayoutDashboard,
    Briefcase,
    Layers,
    MessageSquare,
    ShieldCheck,
    Settings
} from "lucide-react";
import { GetUserProfileAPI } from "../../../services/AllAPI";
import BrandLogo from "../../../components/BrandLogo";
import ConfirmDialog from "../../../components/ConfirmDialog";
import { fetchUserNotifications } from "../../../services/notificationService";
import { successToast } from "../../../toastHelper";

const Homeheader = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [userData, setUserData] = useState(null);
    const [unreadNotifs, setUnreadNotifs] = useState(0);
    const [logoutConfirm, setLogoutConfirm] = useState(false);

    const fetchUserData = async () => {
        const token = localStorage.getItem("userToken");
        if (!token) return;
        const reqHeader = { Authorization: `Bearer ${token}` };
        try {
            const result = await GetUserProfileAPI(reqHeader);
            if (result.status === 200) {
                setUserData(result.data);
                localStorage.setItem("user", JSON.stringify(result.data));
            }
        } catch (err) {
            console.error("Error fetching user data:", err);
            if (err?.response?.status === 401) {
                // Token is invalid/expired - clear state
                localStorage.removeItem("userToken");
                localStorage.removeItem("user");
                setIsLoggedIn(false);
                setUserData(null);
            }
        }
    };

    useEffect(() => {
        const checkLogin = () => {
            const token = localStorage.getItem("userToken");
            const loggedIn = !!token;
            setIsLoggedIn(loggedIn);
            if (loggedIn) {
                fetchUserData();
            } else {
                setUserData(null);
            }
        };
        checkLogin();
        window.addEventListener("storage", checkLogin);

        const handleScroll = () => {
            const next = window.scrollY > 20;
            setScrolled((prev) => (prev === next ? prev : next));
        };
        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            window.removeEventListener("storage", checkLogin);
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    useEffect(() => {
        if (!isLoggedIn) {
            setUnreadNotifs(0);
            return;
        }
        let active = true;
        const loadUnread = () => {
            fetchUserNotifications().then((list) => {
                if (active) setUnreadNotifs(list.filter((n) => !n.isRead).length);
            });
        };
        loadUnread();
        window.addEventListener("pv-notifications-updated", loadUnread);
        return () => {
            active = false;
            window.removeEventListener("pv-notifications-updated", loadUnread);
        };
    }, [isLoggedIn, location.pathname]);

    const handleLogout = () => {
        setLogoutConfirm(true);
    };

    const confirmLogout = () => {
        setLogoutConfirm(false);
        localStorage.removeItem("userToken");
        localStorage.removeItem("user");
        setIsLoggedIn(false);
        setUserData(null);
        successToast("Logged out successfully");
        navigate("/");
    };

    const textColor = scrolled ? "text-[#F5F2EB]" : "text-[#1F1618]";
    const textMuted = scrolled ? "text-[#D4C8BA]" : "text-[#5C4F51]";
    const hoverText = scrolled ? "hover:text-[#FFFDF9]" : "hover:text-[#1F1618]";
    const hoverBg = scrolled ? "hover:bg-white/10" : "hover:bg-[#EFE9DC]";
    const activeBg = scrolled
        ? "bg-[#7A1C24] text-[#FFFDF9] border border-[#C89B3C]/40 shadow-lg shadow-black/20"
        : "bg-[#F8ECEE] text-[#7A1C24] border border-[#E8C9CE] shadow-xs";
    const iconBg = scrolled
        ? "bg-white/10 border-white/15 text-[#F5F2EB] hover:bg-white/20 hover:text-white"
        : "bg-[#FFFDF9] border-[#E4DEC9] text-[#1F1618] hover:bg-[#F8ECEE] hover:border-[#D9A7AE] hover:text-[#7A1C24]";
    const logoutBtn = scrolled
        ? "bg-red-500/10 border-red-500/20 text-red-300 hover:bg-red-600 hover:text-white"
        : "bg-[#F8ECEE] border-[#E8C9CE] text-[#7A1C24] hover:bg-[#7A1C24] hover:text-[#FFFDF9]";
    const signInText = scrolled
        ? "text-[#D4C8BA] hover:text-white"
        : "text-[#5C4F51] hover:text-[#1F1618]";

    const navLinks = [
        { name: "About", path: "/about", icon: <Layers className="w-4 h-4" /> },
        ...(isLoggedIn ? [
            { name: "Jobs", path: "/jobs", icon: <Briefcase className="w-4 h-4" /> },
            { name: "Shopping", path: "/shopping", icon: <ShieldCheck className="w-4 h-4" /> },
        ] : []),
        { name: "Contact", path: "/contact", icon: <MessageSquare className="w-4 h-4" /> },
    ];

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-1000 transition-colors duration-300 ${scrolled
                ? "py-3 bg-[#1F1618]/95 backdrop-blur-md border-b border-[#3D2D31] shadow-xl shadow-black/20"
                : "py-3.5 sm:py-5 bg-[#FFFDF9]/92 backdrop-blur-sm border-b border-[#E4DEC9] shadow-sm"
                }`}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-3">

                <div className="flex items-center gap-3 min-w-0">
                    {/* Profile Photo + Brand */}
                    <Link to={isLoggedIn ? "/Usersettings" : "/"} className="flex items-center gap-2.5 group focus:outline-none truncate">
                        <BrandLogo
                            size={34}
                            profileUrl={userData?.profile}
                            textClassName={`text-xl sm:text-2xl font-black tracking-tighter transition-colors duration-300 ${scrolled ? "text-[#FFFDF9]" : "text-[#1F1618]"}`}
                            accentClassName={scrolled ? "text-[#E4B85A]" : "text-[#7A1C24]"}
                        />
                    </Link>
                </div>

                {/* Desktop Navigation */}
                <nav className="hidden md:flex items-center gap-2">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.path}
                            className={`px-5 py-2.5 rounded-full text-sm font-bold tracking-tight transition-all flex items-center gap-2 ${
                                location.pathname === link.path
                                    ? activeBg
                                    : `${textMuted} ${hoverText} ${hoverBg}`
                            }`}
                        >
                            {link.name}
                        </Link>
                    ))}

                    <div className={`w-px h-6 mx-4 ${scrolled ? "bg-white/10" : "bg-[#E4DEC9]"}`} />

                    {isLoggedIn ? (
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => navigate("/notifications")}
                                className={`relative w-10 h-10 rounded-full border flex items-center justify-center transition-all ${iconBg}`}
                                title="Notifications"
                            >
                                <Bell className="w-5 h-5" />
                                {unreadNotifs > 0 && (
                                    <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-[#7A1C24] text-[#FFFDF9] text-[10px] font-bold flex items-center justify-center">
                                        {unreadNotifs > 9 ? "9+" : unreadNotifs}
                                    </span>
                                )}
                            </button>
                            <button
                                onClick={() => navigate("/home")}
                                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${iconBg}`}
                                title="Dashboard"
                            >
                                <LayoutDashboard className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => navigate("/Usersettings")}
                                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${iconBg}`}
                                title="Settings"
                            >
                                <Settings className="w-5 h-5" />
                            </button>
                            <button
                                onClick={handleLogout}
                                className={`flex items-center gap-2 px-6 py-2.5 rounded-full border text-sm font-bold transition-all duration-300 ${logoutBtn}`}
                            >
                                <LogOut className="w-4 h-4" />
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => navigate("/auth")}
                                className={`text-sm font-bold transition-colors ${signInText}`}
                            >
                                Sign In
                            </button>
                            <button
                                onClick={() => navigate("/role")}
                                className="px-7 py-2.5 bg-[#7A1C24] text-[#FFFDF9] border border-[#4A1116] rounded-xl font-bold text-sm hover:bg-[#5E1319] transition-all hover:-translate-y-0.5 active:translate-y-0 shadow-[0_2px_0_#4A1116]"
                            >
                                Get Started
                            </button>
                        </div>
                    )}
                </nav>

                {/* Mobile Toggle */}
                <button
                    type="button"
                    aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                    className={`md:hidden w-10 h-10 rounded-xl border flex items-center justify-center transition-colors shrink-0 ${
                        scrolled
                            ? "border-white/15 bg-white/10 text-white"
                            : "border-[#E4DEC9] bg-[#F5F2EB] text-[#1F1618]"
                    }`}
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                    {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className={`absolute top-full left-0 right-0 border-b p-6 md:hidden shadow-2xl ${
                            scrolled
                                ? "bg-[#1F1618] border-[#3D2D31]"
                                : "bg-[#FFFDF9] border-[#E4DEC9]"
                        }`}
                    >
                        <div className="flex flex-col gap-4">
                            {navLinks.map((link) => {
                                const isActive = location.pathname === link.path;
                                return (
                                    <Link
                                        key={link.name}
                                        to={link.path}
                                        onClick={() => setIsMobileMenuOpen(false)}
                                        className={`px-5 py-2.5 rounded-full text-sm font-bold tracking-tight transition-all flex items-center gap-2 ${
                                            isActive ? activeBg : `${textMuted} ${hoverText} ${hoverBg}`
                                        }`}
                                    >
                                        <span>{link.icon}</span>
                                        {link.name}
                                    </Link>
                                );
                            })}

                            <div className={`h-px my-2 ${scrolled ? "bg-white/5" : "bg-slate-200"}`} />

                            {isLoggedIn ? (
                                <div className="space-y-2.5">
                                    <div className="grid grid-cols-3 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => { navigate("/notifications"); setIsMobileMenuOpen(false); }}
                                            className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-bold ${iconBg}`}
                                        >
                                            <Bell className="w-4 h-4" />
                                            <span>Alerts {unreadNotifs > 0 ? `(${unreadNotifs})` : ""}</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => { navigate("/main"); setIsMobileMenuOpen(false); }}
                                            className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-bold ${iconBg}`}
                                        >
                                            <LayoutDashboard className="w-4 h-4" />
                                            <span>Hub</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => { navigate("/Usersettings"); setIsMobileMenuOpen(false); }}
                                            className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-bold ${iconBg}`}
                                        >
                                            <Settings className="w-4 h-4" />
                                            <span>Settings</span>
                                        </button>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }}
                                        className={`w-full flex items-center justify-center gap-2 p-3 rounded-xl border text-sm font-bold ${logoutBtn}`}
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Logout
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <button
                                        onClick={() => { navigate("/login"); setIsMobileMenuOpen(false); }}
                                        className={`p-4 rounded-2xl border font-bold ${scrolled ? "bg-white/5 border-white/5 text-white" : "bg-slate-100 border-slate-200 text-slate-800"}`}
                                    >
                                        Sign In
                                    </button>
                                    <button
                                        onClick={() => { navigate("/role"); setIsMobileMenuOpen(false); }}
                                        className="p-4 rounded-xl bg-[#7A1C24] text-[#FFFDF9] border border-[#4A1116] font-bold hover:bg-[#5E1319] transition-all shadow-[0_2px_0_#4A1116]"
                                    >
                                        Get Started
                                    </button>
                                </>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <ConfirmDialog
                open={logoutConfirm}
                variant="light"
                tone="danger"
                icon="logout"
                title="Log out?"
                message="Are you sure you want to sign out of your PrepVault account?"
                confirmText="Yes, Logout"
                onCancel={() => setLogoutConfirm(false)}
                onConfirm={confirmLogout}
            />
        </header>
    );
};

export default Homeheader;