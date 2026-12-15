import React, { useEffect, useRef, useState } from "react";
import { serverURL } from "../../../services/serverURL";
import { GetUserProfileAPI, UpdateUserProfileAPI } from "../../../services/AllAPI";
import { errorToast, successToast } from "../../../toastHelper";
import {
    ArrowLeft,
    Bell,
    Briefcase,
    Camera,
    Check,
    CheckCircle2,
    Copy,
    LogOut,
    Mail,
    Phone,
    RotateCcw,
    ShieldCheck,
    User,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import BrandLogo from "../../../components/BrandLogo";
import ConfirmDialog from "../../../components/ConfirmDialog";
import Footer from "../../../components/Footer";
import { navigateBack } from "../../../utils/navigationHistory";

const DEFAULT_AVATAR = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

function UserSettings() {
    const navigate = useNavigate();
    const [token, setToken] = useState("");
    const [preview, setPreview] = useState("");
    const [isFetching, setIsFetching] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [confirmSave, setConfirmSave] = useState(false);
    const [confirmLogout, setConfirmLogout] = useState(false);
    const [copiedField, setCopiedField] = useState("");
    const [savedSnapshot, setSavedSnapshot] = useState(null);
    const objectUrlRef = useRef(null);

    const [userDetails, setUserDetails] = useState({
        username: "",
        email: "",
        phone: "",
        profile: "",
        role: "user",
    });

    const getProfileImage = (profile) => {
        if (!profile) return DEFAULT_AVATAR;
        if (typeof profile !== "string") return preview || DEFAULT_AVATAR;
        if (profile.startsWith("http://") || profile.startsWith("https://")) {
            return profile;
        }
        return `${serverURL}/uploads/${profile}`;
    };

    useEffect(() => {
        return () => {
            if (objectUrlRef.current) {
                URL.revokeObjectURL(objectUrlRef.current);
            }
        };
    }, []);

    const handleFileUpload = (e) => {
        const image = e.target.files?.[0];
        if (!image) return;
        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
        }
        const blobUrl = URL.createObjectURL(image);
        objectUrlRef.current = blobUrl;
        setPreview(blobUrl);
        setUserDetails((prev) => ({ ...prev, profile: image }));
    };

    const getUser = async (authToken = token) => {
        if (!authToken) {
            setIsFetching(false);
            return;
        }
        setIsFetching(true);
        const reqHeader = { Authorization: `Bearer ${authToken}` };
        try {
            const result = await GetUserProfileAPI(reqHeader);
            if (result.status === 200 && result.data) {
                setUserDetails(result.data);
                setSavedSnapshot(result.data);
                localStorage.setItem("user", JSON.stringify(result.data));
                window.dispatchEvent(new Event("storage"));
                if (objectUrlRef.current) {
                    URL.revokeObjectURL(objectUrlRef.current);
                    objectUrlRef.current = null;
                }
                setPreview(result.data.profile ? getProfileImage(result.data.profile) : "");
            }
        } catch (err) {
            console.error("Get user error:", err);
            if (err?.response?.status === 401) {
                localStorage.removeItem("userToken");
                localStorage.removeItem("user");
                setToken("");
                navigate("/auth");
            }
        } finally {
            setIsFetching(false);
        }
    };

    useEffect(() => {
        const storedToken = localStorage.getItem("userToken");
        if (!storedToken) {
            setIsFetching(false);
            navigate("/auth");
            return;
        }
        setToken(storedToken);
        getUser(storedToken);
    }, []);

    const handleRequestSave = (e) => {
        e.preventDefault();
        if (!String(userDetails.username || "").trim()) {
            return errorToast("Full name cannot be empty");
        }
        if (!String(userDetails.email || "").trim()) {
            return errorToast("Email address cannot be empty");
        }
        setConfirmSave(true);
    };

    const handleUpdate = async () => {
        if (!token) return errorToast("Authentication token not found");
        setIsLoading(true);

        const reqBody = new FormData();
        reqBody.append("username", (userDetails.username || "").trim());
        reqBody.append("email", (userDetails.email || "").trim());
        reqBody.append("phone", (userDetails.phone || "").trim());

        if (userDetails.profile instanceof File) {
            reqBody.append("profile", userDetails.profile);
        }

        const reqHeader = {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
        };

        try {
            const result = await UpdateUserProfileAPI(reqBody, reqHeader);
            if (result.status === 200) {
                if (!result.data?.message) {
                    successToast("Profile updated successfully!");
                }
                await getUser(token);
            }
        } catch (err) {
            console.error("Update error:", err);
            if (!err?.response?.data?.message && typeof err?.response?.data !== "string") {
                errorToast("Profile update failed");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        if (!savedSnapshot) return;
        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
            objectUrlRef.current = null;
        }
        setUserDetails(savedSnapshot);
        setPreview(savedSnapshot.profile ? getProfileImage(savedSnapshot.profile) : "");
    };

    const handleCopy = async (field, value) => {
        if (!value) return;
        try {
            await navigator.clipboard.writeText(value);
            setCopiedField(field);
            setTimeout(() => setCopiedField(""), 1600);
        } catch {
            // Clipboard unavailable
        }
    };

    const handleConfirmLogout = () => {
        setConfirmLogout(false);
        localStorage.removeItem("userToken");
        localStorage.removeItem("user");
        window.dispatchEvent(new Event("storage"));
        successToast("Logged out successfully");
        navigate("/");
    };

    const hasChanges =
        !!savedSnapshot &&
        (userDetails.username !== savedSnapshot.username ||
            userDetails.email !== savedSnapshot.email ||
            (userDetails.phone || "") !== (savedSnapshot.phone || "") ||
            userDetails.profile instanceof File);

    const avatarSrc = preview || getProfileImage(userDetails.profile);

    return (
        <div className="min-h-screen bg-[#f6f7fb] text-slate-900 flex flex-col">
            {/* Full-Width Sticky Navbar */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-xs w-full">
                <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => navigateBack(navigate, "/home")}
                            aria-label="Go back"
                            className="p-2 rounded-xl border border-gray-200 text-gray-700 hover:border-teal-300 hover:text-teal-700 hover:bg-teal-50/60 transition-colors shrink-0"
                        >
                            <ArrowLeft className="w-4 h-4" />
                        </button>

                        <Link to="/home" className="focus:outline-none">
                            <BrandLogo
                                size={34}
                                textClassName="text-xl sm:text-2xl font-bold tracking-tight text-gray-900"
                                accentClassName="text-teal-600"
                            />
                        </Link>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                        <Link
                            to="/my-application"
                            className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 text-xs sm:text-sm font-semibold text-gray-700 transition-colors"
                        >
                            <Briefcase className="w-4 h-4 text-teal-700" />
                            <span>My applications</span>
                        </Link>
                        <Link
                            to="/notifications"
                            aria-label="Notifications"
                            className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:border-teal-300 hover:text-teal-700 hover:bg-teal-50/60 transition-colors"
                        >
                            <Bell className="w-4 h-4" />
                        </Link>
                        <button
                            type="button"
                            onClick={() => setConfirmLogout(true)}
                            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-white border border-gray-200 hover:border-rose-200 hover:bg-rose-50 text-xs sm:text-sm font-semibold text-gray-700 hover:text-rose-600 transition-colors"
                        >
                            <LogOut className="w-4 h-4" />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Full-Width Page Content */}
            <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-6 sm:py-9">
                {/* Page Heading */}
                <div className="mb-6">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-indigo-600">
                        Account Settings
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
                        My profile
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        Your personal PrepVault profile photo and verified contact details.
                    </p>
                </div>

                {isFetching ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
                        <div className="lg:col-span-4 xl:col-span-3 h-[420px] rounded-3xl bg-white border border-slate-200" />
                        <div className="lg:col-span-8 xl:col-span-9 h-[420px] rounded-3xl bg-white border border-slate-200" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                        {/* Left Portrait Card (similar to reference pass card) */}
                        <section className="lg:col-span-4 xl:col-span-3 bg-white border border-slate-200/90 rounded-3xl p-2.5 shadow-sm flex flex-col">
                            <div className="relative flex-1 min-h-[360px] sm:min-h-[420px] rounded-2xl overflow-hidden bg-slate-200">
                                {/* Portrait Image */}
                                <img
                                    src={avatarSrc}
                                    alt={userDetails.username || "User profile"}
                                    onError={(e) => {
                                        e.currentTarget.src = DEFAULT_AVATAR;
                                    }}
                                    className="w-full h-full object-cover absolute inset-0"
                                />

                                {/* Top Glass Pill Controls */}
                                <div className="relative z-10 flex items-center justify-between gap-1.5 p-3">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/55 backdrop-blur-md text-white text-[11px] font-semibold">
                                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                            Active
                                        </span>

                                        <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/55 hover:bg-slate-900/75 backdrop-blur-md text-white text-[11px] font-semibold cursor-pointer transition-colors">
                                            <Camera className="w-3 h-3" />
                                            Change
                                            <input
                                                type="file"
                                                hidden
                                                onChange={handleFileUpload}
                                                accept="image/*"
                                            />
                                        </label>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleReset}
                                        disabled={!hasChanges}
                                        title="Reset changes"
                                        className="w-7 h-7 rounded-full bg-slate-900/55 hover:bg-slate-900/75 backdrop-blur-md text-white flex items-center justify-center transition-colors disabled:opacity-45"
                                    >
                                        <RotateCcw className="w-3.5 h-3.5" />
                                    </button>
                                </div>

                                {/* Bottom Dark Gradient Info Overlay */}
                                <div className="absolute inset-x-0 bottom-0 pt-16 pb-4 px-4 sm:px-5 bg-gradient-to-t from-slate-950/95 via-slate-900/75 to-transparent text-white">
                                    <div className="flex items-center gap-2">
                                        <h2 className="text-lg sm:text-xl font-bold tracking-tight truncate">
                                            {userDetails.username || "PrepVault Member"}
                                        </h2>
                                        <span className="w-4 h-4 rounded-full bg-white text-slate-900 inline-flex items-center justify-center shrink-0">
                                            <Check className="w-3 h-3 stroke-[3]" />
                                        </span>
                                    </div>

                                    <p className="text-xs text-slate-200/90 mt-1 truncate">
                                        {userDetails.email || "No email linked"}
                                    </p>

                                    <div className="mt-3 pt-3 border-t border-white/15 flex items-center justify-between text-[11px] text-slate-200/90 font-medium">
                                        <span className="capitalize">
                                            {userDetails.role || "User"} Account
                                        </span>
                                        <span>PrepVault</span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Right Details Card (Full Name, Email, Phone Number only) */}
                        <section className="lg:col-span-8 xl:col-span-9 bg-white border border-slate-200/90 rounded-3xl p-5 sm:p-8 shadow-sm flex flex-col justify-between">
                            <form onSubmit={handleRequestSave} className="flex-1 flex flex-col justify-between gap-6">
                                <div>
                                    {/* Card Header */}
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-600">
                                                Verified User Profile
                                            </p>
                                            <div className="flex flex-wrap items-center gap-2.5 mt-1">
                                                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                                                    Personal Details
                                                </h3>
                                                {hasChanges && (
                                                    <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-semibold">
                                                        Unsaved edits
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                Active
                                            </span>
                                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold capitalize">
                                                {userDetails.role || "User"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* 3 Clean Detail Tiles: Full Name, Email, Phone Number */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-6">
                                        {/* Full Name */}
                                        <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 flex flex-col justify-between gap-3 hover:border-indigo-200 transition-colors">
                                            <div className="flex items-center justify-between gap-2">
                                                <label
                                                    htmlFor="user-settings-name"
                                                    className="text-xs font-medium text-slate-500"
                                                >
                                                    Full Name
                                                </label>
                                                <span className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                                                    <User className="w-4 h-4" />
                                                </span>
                                            </div>
                                            <input
                                                id="user-settings-name"
                                                type="text"
                                                value={userDetails.username || ""}
                                                onChange={(e) =>
                                                    setUserDetails((prev) => ({
                                                        ...prev,
                                                        username: e.target.value,
                                                    }))
                                                }
                                                placeholder="Enter your full name"
                                                className="w-full bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 rounded-xl px-3 py-2 text-sm sm:text-base font-semibold text-slate-900 outline-none transition-all placeholder:text-slate-400"
                                                required
                                            />
                                        </div>

                                        {/* Email Address */}
                                        <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 flex flex-col justify-between gap-3 hover:border-indigo-200 transition-colors">
                                            <div className="flex items-center justify-between gap-2">
                                                <label
                                                    htmlFor="user-settings-email"
                                                    className="text-xs font-medium text-slate-500"
                                                >
                                                    Email Address
                                                </label>
                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleCopy("email", userDetails.email)
                                                        }
                                                        title="Copy email"
                                                        className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 flex items-center justify-center transition-colors"
                                                    >
                                                        {copiedField === "email" ? (
                                                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                        ) : (
                                                            <Copy className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                    <span className="w-8 h-8 rounded-lg bg-violet-50 border border-violet-100 text-violet-600 flex items-center justify-center shrink-0">
                                                        <Mail className="w-4 h-4" />
                                                    </span>
                                                </div>
                                            </div>
                                            <input
                                                id="user-settings-email"
                                                type="email"
                                                value={userDetails.email || ""}
                                                onChange={(e) =>
                                                    setUserDetails((prev) => ({
                                                        ...prev,
                                                        email: e.target.value,
                                                    }))
                                                }
                                                placeholder="your.email@example.com"
                                                className="w-full bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 rounded-xl px-3 py-2 text-sm sm:text-base font-semibold text-slate-900 outline-none transition-all placeholder:text-slate-400"
                                                required
                                            />
                                        </div>

                                        {/* Phone Number */}
                                        <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-4 flex flex-col justify-between gap-3 hover:border-indigo-200 transition-colors md:col-span-2 xl:col-span-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <label
                                                    htmlFor="user-settings-phone"
                                                    className="text-xs font-medium text-slate-500"
                                                >
                                                    Phone Number
                                                </label>
                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleCopy("phone", userDetails.phone)
                                                        }
                                                        title="Copy phone number"
                                                        className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 flex items-center justify-center transition-colors"
                                                    >
                                                        {copiedField === "phone" ? (
                                                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                        ) : (
                                                            <Copy className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                    <span className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                                                        <Phone className="w-4 h-4" />
                                                    </span>
                                                </div>
                                            </div>
                                            <input
                                                id="user-settings-phone"
                                                type="tel"
                                                value={userDetails.phone || ""}
                                                onChange={(e) =>
                                                    setUserDetails((prev) => ({
                                                        ...prev,
                                                        phone: e.target.value,
                                                    }))
                                                }
                                                placeholder="+91 98765 43210"
                                                className="w-full bg-white border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 rounded-xl px-3 py-2 text-sm sm:text-base font-semibold text-slate-900 outline-none transition-all placeholder:text-slate-400"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Bottom Sync Notice + Actions */}
                                <div className="space-y-4">
                                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 px-4 py-3.5 flex items-center gap-3 text-xs sm:text-sm text-slate-600">
                                        <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                                        <span>
                                            Profile details and photo stay synchronized across your PrepVault navbar, job applications, and notifications.
                                        </span>
                                    </div>

                                    <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                                        <button
                                            type="button"
                                            onClick={handleReset}
                                            disabled={!hasChanges || isLoading}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                                        >
                                            <RotateCcw className="w-4 h-4" />
                                            Reset changes
                                        </button>

                                        <button
                                            type="submit"
                                            disabled={isLoading || !hasChanges}
                                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {isLoading ? (
                                                <>
                                                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                    Saving...
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle2 className="w-4 h-4" />
                                                    Save profile changes
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </section>
                    </div>
                )}
            </main>

            <Footer />

            <ConfirmDialog
                open={confirmSave}
                variant="light"
                tone="primary"
                icon="edit"
                title="Save profile changes?"
                message="Confirm that you want to update your account profile information."
                confirmText="Yes, Save"
                onCancel={() => setConfirmSave(false)}
                onConfirm={() => {
                    setConfirmSave(false);
                    handleUpdate();
                }}
            />

            <ConfirmDialog
                open={confirmLogout}
                variant="light"
                tone="danger"
                icon="logout"
                title="Log out?"
                message="Are you sure you want to sign out of your PrepVault account?"
                confirmText="Yes, Logout"
                onCancel={() => setConfirmLogout(false)}
                onConfirm={handleConfirmLogout}
            />
        </div>
    );
}

export default UserSettings;
