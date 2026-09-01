/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth } from "@/context/AuthContext"
import { logoutAction } from "@/components/navbar/navbar.actions"

export default function ProfileLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { user, isLoading } = useAuth()
  const isPro = (user?.profile as any)?.accountType === "PROFESSIONNEL"

  const navItems = [
    {
      label: "Mon profil",
      href: "/compte",
      icon: (active: boolean) => (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="8" r="4" stroke={active ? "#295DA9" : "#9ca3af"} />
          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={active ? "#295DA9" : "#9ca3af"} />
        </svg>
      ),
    },
    {
      label: "Mes favoris",
      href: "/compte/favoris",
      icon: (active: boolean) => (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke={active ? "#295DA9" : "#9ca3af"} fill={active ? "#295DA9" : "none"} fillOpacity={active ? "0.15" : "0"} />
        </svg>
      ),
    },
    {
      label: "Mes commandes",
      href: "/compte/commandes",
      icon: (active: boolean) => (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" stroke={active ? "#295DA9" : "#9ca3af"} />
          <line x1="3" y1="6" x2="21" y2="6" stroke={active ? "#295DA9" : "#9ca3af"} />
          <path d="M16 10a4 4 0 0 1-8 0" stroke={active ? "#295DA9" : "#9ca3af"} />
        </svg>
      ),
    },
    {
      label: "Mes avis",
      href: "/compte/avis",
      icon: (active: boolean) => (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" stroke={active ? "#295DA9" : "#9ca3af"} fill={active ? "#295DA9" : "none"} fillOpacity={active ? "0.15" : "0"} />
        </svg>
      ),
    },
    ...(isPro ? [{
      label: "Mes devis",
      href: "/mesdevis",
      icon: (active: boolean) => (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke={active ? "#295DA9" : "#9ca3af"} />
          <polyline points="14,2 14,8 20,8" stroke={active ? "#295DA9" : "#9ca3af"} />
          <line x1="16" y1="13" x2="8" y2="13" stroke={active ? "#295DA9" : "#9ca3af"} />
          <line x1="16" y1="17" x2="8" y2="17" stroke={active ? "#295DA9" : "#9ca3af"} />
        </svg>
      ),
    }] : [])
  ]

  const handleLogout = async () => {
    await logoutAction()
    window.location.replace("/")
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-6 h-6 border-2 border-[#295DA9] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const sectionLabel = pathname === "/compte" ? "Mon profil"
    : pathname === "/compte/favoris" ? "Mes favoris"
    : pathname === "/compte/commandes" ? "Mes commandes"
    : pathname === "/compte/avis" ? "Mes avis"
    : pathname === "/mesdevis" ? "Mes devis"
    : "Mon compte"

  return (
    <div className="min-h-screen bg-white">
      <div className="w-[90%] mx-auto pt-28 pb-16 flex gap-[2%] items-start">

        <aside className="hidden lg:flex w-[20%] flex-shrink-0 flex-col sticky top-24">
          <div className="pb-5 border-b border-black">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#295DA9]/10 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-[#295DA9]">
                  {user?.profile?.firstName?.[0]?.toUpperCase() ?? user?.email?.[0]?.toUpperCase() ?? "?"}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-black truncate">
                  {user?.profile ? `${user.profile.firstName} ${user.profile.lastName}` : "Mon compte"}
                </p>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
              </div>
            </div>
          </div>

          <nav className="pt-4 flex flex-col gap-0.5">
            {navItems.map((item) => {
              const active = pathname === item.href
              return (
                <Link key={item.href} href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${active ? "bg-[#295DA9]/8 text-[#295DA9] font-semibold" : "text-gray-500 hover:bg-gray-50 hover:text-black"}`}>
                  {item.icon(active)}
                  {item.label}
                  {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#295DA9]" />}
                </Link>
              )
            })}
          </nav>

          <div className="mt-4 pt-4 border-t border-gray-100">
            <button onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all w-full cursor-pointer">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" />
                <polyline points="16,17 21,12 16,7" stroke="currentColor" />
                <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" />
              </svg>
              Se déconnecter
            </button>
          </div>
        </aside>

        <main className="flex-1 min-w-0">
          <div className="pb-5 border-b border-black mb-8 lg:block hidden">
            <h1 className="text-4xl font-headline font-bold text-black tracking-tight">{sectionLabel}</h1>
          </div>

          <div className="lg:hidden pb-4 border-b border-black mb-6">
            <h1 className="text-2xl font-headline font-bold text-black tracking-tight">{sectionLabel}</h1>
          </div>

          <div className="lg:hidden flex gap-2 overflow-x-auto pb-4 mb-4" style={{ scrollbarWidth: "none" }}>
            {navItems.map((item) => {
              const active = pathname === item.href
              return (
                <Link key={item.href} href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold whitespace-nowrap flex-shrink-0 transition-all ${active ? "text-white" : "text-gray-500 bg-gray-100"}`}
                  style={active ? { backgroundColor: "#295DA9" } : {}}>
                  {item.icon(active)}
                  {item.label}
                </Link>
              )
            })}
            <button onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold whitespace-nowrap flex-shrink-0 text-red-400 bg-red-50 cursor-pointer">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" />
                <polyline points="16,17 21,12 16,7" stroke="currentColor" />
                <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" />
              </svg>
              Déconnexion
            </button>
          </div>

          {children}
        </main>
      </div>
    </div>
  )
}