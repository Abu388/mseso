'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X, LayoutDashboard } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Platform', href: '/#platform', sectionId: 'platform' },
  { label: 'Impact', href: '/#impact', sectionId: 'impact' },
  { label: 'About Us', href: '/demo', sectionId: '' },
  { label: 'How it works', href: '/#how-it-works', sectionId: 'how-it-works' },
  { label: 'Contact', href: '/contact', sectionId: 'contact' },
];

export default function HomeNavbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    setActiveSection(sectionId);
    closeMenu();

    if (sectionId && typeof window !== 'undefined') {
      const el = document.getElementById(sectionId);
      if (el) {
        e.preventDefault();
        const top = el.offsetTop - 80;
        window.scrollTo({ top, behavior: 'auto' });
      }
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');
      if (token || user) {
        setIsAuthenticated(true);
      }
    }
  }, []);

  useEffect(() => {
    if (pathname === '/contact') {
      setActiveSection('contact');
      return;
    }

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;
      const sectionElements = NAV_LINKS
        .filter((link) => link.sectionId !== 'contact' && link.sectionId !== '')
        .map((link) => {
          const el = document.getElementById(link.sectionId);
          return el ? { id: link.sectionId, top: el.offsetTop } : null;
        })
        .filter((item): item is { id: string; top: number } => item !== null)
        .sort((a, b) => a.top - b.top);

      for (let i = sectionElements.length - 1; i >= 0; i--) {
        if (scrollPosition >= sectionElements[i].top) {
          setActiveSection(sectionElements[i].id);
          return;
        }
      }

      if (window.scrollY < 250 && pathname === '/') {
        setActiveSection('');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 bg-[#FAFCFE]/90 backdrop-blur-md border-b border-slate-200/60 text-slate-900 transition-all shadow-xs">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 h-16 sm:h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link
          className="flex items-center gap-2.5 group whitespace-nowrap"
          href="/"
          onClick={closeMenu}
        >
          <div className="relative h-9 flex items-center gap-2.5 whitespace-nowrap">
            <Image
              alt="Mseso Logo"
              src="/images/home/logo.png"
              width={36}
              height={36}
              className="h-8 w-auto object-contain transition-transform group-hover:scale-105 shrink-0 sm:h-9"
              priority
            />
            <span className="text-lg sm:text-[19.18px] font-semibold tracking-tight text-[#091123] whitespace-nowrap">Mseso</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-[34px] text-[14.92px] font-normal leading-[21.32px] tracking-normal text-[#596475]">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.sectionId;
            return (
              <Link
                key={link.href}
                className={`relative py-1.5 transition-colors ${
                  isActive ? 'text-[#091123] font-semibold' : 'hover:text-[#091123]'
                }`}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.sectionId)}
              >
                <span>{link.label}</span>
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#00E5D9] rounded-full transition-none shadow-xs" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          {isAuthenticated ? (
            <Link
              className="inline-flex items-center justify-center gap-2 h-[38.37px] bg-[#0C1C45] hover:bg-[#162a5c] text-white px-4 rounded-full text-[14.92px] font-medium transition-all shadow-sm active:scale-98 border border-[#00E5D9]/40"
              href="/dashboard-overview"
            >
              <LayoutDashboard className="size-4 text-[#00E5D9]" />
              <span>Go to Dashboard</span>
            </Link>
          ) : (
            <>
              <Link
                className="text-[14.92px] font-normal text-[#091123]/80 hover:text-[#091123] transition-colors"
                href="/login"
              >
                Sign in
              </Link>
              <Link
                className="hidden md:inline-flex items-center justify-center gap-2 h-[38.37px] bg-[#0C1C45] hover:bg-[#162a5c] text-[#FAFCFE] px-4 rounded-full text-[14.92px] font-normal transition-all shadow-sm active:scale-98"
                href="/demo"
              >
                <span>Request demo</span>
                <ArrowRight className="size-3.5 text-[#FAFCFE]"/>
              </Link>
            </>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="md:hidden inline-flex items-center justify-center size-10 -mr-1 rounded-xl text-slate-700 hover:text-slate-950 hover:bg-slate-50 active:bg-slate-100 transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="size-5"/> : <Menu className="size-5"/>}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {menuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile navigation"
          className="md:hidden bg-white border-t border-slate-100 px-4 pt-3 pb-6 space-y-1 shadow-lg"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.sectionId;
            return (
              <Link
                key={link.href}
                className={`flex items-center justify-between px-3 py-3 rounded-xl text-xs font-normal uppercase tracking-widest transition-colors ${
                  isActive ? 'text-[#0C1C45] bg-slate-100/80' : 'text-slate-600 hover:text-slate-950 hover:bg-slate-50'
                }`}
                href={link.href}
                onClick={closeMenu}
              >
                <span>{link.label}</span>
                {isActive && <span className="size-2 rounded-full bg-[#00E5D9]" />}
              </Link>
            );
          })}

          {isAuthenticated ? (
            <Link
              className="mt-2 block px-3 py-3 rounded-xl text-xs font-normal uppercase tracking-widest text-[#0C1C45] bg-[#00E5D9]/15 text-center border border-[#00E5D9]/30 transition-colors"
              href="/dashboard-overview"
              onClick={closeMenu}
            >
              Dashboard
            </Link>
          ) : (
            <Link
              className="mt-2 block px-3 py-3 rounded-xl text-xs font-normal uppercase tracking-widest text-slate-700 hover:text-slate-950 hover:bg-slate-50 text-center transition-colors"
              href="/login"
              onClick={closeMenu}
            >
              Sign in
            </Link>
          )}

          <Link
            className="mt-3 flex items-center justify-center gap-2 bg-[#0C1C45] hover:bg-[#162a5c] text-white w-full py-3 rounded-full text-xs font-normal transition-all shadow-sm active:scale-98"
            href="/demo"
            onClick={closeMenu}
          >
            <span>Request demo</span>
            <ArrowRight className="size-3.5 text-[#00E5D9]"/>
          </Link>
        </nav>
      )}
    </header>
  );
}
