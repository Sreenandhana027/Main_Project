import { getShoppingProfileAPI, updateShoppingProfileAPI } from "../services/AllAPI";

const EMPTY_SHOPPING_PROFILE = {
  name: "",
  email: "",
  phone: "",
  address: "",
  landmark: "",
  city: "",
  state: "",
  zip: "",
  addressLabel: "Home",
  deliveryPreference: "standard",
  deliveryNotes: "",
};

function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function getProfileStorageKey() {
  const user = getStoredUser();
  const idPart = user?._id || user?.email || "guest";
  return `pv_shopping_profile_${idPart}`;
}

export function getUserBaseDefaults() {
  const user = getStoredUser();
  return {
    name: user?.username || "",
    email: user?.email || "",
    phone: user?.phone || "",
  };
}

export function readCachedShoppingProfile() {
  const defaults = { ...EMPTY_SHOPPING_PROFILE, ...getUserBaseDefaults() };
  try {
    const raw = localStorage.getItem(getProfileStorageKey());
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      ...defaults,
      ...parsed,
      name: parsed?.name || defaults.name,
      email: parsed?.email || defaults.email,
      phone: parsed?.phone || defaults.phone,
    };
  } catch {
    return defaults;
  }
}

export function writeCachedShoppingProfile(profile) {
  const merged = {
    ...EMPTY_SHOPPING_PROFILE,
    ...getUserBaseDefaults(),
    ...profile,
  };
  try {
    localStorage.setItem(getProfileStorageKey(), JSON.stringify(merged));
    window.dispatchEvent(new Event("pv-shopping-profile-updated"));
  } catch {
    // Ignore storage quota issues
  }
  return merged;
}

export async function fetchAndSyncShoppingProfile() {
  const cached = readCachedShoppingProfile();
  const token = localStorage.getItem("userToken");
  if (!token) return cached;

  try {
    const res = await getShoppingProfileAPI({ Authorization: `Bearer ${token}` });
    if (res?.status === 200 && res?.data) {
      const serverData = res.data;
      const hasServerAddress = Boolean(
        serverData.address || serverData.city || serverData.state || serverData.zip
      );
      const hasCachedAddress = Boolean(
        cached.address || cached.city || cached.state || cached.zip
      );

      // Prefer server profile when present; preserve local address if server profile hasn't been saved yet
      const combined = hasServerAddress
        ? { ...cached, ...serverData }
        : hasCachedAddress
        ? { ...serverData, ...cached }
        : { ...cached, ...serverData };

      return writeCachedShoppingProfile(combined);
    }
  } catch {
    // Keep cached data if backend endpoint is temporarily unreachable
  }

  return cached;
}

export async function saveShoppingProfile(profile) {
  const savedLocal = writeCachedShoppingProfile(profile);
  const token = localStorage.getItem("userToken");
  if (!token) {
    return { profile: savedLocal, syncedRemote: false };
  }

  try {
    const res = await updateShoppingProfileAPI(savedLocal, {
      Authorization: `Bearer ${token}`,
    });
    if (res?.status === 200 && res?.data?.shoppingProfile) {
      const synced = writeCachedShoppingProfile(res.data.shoppingProfile);
      return { profile: synced, syncedRemote: true };
    }
  } catch {
    // Fallback gracefully to local cache if backend was not restarted yet
  }
  return { profile: savedLocal, syncedRemote: false };
}

export function hasSavedAddress(profile) {
  return Boolean(profile?.address?.trim() && profile?.city?.trim() && profile?.zip?.trim());
}

export function formatFullAddress(profile) {
  if (!profile) return "";
  const lines = [
    profile.address,
    profile.landmark ? `Near ${profile.landmark}` : "",
    [profile.city, profile.state, profile.zip].filter(Boolean).join(", "),
  ].filter(Boolean);
  return lines.join(", ");
}
