import React, { useEffect, useRef, useState } from "react";
import { serverURL } from "../../../services/serverURL";
import { GetUserProfileAPI, UpdateUserProfileAPI } from "../../../services/AllAPI";
import { errorToast, successToast } from "../../../toastHelper";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  LogOut,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import BrandLogo from "../../../components/BrandLogo";
import ConfirmDialog from "../../../components/ConfirmDialog";
import Footer from "../../../components/Footer";
import { navigateBack } from "../../../utils/navigationHistory";

const DEFAULT_AVATAR = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

function UserSettings() {
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [preview, setPreview] = useState("");
  const [isFetching, setIsFetching] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmRemovePhoto, setConfirmRemovePhoto] = useState(false);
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

  const hasProfilePhoto = Boolean(preview || userDetails.profile);

  const handleRequestRemovePhoto = () => {
    if (userDetails.profile instanceof File && !savedSnapshot?.profile) {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
      setPreview("");
      setUserDetails((prev) => ({ ...prev, profile: "" }));
      return;
    }
    setConfirmRemovePhoto(true);
  };

  const handleConfirmRemovePhoto = async () => {
    setConfirmRemovePhoto(false);
    if (!token) return errorToast("Authentication token not found");
    setIsLoading(true);

    const reqBody = new FormData();
    reqBody.append("username", (userDetails.username || "").trim());
    reqBody.append("email", (userDetails.email || "").trim());
    reqBody.append("phone", (userDetails.phone || "").trim());
    reqBody.append("removeProfile", "true");

    const reqHeader = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    };

    try {
      const result = await UpdateUserProfileAPI(reqBody, reqHeader);
      if (result.status === 200) {
        if (objectUrlRef.current) {
          URL.revokeObjectURL(objectUrlRef.current);
          objectUrlRef.current = null;
        }
        setPreview("");
        successToast("Profile photo removed", { id: "remove-photo" });
        await getUser(token);
      }
    } catch (err) {
      console.error("Remove photo error:", err);
      errorToast("Could not remove profile photo");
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

  const iconInputClass =
    "w-full pl-10 pr-12 py-2.5 rounded-xl border border-[#E4DEC9] bg-[#F5F2EB]/60 text-[#1F1618] text-sm sm:text-base font-semibold placeholder:font-normal placeholder:text-[#8C7B7E] focus:outline-none focus:border-[#7A1C24] focus:bg-[#FFFDF9] focus:ring-2 focus:ring-[#7A1C24]/15 transition-all";

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F5F2EB] text-[#1F1618] flex flex-col overflow-x-hidden">
        {/* Full-Width Sticky Navbar */}
        <header className="bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
          <div className="w-full px-3.5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-2.5 sm:gap-4">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => navigateBack(navigate, "/home")}
                aria-label="Go back"
                className="p-2 rounded-xl border border-[#E4DEC9] text-[#1F1618] hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE]/70 transition-colors shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <Link to="/home" className="focus:outline-none truncate">
                <BrandLogo
                  size={30}
                  textClassName="text-lg sm:text-2xl font-bold tracking-tight text-[#1F1618]"
                  accentClassName="text-[#7A1C24]"
                />
              </Link>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <Link
                to="/my-application"
                className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] text-xs sm:text-sm font-semibold text-[#1F1618] transition-colors"
              >
                <Briefcase className="w-4 h-4 text-[#7A1C24]" />
                <span>Applications</span>
              </Link>
              <Link
                to="/notifications"
                aria-label="Notifications"
                className="p-2 rounded-xl border border-[#E4DEC9] text-[#5C4F51] hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE]/70 transition-colors"
              >
                <Bell className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => setConfirmLogout(true)}
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-[#F8ECEE] border border-[#E8C9CE] hover:bg-[#7A1C24] text-xs sm:text-sm font-bold text-[#7A1C24] hover:text-[#FFFDF9] transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Full-Width Content */}
        <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-7 sm:py-10 space-y-6">
          {isFetching ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-44 rounded-3xl bg-[#1F1618]/20" />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-4 h-64 rounded-3xl bg-[#FFFDF9] border border-[#E4DEC9]" />
                <div className="lg:col-span-8 h-64 rounded-3xl bg-[#FFFDF9] border border-[#E4DEC9]" />
              </div>
            </div>
          ) : (
            <>
              {/* TOP ESPRESSO IDENTITY HEADER CARD */}
              <motion.section
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                className="relative overflow-hidden bg-[#1F1618] text-[#FFFDF9] rounded-3xl border border-[#3D2D31] p-6 sm:p-8 shadow-xl"
              >
                <div className="pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full bg-[#C89B3C]/15 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-20 w-64 h-64 rounded-full bg-[#7A1C24]/30 blur-3xl" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
                    {/* Avatar with brass frame & floating camera trigger */}
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0">
                      <img
                        src={avatarSrc}
                        alt={userDetails.username || "User profile"}
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_AVATAR;
                        }}
                        className="w-full h-full rounded-2xl object-cover border-2 border-[#C89B3C]/80 bg-[#2C2023] shadow-lg"
                      />
                      <label
                        title="Change profile photo"
                        className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl bg-[#7A1C24] hover:bg-[#94242E] border-2 border-[#1F1618] text-[#FFFDF9] flex items-center justify-center cursor-pointer shadow-md transition-colors"
                      >
                        <Camera className="w-4 h-4" />
                        <input
                          type="file"
                          hidden
                          onChange={handleFileUpload}
                          accept="image/*"
                        />
                      </label>
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-[#C89B3C]/45 text-[11px] font-bold uppercase tracking-wider text-[#E4B85A]">
                          <Sparkles className="w-3 h-3" />
                          {userDetails.role || "User"} Account
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-semibold text-emerald-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          Active
                        </span>
                        {hasChanges && (
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[11px] font-semibold">
                            Unsaved edits
                          </span>
                        )}
                      </div>

                      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight truncate">
                        {userDetails.username || "PrepVault Member"}
                      </h1>
                      <p className="text-xs sm:text-sm text-[#D4C8BA] truncate">
                        {userDetails.email || "No email linked"}
                        {userDetails.phone ? ` · ${userDetails.phone}` : ""}
                      </p>
                    </div>
                  </div>

                  {/* Quick Photo / Reset Controls */}
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <label className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-[#FFFDF9] cursor-pointer transition-colors">
                      <Camera className="w-3.5 h-3.5 text-[#E4B85A]" />
                      Upload Photo
                      <input
                        type="file"
                        hidden
                        onChange={handleFileUpload}
                        accept="image/*"
                      />
                    </label>
                    {hasProfilePhoto && (
                      <button
                        type="button"
                        onClick={handleRequestRemovePhoto}
                        disabled={isLoading}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7A1C24]/40 hover:bg-[#7A1C24] border border-[#E8C9CE]/25 text-xs font-semibold text-[#FFE4E8] transition-colors disabled:opacity-45"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove Photo
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={!hasChanges || isLoading}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-[#E4DEC9] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset
                    </button>
                  </div>
                </div>
              </motion.section>

              {/* TWO-COLUMN SETTINGS WORKSPACE */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT COLUMN: WORKSPACE LINKS & SESSION */}
                <motion.aside
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.06, ease: EASE_OUT_EXPO }}
                  className="lg:col-span-4 space-y-4"
                >
                  <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-3xl p-5 sm:p-6 shadow-xs space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#7A1C24]">
                      Connected Suites
                    </p>

                    <Link
                      to="/shopping-profile"
                      className="group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F5F2EB] hover:bg-[#F8ECEE] border border-[#E4DEC9] hover:border-[#D9A7AE] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] text-[#7A1C24] flex items-center justify-center shrink-0">
                          <MapPin className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#1F1618] group-hover:text-[#7A1C24] truncate">
                            Shopping Profile
                          </p>
                          <p className="text-xs text-[#6E6063] truncate">
                            Saved checkout address
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#8C7B7E] group-hover:text-[#7A1C24] shrink-0" />
                    </Link>

                    <Link
                      to="/my-application"
                      className="group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F5F2EB] hover:bg-[#F8ECEE] border border-[#E4DEC9] hover:border-[#D9A7AE] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] text-[#7A1C24] flex items-center justify-center shrink-0">
                          <Briefcase className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#1F1618] group-hover:text-[#7A1C24] truncate">
                            My Applications
                          </p>
                          <p className="text-xs text-[#6E6063] truncate">
                            Track applied roles
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#8C7B7E] group-hover:text-[#7A1C24] shrink-0" />
                    </Link>

                    <Link
                      to="/notifications"
                      className="group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F5F2EB] hover:bg-[#F8ECEE] border border-[#E4DEC9] hover:border-[#D9A7AE] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] text-[#7A1C24] flex items-center justify-center shrink-0">
                          <Bell className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#1F1618] group-hover:text-[#7A1C24] truncate">
                            Job Alerts
                          </p>
                          <p className="text-xs text-[#6E6063] truncate">
                            Updates &amp; history
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#8C7B7E] group-hover:text-[#7A1C24] shrink-0" />
                    </Link>
                  </div>

                  <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl p-4 flex items-start gap-3 text-xs text-[#5C4F51] shadow-2xs">
                    <ShieldCheck className="w-4 h-4 text-[#7A1C24] shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      Profile photo and contact fields sync across your PrepVault navbar, job applications, and alerts.
                    </p>
                  </div>
                </motion.aside>

                {/* RIGHT COLUMN: CONTACT FORM (Full Name, Email, Phone Number ONLY) */}
                <motion.section
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.1, ease: EASE_OUT_EXPO }}
                  className="lg:col-span-8 bg-[#FFFDF9] border border-[#E4DEC9] rounded-3xl p-5 sm:p-8 shadow-xs"
                >
                  <form onSubmit={handleRequestSave} className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#EFE9DC]">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-widest text-[#7A1C24]">
                          Account Details
                        </span>
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#1F1618] mt-0.5">
                          Personal Contact Information
                        </h2>
                      </div>
                      <span className="text-xs font-semibold text-[#8A6518] bg-[#FBF4E2] border border-[#E9D7AA] px-3 py-1 rounded-full w-fit">
                        3 Core Fields
                      </span>
                    </div>

                    <div className="space-y-5">
                      {/* Full Name */}
                      <div>
                        <label
                          htmlFor="user-settings-name"
                          className="block text-[11px] font-bold uppercase tracking-wider text-[#5C4F51] mb-1.5"
                        >
                          Full Name
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-[#8C7B7E] absolute left-3.5 top-1/2 -translate-y-1/2" />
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
                            className={iconInputClass}
                            required
                          />
                        </div>
                      </div>

                      {/* Email Address */}
                      <div>
                        <label
                          htmlFor="user-settings-email"
                          className="block text-[11px] font-bold uppercase tracking-wider text-[#5C4F51] mb-1.5"
                        >
                          Email Address
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-[#8C7B7E] absolute left-3.5 top-1/2 -translate-y-1/2" />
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
                            className={iconInputClass}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => handleCopy("email", userDetails.email)}
                            title="Copy email"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-[#FFFDF9] border border-[#E4DEC9] text-[#5C4F51] hover:text-[#7A1C24] transition-colors"
                          >
                            {copiedField === "email" ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Phone Number */}
                      <div>
                        <label
                          htmlFor="user-settings-phone"
                          className="block text-[11px] font-bold uppercase tracking-wider text-[#5C4F51] mb-1.5"
                        >
                          Phone Number
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-[#8C7B7E] absolute left-3.5 top-1/2 -translate-y-1/2" />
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
                            className={iconInputClass}
                          />
                          <button
                            type="button"
                            onClick={() => handleCopy("phone", userDetails.phone)}
                            title="Copy phone number"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-[#FFFDF9] border border-[#E4DEC9] text-[#5C4F51] hover:text-[#7A1C24] transition-colors"
                          >
                            {copiedField === "phone" ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="pt-5 border-t border-[#EFE9DC] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                      <button
                        type="button"
                        onClick={handleReset}
                        disabled={!hasChanges || isLoading}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E4DEC9] bg-[#F5F2EB] hover:bg-[#EFE9DC] text-[#1F1618] text-xs sm:text-sm font-semibold transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Discard Changes
                      </button>

                      <motion.button
                        type="submit"
                        disabled={isLoading || !hasChanges}
                        whileHover={!isLoading && hasChanges ? { y: -1 } : undefined}
                        whileTap={!isLoading && hasChanges ? { scale: 0.98 } : undefined}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] border border-[#4A1116] shadow-[0_2px_0_#4A1116] text-[#FFFDF9] text-xs sm:text-sm font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLoading ? (
                          <>
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Saving...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            Save Profile Changes
                          </>
                        )}
                      </motion.button>
                    </div>
                  </form>
                </motion.section>
              </div>
            </>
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

        <ConfirmDialog
          open={confirmRemovePhoto}
          variant="light"
          tone="danger"
          icon="trash"
          title="Remove profile photo?"
          message="Your custom photo will be deleted and the navbar will revert to the default PrepVault emblem."
          confirmText="Yes, Remove"
          onCancel={() => setConfirmRemovePhoto(false)}
          onConfirm={handleConfirmRemovePhoto}
        />
      </div>
    </MotionConfig>
  );
}

export default UserSettings;
