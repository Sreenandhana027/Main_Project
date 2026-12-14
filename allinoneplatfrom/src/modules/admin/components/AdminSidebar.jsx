import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { CiSettings } from "react-icons/ci";
import { FaRegCalendarCheck } from "react-icons/fa";
import { HiOutlineShoppingCart } from "react-icons/hi";
import { HiOutlineUsers } from "react-icons/hi2";
import { LiaVideoSolid } from "react-icons/lia";
import { Building2, Menu, X } from "lucide-react";
import toast from "react-hot-toast";
import ConfirmDialog from "../../../components/ConfirmDialog";
import {
  RiDashboardLine,
  RiShieldKeyholeLine,
  RiMenuFoldLine,
  RiMenuUnfoldLine,
  RiLogoutBoxRLine,
} from "react-icons/ri";

const NAV_LINKS = [
  {
    icon: <RiDashboardLine size={18} />,
    label: "Dashboard",
    to: "/adminDash",
    matchPaths: ["/adminDash", "/adminpre"],
  },
  {
    icon: <HiOutlineUsers size={18} />,
    label: "Users",
    to: "/userslist",
    matchPaths: ["/userslist"],
  },
  {
    icon: <FaRegCalendarCheck size={16} />,
    label: "Aptitude",
    to: "/manage-aptitude",
    matchPaths: ["/manage-aptitude"],
  },
  {
    icon: <Building2 size={18} />,
    label: "Companies",
    to: "/manage-companies",
    matchPaths: ["/manage-companies"],
  },
  {
    icon: <HiOutlineShoppingCart size={18} />,
    label: "Shopping",
    to: "/manageprdct",
    matchPaths: ["/manageprdct"],
  },
  {
    icon: <LiaVideoSolid size={19} />,
    label: "Videos",
    to: "/managevdo",
    matchPaths: ["/managevdo"],
  },
  {
    icon: <CiSettings size={18} />,
    label: "Settings",
    to: "/settings",
    matchPaths: ["/settings"],
  },
];

export default function AdminSidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [logoutConfirm, setLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setLogoutConfirm(true);
  };

  const confirmLogout = () => {
    setLogoutConfirm(false);
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    toast.success("Logged out successfully");
    navigate("/role", { replace: true });
  };

  const renderNavContent = (isCompact) => (
    <>
      {/* Logo */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: isCompact ? "center" : "space-between",
          gap: 10,
          padding: "4px 8px 20px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          marginBottom: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: "#7c3aed",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <RiShieldKeyholeLine color="#fff" size={15} />
          </div>
          {!isCompact && (
            <span
              style={{
                fontWeight: 700,
                fontSize: 14,
                letterSpacing: "-0.2px",
                color: "#fff",
                whiteSpace: "nowrap",
              }}
            >
              Admin Panel
            </span>
          )}
        </div>
        {mobileOpen && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="md:hidden text-zinc-400 hover:text-white p-1"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav links */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
        {NAV_LINKS.map((item) => {
          const isActive = item.matchPaths.includes(pathname);
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => mobileOpen && setMobileOpen(false)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "9px 10px",
                borderRadius: 8,
                color: isActive ? "#c4b5fd" : "rgba(255,255,255,0.5)",
                background: isActive ? "rgba(124,58,237,0.16)" : "transparent",
                textDecoration: "none",
                fontSize: 13,
                fontWeight: isActive ? 600 : 400,
                transition: "all 0.15s",
                whiteSpace: "nowrap",
                overflow: "hidden",
                justifyContent: isCompact ? "center" : "flex-start",
              }}
              onMouseOver={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                  e.currentTarget.style.color = "rgba(255,255,255,0.85)";
                }
              }}
              onMouseOut={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "rgba(255,255,255,0.5)";
                }
              }}
              title={isCompact ? item.label : undefined}
            >
              <span style={{ flexShrink: 0 }}>{item.icon}</span>
              {!isCompact && <span>{item.label}</span>}
            </Link>
          );
        })}
      </div>

      {/* Logout + Collapse */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 4,
          paddingTop: 8,
          borderTop: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <button
          type="button"
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "9px 10px",
            borderRadius: 8,
            cursor: "pointer",
            background: "transparent",
            border: "none",
            color: "rgba(239,68,68,0.75)",
            fontSize: 13,
            whiteSpace: "nowrap",
            overflow: "hidden",
            justifyContent: isCompact ? "center" : "flex-start",
          }}
          title={isCompact ? "Logout" : undefined}
        >
          <RiLogoutBoxRLine size={17} />
          {!isCompact && <span>Logout</span>}
        </button>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="hidden md:flex"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 8,
            color: "rgba(255,255,255,0.45)",
            padding: "8px",
            cursor: "pointer",
            fontSize: 16,
            alignItems: "center",
            justifyContent: "center",
          }}
          title={isCompact ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCompact ? <RiMenuUnfoldLine /> : <RiMenuFoldLine />}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside
        className="hidden md:flex"
        style={{
          width: collapsed ? 64 : 216,
          minHeight: "100vh",
          background: "#131316",
          borderRight: "1px solid rgba(255,255,255,0.06)",
          flexDirection: "column",
          padding: "20px 10px",
          gap: 4,
          transition: "width 0.2s ease",
          flexShrink: 0,
          position: "sticky",
          top: 0,
          height: "100vh",
          overflowY: "auto",
          overflowX: "hidden",
          zIndex: 30,
        }}
      >
        {renderNavContent(collapsed)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            style={{
              width: 240,
              background: "#131316",
              borderRight: "1px solid rgba(255,255,255,0.08)",
              display: "flex",
              flexDirection: "column",
              padding: "20px 12px",
              gap: 4,
              position: "relative",
              zIndex: 10,
              height: "100vh",
              overflowY: "auto",
            }}
          >
            {renderNavContent(false)}
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={logoutConfirm}
        variant="dark"
        tone="danger"
        icon="logout"
        title="Log out of Admin Panel?"
        message="You will be signed out of your administrator session."
        confirmText="Yes, Logout"
        onCancel={() => setLogoutConfirm(false)}
        onConfirm={confirmLogout}
      />
    </>
  );
}

export function AdminLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div
      className="admin-dark-shell"
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#0f0f11",
        color: "#e8e8e8",
      }}
    >
      <AdminSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar for toggling sidebar */}
        <div className="flex md:hidden items-center justify-between px-4 py-3 bg-[#131316] border-b border-white/10 sticky top-0 z-20">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-200 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg"
          >
            <Menu size={16} /> Menu
          </button>
          <span className="text-sm font-bold text-white">Admin Panel</span>
        </div>

        <div className="flex-1 min-w-0">{children || <Outlet />}</div>
      </div>
    </div>
  );
}
