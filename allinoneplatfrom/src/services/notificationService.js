import axios from "axios";
import { serverURL } from "./serverURL";
import { getAllJobsAPI } from "./AllAPI";

function getUserKey() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return user?.email || "guest";
  } catch {
    return "guest";
  }
}

function getReadIds() {
  try {
    const raw = localStorage.getItem(`pv_read_notifs_${getUserKey()}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.map(String) : []);
  } catch {
    return new Set();
  }
}

function saveReadIds(idSet) {
  try {
    localStorage.setItem(`pv_read_notifs_${getUserKey()}`, JSON.stringify([...idSet]));
    window.dispatchEvent(new Event("pv-notifications-updated"));
  } catch {
    // ignore storage errors
  }
}

function mapJobsToNotifications(jobs) {
  const readIds = getReadIds();
  const visibleJobs = jobs.filter(
    (job) => !job.status || job.status === "Published" || job.status === "Active"
  );
  const sorted = [...visibleJobs].sort((a, b) => {
    const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    if (tA !== tB) return tB - tA;
    return String(b._id || "").localeCompare(String(a._id || ""));
  });

  return sorted.slice(0, 30).map((job) => {
    const id = `job-${job._id}`;
    return {
      _id: id,
      jobId: job._id,
      title: `New Job Posted: ${job.title}`,
      message: `${job.companyName || "PrepVault Partner"} is hiring for ${job.title} (${job.type || "Full Time"}) in ${job.location || "Remote"}.`,
      companyName: job.companyName || "PrepVault Partner",
      location: job.location || "",
      type: job.type || "",
      salary: job.salary || "",
      createdAt: job.createdAt,
      isRead: readIds.has(id) || readIds.has(String(job._id)),
      fromBackend: false,
    };
  });
}

export async function fetchUserNotifications() {
  const token = localStorage.getItem("userToken");

  if (token) {
    try {
      const res = await axios.get(`${serverURL}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 200 && res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        const readIds = getReadIds();
        return res.data.data.map((n) => ({
          ...n,
          isRead: Boolean(n.isRead || readIds.has(String(n._id))),
          fromBackend: true,
        }));
      }
    } catch {
      // Fallback gracefully if backend doesn't expose /api/notifications yet
    }
  }

  try {
    const jobsRes = await getAllJobsAPI();
    if (jobsRes.status === 200 && Array.isArray(jobsRes.data)) {
      return mapJobsToNotifications(jobsRes.data);
    }
  } catch {
    // ignore
  }

  return [];
}

export async function markNotificationAsRead(notif) {
  const readIds = getReadIds();
  readIds.add(String(notif._id));
  if (notif.jobId) readIds.add(String(notif.jobId));
  saveReadIds(readIds);

  const token = localStorage.getItem("userToken");
  if (token && notif.fromBackend) {
    try {
      await axios.put(
        `${serverURL}/api/notifications/read/${notif._id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch {
      // ignore if endpoint unavailable
    }
  }
}

export async function markAllUserNotificationsRead(notifications) {
  const readIds = getReadIds();
  for (const n of notifications) {
    readIds.add(String(n._id));
    if (n.jobId) readIds.add(String(n.jobId));
  }
  saveReadIds(readIds);

  const token = localStorage.getItem("userToken");
  if (token) {
    try {
      await axios.put(
        `${serverURL}/api/notifications/read-all`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch {
      // ignore if endpoint unavailable
    }
  }
}
