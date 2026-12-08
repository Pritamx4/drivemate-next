'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Car, Menu, X } from 'lucide-react';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [whatsapp, setWhatsapp] = useState('919876543210');
  const [currentHash, setCurrentHash] = useState('');
  const pathname = usePathname();

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => {
        if (data.whatsapp) setWhatsapp(data.whatsapp);
      })
      .catch(console.error);
  }, []);

  // Update hash and scroll position listener
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);

      // On home page, detect current section dynamically while scrolling
      if (pathname === '/') {
        const aboutEl = document.getElementById('about');
        const contactEl = document.getElementById('contact');
        const scrollPos = window.scrollY + 280;

        if (contactEl && scrollPos >= contactEl.offsetTop) {
          setCurrentHash('#contact');
        } else if (aboutEl && scrollPos >= aboutEl.offsetTop) {
          setCurrentHash('#about');
        } else {
          setCurrentHash('');
        }
      }
    };

    const handleHashChange = () => {
      if (typeof window !== 'undefined') {
        setCurrentHash(window.location.hash);
      }
    };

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
    if (pathname !== '/') {
      setCurrentHash('');
    }
  }, [pathname]);

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Browse Cars', path: '/cars' },
    { label: 'About', path: '/#about' },
    { label: 'Contact', path: '/#contact' },
  ];

  const isActive = (linkPath) => {
    if (linkPath === '/') {
      return pathname === '/' && (!currentHash || currentHash === '#');
    }
    if (linkPath.startsWith('/#')) {
      const targetHash = linkPath.substring(1); // e.g. '#about'
      return pathname === '/' && currentHash === targetHash;
    }
    if (linkPath === '/cars') {
      return pathname.startsWith('/cars') || pathname.startsWith('/booking');
    }
    return pathname === linkPath;
  };

  const handleLinkClick = (path) => {
    setMenuOpen(false);
    if (path.includes('#')) {
      const hash = path.substring(path.indexOf('#'));
      setCurrentHash(hash);
      const id = hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (path === '/') {
      setCurrentHash('');
      if (pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      setCurrentHash('');
    }
  };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} suppressHydrationWarning>
      <div className="container navbar-inner">
        <Link href="/" className="navbar-logo" onClick={() => handleLinkClick('/')}>
          <div className="logo-icon">
            <Car size={22} />
          </div>
          <span>Drive<span className="logo-accent">Mate</span></span>
        </Link>

        <ul className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          {navLinks.map(link => (
            <li key={link.path}>
              <Link
                href={link.path}
                className={isActive(link.path) ? 'active' : ''}
                onClick={() => handleLinkClick(link.path)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="navbar-actions">
          <button 
            onClick={() => window.open(`https://wa.me/${whatsapp}`, '_blank')}
            className="whatsapp-navbar-btn"
            aria-label="WhatsApp Contact"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
              <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766 0-3.181-2.587-5.767-5.764-5.767zm6.355 12.114c-1.698 1.697-3.957 2.631-6.358 2.632h-.005a8.93 8.93 0 01-4.28-1.092l-.307-.182-3.181.834.849-3.099-.2-.318a8.93 8.93 0 01-1.369-4.78c.001-4.955 4.035-8.989 8.994-8.989a8.94 8.94 0 016.364 2.637 8.94 8.94 0 012.632 6.367c-.001 2.4-.935 4.658-2.639 6.36z"/>
            </svg>
          </button>
          <button 
            className={`menu-toggle ${menuOpen ? 'active' : ''}`} 
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close Menu" : "Open Menu"}
          >
            {menuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>
    </nav>
  );
}
