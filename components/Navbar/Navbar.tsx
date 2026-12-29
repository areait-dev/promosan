'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ChevronDown, Search, Lock, X } from 'lucide-react';
import { T, useT } from "@/components/Testi";

export interface NavbarProps {
  logoUrl?: string;
  areaRiservataUrl?: string;
}

export default function Navbar({
  logoUrl = '/assets/img/PromoSan_white.png',
  areaRiservataUrl = 'https://clienti.promotergroup.eu/login',
}: NavbarProps = {}) {
  const t = useT();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isServiziOpen, setIsServiziOpen] = useState(false);
  const [isSearchOverlayOpen, setIsSearchOverlayOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  // Sottomenu "Servizi" desktop: il mouse resta gestito dal CSS (:hover), qui c'è
  // lo stato per tastiera (servicesOpen), per aria-expanded (servicesHover) e per Esc.
  const [servicesOpen, setServicesOpen] = useState(false);
  const [servicesHover, setServicesHover] = useState(false);
  const [servicesDismissed, setServicesDismissed] = useState(false);
  const servicesBtnRef = useRef<HTMLButtonElement>(null);
  const servicesExpanded = !servicesDismissed && (servicesOpen || servicesHover);

  useEffect(() => {
    if (!servicesExpanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const li = servicesBtnRef.current?.parentElement;
      if (li?.contains(document.activeElement)) servicesBtnRef.current?.focus();
      setServicesOpen(false);
      setServicesDismissed(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [servicesExpanded]);

  const router = useRouter();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.classList.add('menu-open');
    } else {
      document.body.classList.remove('menu-open');
    }
    return () => {
      document.body.classList.remove('menu-open');
    };
  }, [isMobileMenuOpen]);

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setIsServiziOpen(false);
    setServicesOpen(false);
  };

  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchBtnRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const closeSearchOverlay = () => {
    setIsSearchOverlayOpen(false);
    searchBtnRef.current?.focus();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/ricerca?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
      closeMobileMenu();
      setIsSearchOverlayOpen(false);
    }
  };

  // A menu o ricerca aperti: Esc chiude e riporta il focus sul pulsante,
  // Tab e Maiusc+Tab restano dentro (nel menu è compreso il pulsante che lo chiude).
  useEffect(() => {
    if (!isMobileMenuOpen && !isSearchOverlayOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isSearchOverlayOpen) {
          setIsSearchOverlayOpen(false);
          searchBtnRef.current?.focus();
        } else {
          setIsMobileMenuOpen(false);
          setIsServiziOpen(false);
          menuBtnRef.current?.focus();
        }
        return;
      }
      if (e.key !== 'Tab') return;
      const roots = isSearchOverlayOpen ? [overlayRef.current] : [menuBtnRef.current, menuRef.current];
      const selector = 'a[href], button:not([disabled]), input:not([disabled])';
      const items = roots
        .flatMap((root) =>
          root ? [...(root.matches(selector) ? [root] : []), ...root.querySelectorAll<HTMLElement>(selector)] : []
        )
        .filter((el) => !el.closest('[inert]') && el.getClientRects().length > 0);
      if (!items.length) return;
      e.preventDefault();
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = i === -1 ? (e.shiftKey ? items.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + items.length) % items.length;
      items[next].focus();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen, isSearchOverlayOpen]);

  return (
    <header className="site-header bg-primary sticky top-0 z-50 w-full shadow-xl">
      <div className="container">
        <div className="navbar-inner flex justify-between items-center h-[100px] lg:h-20">
          {/* Logo a sinistra */}
          <div className="flex-shrink-0">
            <Link href="/" className="block" onClick={closeMobileMenu}>
              <Image
                src={logoUrl}
                alt="PromoSan Logo"
                width={205}
                height={38}
                sizes="205px"
                className="brightness-0 invert h-8 w-[173px] lg:h-[38px] lg:w-[205px]"
                priority
              />
            </Link>
          </div>

          {/* Menu Desktop (centrato nello spazio tra logo e azioni) */}
          <nav className="navbar-menu hidden lg:flex flex-1 justify-center">
            <ul className="flex gap-1 items-center px-2 py-2 rounded-full">
              <li>
                <Link href="/" className="nav-pill" onClick={closeMobileMenu}>
                  <T k="navbar.home">Home</T>
                </Link>
              </li>

              {/* Servizi Dropdown */}
              <li
                className={`relative group ${servicesOpen ? 'is-open' : ''} ${servicesDismissed ? 'is-dismissed' : ''}`}
                onMouseEnter={() => setServicesHover(true)}
                onMouseLeave={() => {
                  setServicesHover(false);
                  setServicesDismissed(false);
                }}
                onBlur={(e) => {
                  if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
                  setServicesOpen(false);
                  setServicesDismissed(false);
                }}
              >
                <button
                  ref={servicesBtnRef}
                  type="button"
                  className="nav-pill flex items-center gap-1"
                  aria-expanded={servicesExpanded}
                  aria-controls="menu-servizi"
                  onClick={(e) => {
                    // Il clic del mouse (puntatore sul pulsante) non cambia nulla: apre già l'hover.
                    // Negli altri casi il clic apre e chiude: Invio e Spazio (detail 0) e screen
                    // reader, che possono inviare un clic con detail 1 senza puntatore sopra.
                    if (e.detail !== 0 && servicesHover) return;
                    // con il focus sul pulsante, uscendo dal menu si richiude
                    e.currentTarget.focus();
                    setServicesOpen(!servicesExpanded);
                    setServicesDismissed(servicesExpanded);
                  }}
                >
                  <span><T k="navbar.servizi">Servizi</T></span>
                  <ChevronDown className="h-3 w-3 transition-transform duration-300 group-hover:rotate-180" />
                </button>
                <div id="menu-servizi" className="dropdown-menu">
                  <Link
                    href="/medicina-del-lavoro"
                    className="dropdown-item"
                    onClick={closeMobileMenu}
                  >
                    <T k="navbar.medicina-del-lavoro">Medicina del lavoro</T>
                  </Link>
                  <Link
                    href="/unita-mobili"
                    className="dropdown-item"
                    onClick={closeMobileMenu}
                  >
                    <T k="navbar.unita-mobili">Unità mobili</T>
                  </Link>
                  <Link
                    href="/welfare-aziendale"
                    className="dropdown-item"
                    onClick={closeMobileMenu}
                  >
                    <T k="navbar.welfare-aziendale">Welfare aziendale</T>
                  </Link>
                  <Link
                    href="/altri-servizi"
                    className="dropdown-item"
                    onClick={closeMobileMenu}
                  >
                    <T k="navbar.altri-servizi">Altri Servizi</T>
                  </Link>
                </div>
              </li>

              <li>
                <Link href="/promo-health-center" className="nav-pill" onClick={closeMobileMenu}>
                  <T k="navbar.sedi">Sedi</T>
                </Link>
              </li>
              <li>
                <Link href="/news" className="nav-pill" onClick={closeMobileMenu}>
                  <T k="navbar.news">News</T>
                </Link>
              </li>
              <li>
                <Link href="/contatti" className="nav-pill" onClick={closeMobileMenu}>
                  <T k="navbar.contatti">Contatti</T>
                </Link>
              </li>
            </ul>
          </nav>

          {/* Desktop Actions: la search testuale sta comoda solo da 1536px in su;
              tra 1024 e 1535px (notebook) mostriamo solo l'icona con overlay,
              per evitare l'overlap tra menu/search/CTA in quella fascia. */}
          <div className="navbar-actions hidden lg:flex gap-3 2xl:gap-6 items-center">
            <form onSubmit={handleSearch} className="search-form hidden 2xl:flex">
              <label htmlFor="search-desktop" className="sr-only">
                {t("navbar.cerca-nel-sito", "Cerca nel sito...")}
              </label>
              <input
                id="search-desktop"
                type="text"
                placeholder="Cerca..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              <button type="submit" className="sr-only"><T k="navbar.cerca">Cerca</T></button>
            </form>
            <button
              ref={searchBtnRef}
              type="button"
              onClick={() => setIsSearchOverlayOpen(true)}
              aria-expanded={isSearchOverlayOpen}
              aria-haspopup="dialog"
              className="search-icon-btn flex 2xl:hidden"
              aria-label="Cerca"
            >
              <Search className="h-4 w-4" />
            </button>
            <a
              href={areaRiservataUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-pill"
            >
              <T k="navbar.area-riservata">Area Riservata</T>
            </a>
          </div>

          {/* Hamburger Mobile */}
          <button
            ref={menuBtnRef}
            type="button"
            id="menuToggle"
            aria-expanded={isMobileMenuOpen}
            aria-controls={isMobileMenuOpen ? 'menu-mobile' : undefined}
            className={`hamburger-btn ${isMobileMenuOpen ? 'active' : ''}`}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Menu"
          >
            <span className="hamburger-line"></span>
            <span className="hamburger-line"></span>
            <span className="hamburger-line"></span>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div ref={menuRef} id="menu-mobile" className="fixed inset-x-4 top-28 z-50 max-h-[70vh] overflow-y-auto rounded-2xl bg-white shadow-2xl lg:hidden">
          <div className="p-2 flex flex-col">
            <Link 
              href="/" 
              className="mobile-nav-link"
              onClick={closeMobileMenu}
            >
              <T k="navbar.home">Home</T>
            </Link>

            <div className="mobile-divider"></div>

            {/* Servizi mobile */}
            <div>
              <button
                type="button"
                aria-expanded={isServiziOpen}
                className="mobile-dropdown-btn"
                onClick={() => setIsServiziOpen(!isServiziOpen)}
              >
                <span><T k="navbar.servizi">Servizi</T></span>
                <ChevronDown className={`mobile-dropdown-icon h-4 w-4 ${
                  isServiziOpen ? 'rotate-180 text-primary' : ''
                }`} />
              </button>
              
              {/* inert: a sottomenu chiuso i link non sono né raggiungibili né letti */}
              <div
                inert={!isServiziOpen}
                className={`mobile-submenu ${isServiziOpen ? 'open' : ''}`}
              >
                <div className="pb-2 pl-4 pr-4 flex flex-col space-y-1">
                  <Link 
                    href="/medicina-del-lavoro" 
                    className="mobile-submenu-link"
                    onClick={closeMobileMenu}
                  >
                    <T k="navbar.medicina-del-lavoro">Medicina del lavoro</T>
                  </Link>
                  <Link 
                    href="/unita-mobili" 
                    className="mobile-submenu-link"
                    onClick={closeMobileMenu}
                  >
                    <T k="navbar.unita-mobili">Unità mobili</T>
                  </Link>
                  <Link 
                    href="/welfare-aziendale" 
                    className="mobile-submenu-link"
                    onClick={closeMobileMenu}
                  >
                    <T k="navbar.welfare-aziendale">Welfare aziendale</T>
                  </Link>
                  <Link 
                    href="/altri-servizi" 
                    className="mobile-submenu-link"
                    onClick={closeMobileMenu}
                  >
                    <T k="navbar.altri-servizi">Altri Servizi</T>
                  </Link>
                </div>
              </div>
            </div>

            <div className="mobile-divider"></div>

            <Link
              href="/promo-health-center"
              className="mobile-nav-link"
              onClick={closeMobileMenu}
            >
              <T k="navbar.sedi">Sedi</T>
            </Link>

            <Link
              href="/news"
              className="mobile-nav-link"
              onClick={closeMobileMenu}
            >
              <T k="navbar.news">News</T>
            </Link>

            <Link 
              href="/contatti" 
              className="mobile-nav-link"
              onClick={closeMobileMenu}
            >
              <T k="navbar.contatti">Contatti</T>
            </Link>

            <div className="mobile-divider"></div>

            {/* Ricerca Mobile */}
            <div className="px-4 py-3">
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <label htmlFor="search-mobile" className="sr-only">
                  {t("navbar.cerca-nel-sito", "Cerca nel sito...")}
                </label>
                <input
                  id="search-mobile"
                  type="text"
                  placeholder={t("navbar.cerca-nel-sito", "Cerca nel sito...")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4"
                />
              </form>
            </div>

            {/* Area Riservata mobile */}
            <div className="px-4 py-2">
              <a
                href={areaRiservataUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[#2b6cb0] px-4 py-3 font-medium text-white"
                onClick={closeMobileMenu}
              >
                <Lock className="h-4 w-4" />
                <span><T k="navbar.area-riservata">Area Riservata</T></span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Overlay ricerca: usato tra 1024 e 1535px (icona), vedi navbar-actions */}
      {isSearchOverlayOpen && (
        <div
          ref={overlayRef}
          className="search-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Cerca nel sito"
          onClick={closeSearchOverlay}
        >
          <form
            onSubmit={handleSearch}
            className="search-overlay-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <Search className="h-4 w-4 text-gray-400" />
            <label htmlFor="search-overlay" className="sr-only">
              {t("navbar.cerca-nel-sito", "Cerca nel sito...")}
            </label>
            <input
              id="search-overlay"
              type="text"
              autoFocus
              placeholder={t("navbar.cerca-nel-sito", "Cerca nel sito...")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-overlay-input"
            />
            <button
              type="button"
              onClick={closeSearchOverlay}
              className="search-overlay-close"
              aria-label="Chiudi ricerca"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </header>
  );
}