"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Newspaper,
  FileText,
  FolderKanban,
  Tags,
  Mail,
  Users,
  HelpCircle,
  Bell,
  MapPin,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
  UserCheck,
  AlertTriangle,
  History,
  Sparkles,
} from "lucide-react";
import { clearToken, clearUser } from "@/utils/helper/localStorage";
import { logoutUser } from "@/utils/services/auth.services";
import useAuth from "@/utils/helper/useAuth";
import SignOutModal from "@/components/auth/SignOutModal";
import logo from "@/assets/images/full-logo.svg";
import shortLogo from "@/assets/images/short-logo.svg";

export default function Sidebar({
  collapsed,
  toggleSidebar,
  mobileOpen,
  closeMobile,
}) {
  const path = usePathname();
  const user = useAuth();
  const isAdmin = user?.role === "admin";
  const isEditorial = ["admin", "editor"].includes(user?.role);
  const [signOutOpen, setSignOutOpen] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);

  const handleLogOut = () => {
    setSignOutOpen(true);
  };

  const confirmLogOut = async () => {
    setSigningOut(true);
    await logoutUser();
    clearToken();
    clearUser();
    window.location.href = "/";
  };

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, show: true },
    { label: "AI Content Generator", href: "/dashboard/ai-generator", icon: Sparkles, show: true },
    { label: "News", href: "/dashboard/news", icon: Newspaper, show: true },
    { label: "Articles", href: "/dashboard/articles", icon: FileText, show: true },
    { label: "Categories", href: "/dashboard/categories", icon: FolderKanban, show: isEditorial },
    { label: "Tags", href: "/dashboard/tags", icon: Tags, show: isEditorial },
    { label: "Locations", href: "/dashboard/locations", icon: MapPin, show: isAdmin },
    { label: "Submissions", href: "/dashboard/submissions", icon: Mail, show: isAdmin },
    { label: "Citizen Desk", href: "/dashboard/citizen", icon: UserCheck, show: isAdmin },
    { label: "Corrections", href: "/dashboard/corrections", icon: AlertTriangle, show: isAdmin },
    { label: "FAQs", href: "/dashboard/faqs", icon: HelpCircle, show: isAdmin },
    { label: "Push Alerts", href: "/dashboard/notifications", icon: Bell, show: isAdmin },
    { label: "Activity Logs", href: "/dashboard/activity", icon: History, show: isAdmin },
    { label: "Users", href: "/dashboard/users", icon: Users, show: isAdmin },
  ];

  const renderNavLinks = (isMobile = false) => (
    <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
      {navItems
        .filter((item) => item.show)
        .map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/dashboard"
              ? path === "/dashboard"
              : path === item.href ||
                (item.href !== "/dashboard/news/add" &&
                  path.startsWith(`${item.href}/`) &&
                  !path.startsWith("/dashboard/news/add"));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={isMobile ? closeMobile : undefined}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-brand text-white shadow-sm"
                  : "text-ink-secondary hover:bg-paper-subtle hover:text-ink"
              } ${collapsed && !isMobile ? "justify-center px-2" : ""}`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {(!collapsed || isMobile) && (
                <span className="truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden h-screen sticky top-0 shrink-0 flex-col border-r border-rule bg-paper-card transition-all duration-200 lg:flex ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-rule px-4">
          <Link href="/dashboard" className="flex items-center overflow-hidden">
            {collapsed ? (
              <Image src={shortLogo} alt="Lokjyot" className="h-8 w-auto" />
            ) : (
              <Image src={logo} alt="Jalna Lokjyot" className="h-8 w-auto" />
            )}
          </Link>
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-rule text-ink-muted hover:bg-paper-subtle hover:text-ink"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderNavLinks(false)}

        <div className="border-t border-rule p-3">
          <button
            type="button"
            onClick={handleLogOut}
            title={collapsed ? "Logout" : undefined}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 ${
              collapsed ? "justify-center px-2" : ""
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            onClick={closeMobile}
            className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-paper-card shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-rule px-4">
              <Link href="/dashboard" onClick={closeMobile}>
                <Image src={logo} alt="Jalna Lokjyot" className="h-8 w-auto" />
              </Link>
              <button
                type="button"
                onClick={closeMobile}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-md text-ink-muted hover:bg-paper-subtle"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(true)}
            <div className="border-t border-rule p-3">
              <button
                type="button"
                onClick={handleLogOut}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      <SignOutModal
        open={signOutOpen}
        loading={signingOut}
        onClose={() => setSignOutOpen(false)}
        onConfirm={confirmLogOut}
      />
    </>
  );
}
