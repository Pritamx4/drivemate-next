'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Car, Menu, X } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [whatsapp, setWhatsapp] = useState('7082628413');
  const [currentHash, setCurrentHash] = useState('');
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/settings').then(res => res.json()).then(data => {
      if (data.whatsapp) setWhatsapp(data.whatsapp);
    }).catch(console.error);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
      if (pathname !== '/') return;
      const aboutEl = document.getElementById('about');
      const contactEl = document.getElementById('contact');
      const scrollPos = window.scrollY + 280;
      setCurrentHash(contactEl && scrollPos >= contactEl.offsetTop ? '#contact' : aboutEl && scrollPos >= aboutEl.offsetTop ? '#about' : '');
    };
    const handleHashChange = () => setCurrentHash(window.location.hash);
    handleHashChange();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, [pathname]);

  useEffect(() => {
    setMenuOpen(false);
    if (pathname !== '/') setCurrentHash('');
  }, [pathname]);

  const links = [
    { label: 'Home', path: '/' },
    { label: 'Browse Cars', path: '/cars' },
    { label: 'About', path: '/#about' },
    { label: 'Contact', path: '/#contact' },
  ];

  const isActive = (path) => {
    if (path === '/') return pathname === '/' && !currentHash;
    if (path.startsWith('/#')) return pathname === '/' && currentHash === path.slice(1);
    if (path === '/cars') return pathname.startsWith('/cars') || pathname.startsWith('/booking');
    return pathname === path;
  };

  const handleLinkClick = (path) => {
    setMenuOpen(false);
    if (path.includes('#')) {
      const hash = path.slice(path.indexOf('#'));
      setCurrentHash(hash);
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    } else if (path === '/') {
      setCurrentHash('');
      if (pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' });
    } else setCurrentHash('');
  };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container navbar-inner">
        <Link href="/" className="navbar-logo" onClick={() => handleLinkClick('/')}>
          <span className="logo-icon"><Car size={22} /></span>
          <span>Drive<span className="logo-accent">Mate</span></span>
        </Link>
        <ul className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          {links.map(link => <li key={link.path}><Link href={link.path} className={isActive(link.path) ? 'active' : ''} onClick={() => handleLinkClick(link.path)}>{link.label}</Link></li>)}
        </ul>
        <div className="navbar-actions">
          <ThemeToggle />
          <button onClick={() => window.open(`https://wa.me/${whatsapp}`, '_blank')} className="whatsapp-navbar-btn" aria-label="WhatsApp Contact">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766 0-3.181-2.586-5.77-5.764-5.771zm3.37 8.243c-.143.401-.826.764-1.153.812-.295.044-.668.062-1.078-.068-.248-.079-.565-.184-.973-.362-1.713-.74-2.83-2.466-2.916-2.58-.085-.114-.696-.926-.696-1.767 0-.84.44-1.254.597-1.425.157-.171.342-.214.456-.214.114 0 .228.001.328.006.105.005.246-.04.385.294.143.342.484 1.183.526 1.269.043.086.071.185.014.3-.057.114-.086.185-.171.285-.086.1-.18.223-.257.3-.086.085-.175.178-.075.35.1.171.443.73.95 1.183.652.582 1.202.762 1.374.848.171.086.271.071.371-.043.1-.114.428-.5.542-.671.114-.171.228-.143.385-.086.157.057.998.471 1.169.557.171.086.285.128.328.2.043.071.043.414-.1.814zM12.04 2C6.505 2 2 6.505 2 12.04c0 1.77.466 3.43 1.279 4.867L2 22l5.25-1.258a10.02 10.02 0 0 0 4.79 1.218h.005C17.58 21.96 22.08 17.455 22.08 11.92 22.08 6.385 17.575 2 12.04 2z" /></svg>
          </button>
          <button className={`menu-toggle ${menuOpen ? 'active' : ''}`} onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close Menu' : 'Open Menu'}>{menuOpen ? <X size={28} /> : <Menu size={28} />}</button>
        </div>
      </div>
    </nav>
  );
}
