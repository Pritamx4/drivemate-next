'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Car, Plus, Minus, MapPin, Phone, Mail } from 'lucide-react';

export default function Footer() {
  const [currentYear, setCurrentYear] = useState(2026);
  const [openSection, setOpenSection] = useState(null);
  const [whatsapp, setWhatsapp] = useState('7082628413');

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
    fetch('/api/settings')
      .then(res => res.json())
      .then(data => { if (data.whatsapp) setWhatsapp(data.whatsapp); })
      .catch(console.error);
  }, []);

  const toggleSection = (section) => setOpenSection(openSection === section ? null : section);

  return (
    <footer className="footer" suppressHydrationWarning>
      <div className="container">
        <div className="footer-grid">
          <div className="footer-about">
            <Link href="/" className="footer-logo"><div className="logo-icon"><Car size={20} /></div><span>Drive<span className="logo-accent">Mate</span></span></Link>
            <p className="footer-desc">Simplifying car rentals across India. Premium vehicles for every journey, backed by 24/7 support and a commitment to excellence.</p>
            <div className="social-links">
              <button className="social-btn" onClick={() => window.open(`https://wa.me/${whatsapp}`, '_blank')} aria-label="WhatsApp">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.669-1.611-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.875 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.693.625.711.226 1.358.194 1.87.118.571-.085 1.758-.719 2.007-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12.04 2C6.505 2 2 6.505 2 12.04c0 1.77.466 3.43 1.279 4.867L2 22l5.25-1.258a10.02 10.02 0 0 0 4.79 1.218h.005C17.58 21.96 22.08 17.455 22.08 11.92 22.08 6.385 17.575 2 12.04 2zm0 18.27h-.004a8.37 8.37 0 0 1-4.267-1.167l-.306-.182-3.114.747.83-3.037-.2-.312a8.32 8.32 0 0 1-1.276-4.44c0-4.61 3.752-8.36 8.367-8.36 2.235 0 4.337.87 5.918 2.452a8.31 8.31 0 0 1 2.448 5.923c0 4.61-3.752 8.36-8.396 8.36z" /></svg>
              </button>
              <button className="social-btn" onClick={() => window.open('https://www.instagram.com/', '_blank')} aria-label="Instagram"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg></button>
              <button className="social-btn" onClick={() => window.open('https://twitter.com/', '_blank')} aria-label="Twitter"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></button>
            </div>
          </div>
          <div className={`footer-links ${openSection === 'quick' ? 'open' : ''}`}>
            <h4 onClick={() => toggleSection('quick')}>Quick Links <span className="accordion-icon-wrap"><Plus size={14} className="icon-plus" /><Minus size={14} className="icon-minus" /></span></h4>
            <div className="footer-section-content"><ul><li><Link href="/">Home</Link></li><li><Link href="/cars">Browse Collection</Link></li><li><Link href="/#about">How it Works</Link></li><li><Link href="/#contact">Customer Support</Link></li></ul></div>
          </div>
          <div className={`footer-links ${openSection === 'services' ? 'open' : ''}`}>
            <h4 onClick={() => toggleSection('services')}>Our Services <span className="accordion-icon-wrap"><Plus size={14} className="icon-plus" /><Minus size={14} className="icon-minus" /></span></h4>
            <div className="footer-section-content"><ul><li><Link href="/cars">Self Drive</Link></li><li><Link href="/cars">Luxury Selection</Link></li><li><Link href="/cars">Long Term Rental</Link></li></ul></div>
          </div>
          <div className={`footer-contact ${openSection === 'contact' ? 'open' : ''}`}>
            <h4 onClick={() => toggleSection('contact')}>Contact Us <span className="accordion-icon-wrap"><Plus size={14} className="icon-plus" /><Minus size={14} className="icon-minus" /></span></h4>
            <div className="footer-section-content"><p><MapPin size={16} /> MG Road, Sector 29, Gurgaon, Haryana 122002</p><p><Phone size={16} /> +91 98765 43210</p><p><Mail size={16} /> support@drivemate.in</p></div>
          </div>
        </div>
        <div className="footer-bottom"><p>© {currentYear} DriveMate Technologies Pvt. Ltd. All rights reserved.</p></div>
      </div>
    </footer>
  );
}
