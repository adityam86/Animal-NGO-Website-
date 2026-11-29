"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Heart,
  ShieldAlert,
  Users,
  IndianRupee,
  BookOpen,
  LogOut,
  ClipboardList,
  Stethoscope,
  Building,
  BarChart2,
  ExternalLink,
  X,
  HeartHandshake,
  Inbox,
  ShieldCheck,
  HeartPulse,
  CalendarDays,
  Camera,
  SearchCheck,
  HomeIcon,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", icon: Home, label: "Dashboard", exact: true },
  { href: "/admin/rescues", icon: ShieldAlert, label: "Rescue Cases", badge: "Live" },
  { href: "/admin/lost-found", icon: SearchCheck, label: "Lost & Found" },
  { href: "/admin/adoption", icon: ClipboardList, label: "Adoptions" },
  { href: "/admin/foster", icon: HomeIcon, label: "Foster Care" },
  { href: "/admin/animals", icon: Heart, label: "Animals" },
  { href: "/admin/medical", icon: Stethoscope, label: "Medical Portal" },
  { href: "/admin/fundraisers", icon: HeartPulse, label: "Fundraisers" },
  { href: "/admin/drives", icon: CalendarDays, label: "ABC & ARV Drives" },
  { href: "/admin/donations", icon: IndianRupee, label: "Donations" },
  { href: "/admin/sponsorships", icon: HeartHandshake, label: "Sponsorships" },
  { href: "/admin/volunteers", icon: Users, label: "Volunteers" },
  { href: "/admin/inquiries", icon: Inbox, label: "Inquiries" },
  { href: "/admin/gallery", icon: Camera, label: "Photo Gallery" },
  { href: "/admin/shelters", icon: Building, label: "Shelters" },
  { href: "/admin/reports", icon: BarChart2, label: "Reports & Analytics" },
  { href: "/admin/stories", icon: BookOpen, label: "Rescue Stories" },
  { href: "/admin/settings", icon: ShieldCheck, label: "Team & Audit" },
];

import type { AdminUserSummary } from "./AdminShell";

interface AdminSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  adminUser?: AdminUserSummary;
}

export default function AdminSidebar({ isOpen = false, onClose, adminUser }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className={`admin-sidebar ${isOpen ? "admin-sidebar-open" : ""}`}>
      {/* Brand Header */}
      <div
        style={{
          padding: "1.25rem 1.25rem",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ fontSize: "1.3rem" }}>🐾</span>
            <div
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.2rem",
                fontWeight: 800,
                color: "#4ade80",
                letterSpacing: "-0.01em",
              }}
            >
              Ayudar <span style={{ color: "#f8fafc", fontWeight: 600 }}>Ops</span>
            </div>
          </div>
          <div
            style={{
              fontSize: "0.68rem",
              color: "#64748b",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginTop: "0.15rem",
            }}
          >
            Command & Sanctuary Center
          </div>
        </div>

        {/* Close Button on Mobile Phone Screens */}
        <button
          type="button"
          onClick={onClose}
          className="admin-mobile-only"
          aria-label="Close menu"
          style={{
            background: "rgba(255, 255, 255, 0.08)",
            border: "none",
            color: "#f8fafc",
            width: 32,
            height: 32,
            borderRadius: "var(--radius-md)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background 0.15s",
          }}
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation List */}
      <nav
        style={{
          padding: "1.25rem 0.75rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.3rem",
          flex: 1,
          overflowY: "auto",
        }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0.65rem 0.9rem",
                borderRadius: "var(--radius-md)",
                color: isActive ? "#4ade80" : "#94a3b8",
                background: isActive
                  ? "rgba(34, 197, 94, 0.14)"
                  : "transparent",
                borderLeft: isActive
                  ? "3px solid #22c55e"
                  : "3px solid transparent",
                textDecoration: "none",
                fontWeight: isActive ? 700 : 500,
                fontSize: "0.88rem",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                  e.currentTarget.style.color = "#f8fafc";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "#94a3b8";
                }
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <Icon size={17} style={{ color: isActive ? "#22c55e" : "#64748b", flexShrink: 0 }} />
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span
                  style={{
                    fontSize: "0.65rem",
                    fontWeight: 800,
                    padding: "0.15rem 0.45rem",
                    borderRadius: "var(--radius-full)",
                    background: "rgba(239, 68, 68, 0.2)",
                    color: "#f87171",
                    border: "1px solid rgba(239, 68, 68, 0.4)",
                  }}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Utility Actions */}
      <div
        style={{
          padding: "1rem 0.75rem",
          borderTop: "1px solid rgba(255, 255, 255, 0.08)",
          display: "flex",
          flexDirection: "column",
          gap: "0.4rem",
        }}
      >
        <Link
          href="/"
          target="_blank"
          onClick={onClose}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.6rem",
            padding: "0.55rem 0.85rem",
            borderRadius: "var(--radius-md)",
            color: "#94a3b8",
            fontSize: "0.82rem",
            fontWeight: 500,
            textDecoration: "none",
            transition: "all 0.15s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
            e.currentTarget.style.color = "#f8fafc";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "#94a3b8";
          }}
        >
          <ExternalLink size={15} style={{ color: "#64748b" }} />
          <span>View Public Site</span>
        </Link>

        {adminUser && (
          <div
            style={{
              padding: "0.5rem 0.75rem",
              borderRadius: "var(--radius-md)",
              background: "rgba(255, 255, 255, 0.04)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              fontSize: "0.75rem",
              color: "#cbd5e1",
            }}
          >
            <div style={{ fontWeight: 700, color: "#f8fafc", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {adminUser.name}
            </div>
            <div style={{ fontSize: "0.68rem", color: "#94a3b8", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {adminUser.role} · {adminUser.email}
            </div>
          </div>
        )}

        <form action="/api/logout" method="POST">
          <button
            type="submit"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              padding: "0.55rem 0.85rem",
              width: "100%",
              background: "transparent",
              color: "#94a3b8",
              borderRadius: "var(--radius-md)",
              border: "none",
              cursor: "pointer",
              fontWeight: 500,
              fontSize: "0.82rem",
              transition: "all 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(239, 68, 68, 0.12)";
              e.currentTarget.style.color = "#f87171";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "#94a3b8";
            }}
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
