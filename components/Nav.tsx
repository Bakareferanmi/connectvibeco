"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import Avatar from "@/components/Avatar";
import ProfileModal from "@/components/ProfileModal";

const NAV_LINKS = [
  { label: "Events", href: "/events" },
  { label: "Trips", href: "/trips" },
  { label: "Search", href: "/search" },
  { label: "Membership", href: "/membership" },
] as const;

export default function Nav() {
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  return (
    <>
      <nav className="flex items-center justify-between px-6 py-5 max-w-6xl mx-auto">
        <Link href={user ? "/dashboard" : "/"} className="flex items-center">
          <Image src="/CVC.png" alt="Connect Vibe Co" width={32} height={32} priority className="w-8 h-8" />
        </Link>

        <div className="hidden sm:flex items-center gap-6 text-[14px] text-white/60">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-white transition-colors">
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Menu"
            className="sm:hidden w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4 text-white/70" />
            ) : (
              <Menu className="w-4 h-4 text-white/70" />
            )}
          </button>

          {loading ? (
            <div className="w-20 h-8 rounded-full bg-white/5 animate-pulse" />
          ) : user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Account menu"
                aria-expanded={menuOpen}
                className="flex items-center gap-1.5 bg-white/5 hover:bg-white/10 transition-colors rounded-full pl-1.5 pr-2.5 py-1.5"
              >
                <Avatar user={user} size={24} />
                <ChevronDown className="w-3.5 h-3.5 text-white/40" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-xl bg-panel border border-white/10 overflow-hidden shadow-lg z-10">
                  <Link
                    href="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="block w-full text-left px-4 py-3 text-[13px] text-white/70 hover:bg-white/5 transition-colors"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="block w-full text-left px-4 py-3 text-[13px] text-white/70 hover:bg-white/5 transition-colors"
                  >
                    View profile
                  </Link>
                  <Link
                    href="/bookings"
                    onClick={() => setMenuOpen(false)}
                    className="block w-full text-left px-4 py-3 text-[13px] text-white/70 hover:bg-white/5 transition-colors"
                  >
                    Bookings
                  </Link>
                  <Link
                    href="/saved"
                    onClick={() => setMenuOpen(false)}
                    className="block w-full text-left px-4 py-3 text-[13px] text-white/70 hover:bg-white/5 transition-colors"
                  >
                    Saved
                  </Link>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      setProfileOpen(true);
                    }}
                    className="w-full text-left px-4 py-3 text-[13px] text-white/70 hover:bg-white/5 transition-colors"
                  >
                    Edit profile
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-4 py-3 text-[13px] text-white/70 hover:bg-white/5 transition-colors border-t border-white/5"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className="text-[13px] font-medium bg-white text-black px-4 py-2 rounded-full hover:bg-white/90 transition-colors"
            >
              Sign in
            </Link>
          )}
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="sm:hidden px-6 pb-5 -mt-2">
          <div className="flex flex-col gap-1 rounded-xl bg-panel border border-white/10 overflow-hidden">
            {user && (
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-3 text-[14px] text-white/70 hover:bg-white/5 transition-colors border-b border-white/5"
              >
                Dashboard
              </Link>
            )}
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-4 py-3 text-[14px] text-white/70 hover:bg-white/5 transition-colors border-b border-white/5 last:border-b-0"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}

      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
    </>
  );
}
