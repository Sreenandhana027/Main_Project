import { useEffect, useState } from "react";
import logoImg from "../images/favicon_hex_256x256.png";
import { serverURL } from "../services/serverURL";

function resolveProfileImage(profile) {
  if (!profile || typeof profile !== "string") return null;
  if (profile.startsWith("http://") || profile.startsWith("https://")) {
    return profile;
  }
  return `${serverURL}/uploads/${profile}`;
}

function getStoredUserProfile() {
  try {
    if (!localStorage.getItem("userToken")) return null;
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return resolveProfileImage(parsed?.profile);
  } catch {
    return null;
  }
}

export default function BrandLogo({
  size = 34,
  textClassName = "text-xl font-bold tracking-tight text-gray-900",
  accentClassName = "",
  label = "PrepVault",
  className = "",
  profileUrl,
  useUserProfile = true,
}) {
  const [storedProfile, setStoredProfile] = useState(() =>
    useUserProfile ? getStoredUserProfile() : null
  );

  useEffect(() => {
    if (!useUserProfile) return;
    const syncProfile = () => setStoredProfile(getStoredUserProfile());
    syncProfile();
    window.addEventListener("storage", syncProfile);
    return () => window.removeEventListener("storage", syncProfile);
  }, [useUserProfile]);

  const resolvedOverride = profileUrl ? resolveProfileImage(profileUrl) : null;
  const imgSrc = (useUserProfile ? resolvedOverride || storedProfile : null) || logoImg;
  const isProfilePhoto = imgSrc !== logoImg;

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src={imgSrc}
        alt={isProfilePhoto ? "User Profile" : "PrepVault Logo"}
        width={size}
        height={size}
        onError={(e) => {
          if (e.currentTarget.src !== logoImg) {
            e.currentTarget.src = logoImg;
          }
        }}
        className={
          isProfilePhoto
            ? "rounded-full object-cover border border-gray-200 shadow-xs shrink-0"
            : "rounded-lg object-contain shrink-0"
        }
        style={{ width: size, height: size }}
      />
      <span className={textClassName}>
        {label === "PrepVault" ? (
          <>
            Prep<span className={accentClassName}>Vault</span>
          </>
        ) : (
          label
        )}
      </span>
    </span>
  );
}
