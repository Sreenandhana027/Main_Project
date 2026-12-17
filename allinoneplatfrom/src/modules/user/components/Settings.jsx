import { useCallback, useEffect, useState } from "react";
import { Camera, Eye, EyeOff, FileText, Lock, ShieldCheck, Trash2, User, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import ConfirmDialog from "../../../components/ConfirmDialog";
import AdminPageHeader from "../../admin/components/AdminPageHeader";
import { GetAdminAPI, UpdateUserAPI } from "../../../services/AllAPI";
import { serverURL } from "../../../services/serverURL";

function Settings() {
  const [token, setToken] = useState("");
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);
  const [confirmRemovePhoto, setConfirmRemovePhoto] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [adminDetails, setAdminDetails] = useState({
    username: "",
    password: "",
    bio: "",
    profile: "",
  });

  useEffect(() => {
    setToken(localStorage.getItem("adminToken") || "");
  }, []);

  const getAdmin = useCallback(async (activeToken) => {
    if (!activeToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const result = await GetAdminAPI({
        Authorization: `Bearer ${activeToken}`,
      });
      if (result.status === 200 && result.data) {
        setAdminDetails({
          username: result.data.username || "",
          password: "",
          bio: result.data.bio || "",
          profile: result.data.profile || "",
        });
        setPreview(
          result.data.profile ? `${serverURL}/uploads/${result.data.profile}` : ""
        );
        localStorage.setItem("admin", JSON.stringify(result.data));
        window.dispatchEvent(new Event("storage"));
      }
    } catch (err) {
      console.log("Get admin error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) getAdmin(token);
    else setLoading(false);
  }, [token, getAdmin]);

  const handleFileUpload = (e) => {
    const image = e.target.files?.[0];
    if (!image) return;
    setPreview(URL.createObjectURL(image));
    setAdminDetails((prev) => ({
      ...prev,
      profile: image,
    }));
  };

  const handleUpdate = async () => {
    if (!token) {
      toast.error("Admin session expired. Please sign in again.");
      return;
    }
    if (!adminDetails.username?.trim()) {
      toast.error("Username cannot be empty.");
      return;
    }

    const reqBody = new FormData();
    reqBody.append("username", adminDetails.username.trim());
    if (adminDetails.password?.trim()) {
      reqBody.append("password", adminDetails.password);
    }
    reqBody.append("bio", adminDetails.bio || "");

    if (adminDetails.profile instanceof File) {
      reqBody.append("profile", adminDetails.profile);
    }

    setSaving(true);
    try {
      const result = await UpdateUserAPI(reqBody, {
        Authorization: `Bearer ${token}`,
      });
      if (result.status === 200) {
        if (result.data?.updatedAdmin) {
          localStorage.setItem("admin", JSON.stringify(result.data.updatedAdmin));
          window.dispatchEvent(new Event("storage"));
        }
        if (!result.data?.message) {
          toast.success("Profile updated successfully");
        }
        setAdminDetails((prev) => ({ ...prev, password: "" }));
        getAdmin(token);
      }
    } catch (err) {
      console.log("Update error:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleRemovePhoto = async () => {
    setConfirmRemovePhoto(false);
    if (!token) {
      toast.error("Admin session expired. Please sign in again.");
      return;
    }
    const reqBody = new FormData();
    reqBody.append("username", (adminDetails.username || "Admin").trim());
    reqBody.append("bio", adminDetails.bio || "");
    reqBody.append("removeProfile", "true");

    setSaving(true);
    try {
      const result = await UpdateUserAPI(reqBody, {
        Authorization: `Bearer ${token}`,
      });
      if (result.status === 200) {
        setPreview("");
        setAdminDetails((prev) => ({ ...prev, profile: "" }));
        if (result.data?.updatedAdmin) {
          localStorage.setItem("admin", JSON.stringify(result.data.updatedAdmin));
          window.dispatchEvent(new Event("storage"));
        }
        toast.success("Admin profile photo removed");
        getAdmin(token);
      }
    } catch (err) {
      console.log("Remove admin photo error:", err);
      toast.error("Could not remove profile photo");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitConfirm = (e) => {
    e.preventDefault();
    if (!adminDetails.username?.trim()) {
      toast.error("Username cannot be empty.");
      return;
    }
    setConfirmSave(true);
  };

  const initials = (adminDetails.username || "AD").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-[#0f0f11] text-[#e8e8e8] px-6 md:px-10 py-8 font-sans">
      <AdminPageHeader
        eyebrow="ACCOUNT & SECURITY"
        title="Admin Settings"
        subtitle="Manage your administrator profile photo, username, password, and bio"
      />

      {loading ? (
        <div className="rounded-xl border border-white/10 bg-[#131316] py-20 text-center text-zinc-400 text-sm">
          Loading administrator profile...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Identity Card */}
          <div className="lg:col-span-4 rounded-xl border border-white/10 bg-[#131316] p-6">
            <div className="flex flex-col items-center text-center">
              <label className="relative cursor-pointer group">
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleFileUpload}
                />

                {preview ? (
                  <img
                    src={preview}
                    alt={adminDetails.username || "Admin"}
                    className="w-28 h-28 rounded-2xl object-cover border border-white/15 shadow-lg group-hover:opacity-90 transition"
                  />
                ) : (
                  <div className="w-28 h-28 rounded-2xl bg-[#1a1a1f] border border-white/15 flex items-center justify-center text-2xl font-bold text-violet-300">
                    {initials}
                  </div>
                )}

                <span className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl bg-[#1a1a1f] border border-violet-500/40 text-violet-300 flex items-center justify-center shadow-md group-hover:bg-violet-600 group-hover:text-white transition">
                  <Camera size={16} />
                </span>
              </label>

              <h2 className="mt-5 text-lg font-bold text-white">
                {adminDetails.username || "Administrator"}
              </h2>

              <span className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-violet-500/15 text-violet-300 border border-violet-500/30">
                <ShieldCheck size={12} /> System Admin
              </span>

              <p className="mt-3 text-xs text-zinc-400 leading-relaxed max-w-xs">
                {adminDetails.bio?.trim()
                  ? adminDetails.bio
                  : "Add a short bio to describe your administrative role."}
              </p>

              <label className="mt-5 w-full cursor-pointer inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#1a1a1f] hover:bg-white/10 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition">
                <Camera size={14} /> Change Profile Photo
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleFileUpload}
                />
              </label>
              {preview && (
                <button
                  type="button"
                  onClick={() => setConfirmRemovePhoto(true)}
                  disabled={saving}
                  className="mt-2.5 w-full inline-flex items-center justify-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-4 py-2 text-xs font-semibold text-rose-300 transition disabled:opacity-50"
                >
                  <Trash2 size={14} /> Remove Profile Photo
                </button>
              )}
              <p className="text-[11px] text-zinc-500 mt-2">
                Supports PNG, JPG, WEBP
              </p>
            </div>
          </div>

          {/* Right Form Card */}
          <form
            onSubmit={handleSubmitConfirm}
            className="lg:col-span-8 rounded-xl border border-white/10 bg-[#131316] p-6 sm:p-8"
          >
            <div className="pb-4 mb-6 border-b border-white/10">
              <h3 className="text-sm font-semibold text-white">
                Profile &amp; Credentials
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Update your sign-in details or administrator bio below.
              </p>
            </div>

            <div className="space-y-5">
              {/* Username */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-widest text-zinc-400 mb-2">
                  Username <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <User
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                  />
                  <input
                    type="text"
                    value={adminDetails.username}
                    onChange={(e) =>
                      setAdminDetails({
                        ...adminDetails,
                        username: e.target.value,
                      })
                    }
                    placeholder="Enter admin username"
                    className="w-full bg-[#09090b] border border-zinc-700 hover:border-zinc-500 focus:border-violet-500 rounded-lg pl-10 pr-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-widest text-zinc-400 mb-2">
                  New Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={adminDetails.password}
                    onChange={(e) =>
                      setAdminDetails({
                        ...adminDetails,
                        password: e.target.value,
                      })
                    }
                    placeholder="Leave blank to keep existing password"
                    className="w-full bg-[#09090b] border border-zinc-700 hover:border-zinc-500 focus:border-violet-500 rounded-lg pl-10 pr-10 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-widest text-zinc-400 mb-2">
                  Bio
                </label>
                <div className="relative">
                  <FileText
                    size={16}
                    className="absolute left-3.5 top-3 text-zinc-500"
                  />
                  <textarea
                    rows={3}
                    value={adminDetails.bio}
                    onChange={(e) =>
                      setAdminDetails({
                        ...adminDetails,
                        bio: e.target.value,
                      })
                    }
                    placeholder="Write a short bio about your admin responsibilities..."
                    className="w-full bg-[#09090b] border border-zinc-700 hover:border-zinc-500 focus:border-violet-500 rounded-lg pl-10 pr-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="mt-7 pt-5 border-t border-white/10 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => token && getAdmin(token)}
                className="px-4 py-2 rounded-lg border border-white/10 bg-[#1a1a1f] text-sm font-medium text-zinc-300 hover:bg-white/10 transition disabled:opacity-50"
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white border border-violet-500/40 text-sm font-semibold transition disabled:opacity-50"
              >
                <CheckCircle2 size={15} />
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={confirmSave}
        variant="dark"
        tone="primary"
        icon="edit"
        title="Save admin settings?"
        message="Confirm updating your administrator profile and security settings."
        confirmText="Yes, Save Changes"
        onCancel={() => setConfirmSave(false)}
        onConfirm={() => {
          setConfirmSave(false);
          handleUpdate();
        }}
      />

      <ConfirmDialog
        open={confirmRemovePhoto}
        variant="dark"
        tone="danger"
        icon="trash"
        title="Remove admin profile photo?"
        message="Your current profile picture will be removed and your initials will be displayed instead."
        confirmText="Yes, Remove"
        onCancel={() => setConfirmRemovePhoto(false)}
        onConfirm={handleRemovePhoto}
      />
    </div>
  );
}

export default Settings;
