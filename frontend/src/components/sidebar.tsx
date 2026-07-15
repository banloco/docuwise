"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";
import { useQuery } from "@tanstack/react-query";
import { creditsApi } from "@/lib/api";

const NAV_ITEMS = [
  {
    href: "/dashboard",
    label: "Mes documents",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="2" y="1.5" width="11" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
        <line x1="5.5" y1="5.5" x2="10" y2="5.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        <line x1="5.5" y1="8" x2="10" y2="8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        <line x1="5.5" y1="10.5" x2="8" y2="10.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    href: "/credits",
    label: "Crédits",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M9 5.5v1m0 5v1M7 9h2.5a1 1 0 1 0 0-2H8a1 1 0 1 1 0-2H11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    href: "/account",
    label: "Mon compte",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="6.5" r="3" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M3 15c0-3.314 2.686-5 6-5s6 1.686 6 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    ),
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const { data: balance } = useQuery({
    queryKey: ["credits-balance"],
    queryFn: () => creditsApi.balance().then((r) => r.data),
    staleTime: 30_000,
  });

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const isAdmin = user?.role === "admin";

  return (
    <aside className="w-56 shrink-0 bg-white border-r border-gray-200 flex flex-col min-h-screen">
      {/* Logo */}
      <div className="px-5 py-4 border-b border-gray-100">
        <Link href="/dashboard" className="text-[#1B4F72] font-semibold text-lg tracking-tight">
          DocuWise
        </Link>
      </div>

      {/* Credits badge */}
      <div className="px-4 py-3 border-b border-gray-100">
        <Link href="/credits" className="flex items-center gap-2 bg-[#FEF3E2] border border-[#FAC775] rounded-lg px-3 py-2 hover:bg-[#FDE9C0] transition-colors">
          <span className="text-[#F39C12] text-base">⚡</span>
          <div>
            <p className="text-[11px] text-[#854F0B] font-medium">
              {balance?.balance ?? "…"} crédits
            </p>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                active
                  ? "bg-[#E6F1FB] text-[#1B4F72] font-medium"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              <span className={active ? "text-[#1B4F72]" : "text-gray-400"}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}

        {isAdmin && (
          <Link
            href="/admin"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              pathname.startsWith("/admin")
                ? "bg-[#E6F1FB] text-[#1B4F72] font-medium"
                : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            }`}
          >
            <span className={pathname.startsWith("/admin") ? "text-[#1B4F72]" : "text-gray-400"}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <rect x="2" y="2" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.4"/>
                <rect x="10" y="2" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.4"/>
                <rect x="2" y="10" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.4"/>
                <rect x="10" y="10" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.4"/>
              </svg>
            </span>
            Administration
          </Link>
        )}
      </nav>

      {/* User + logout */}
      <div className="px-4 py-4 border-t border-gray-100">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-8 h-8 bg-[#1B4F72] rounded-full flex items-center justify-center text-white text-sm font-medium shrink-0">
            {(user?.full_name ?? user?.email ?? "U")[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-800 truncate">{user?.full_name ?? "Utilisateur"}</p>
            <p className="text-[11px] text-gray-400 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left text-xs text-gray-400 hover:text-red-500 transition-colors px-1"
        >
          Déconnexion →
        </button>
      </div>
    </aside>
  );
}
