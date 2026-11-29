import { useState, useEffect } from 'react';
import { EVENT_DATA } from '../data/eventData';
import { Menu, X, ArrowRight } from 'lucide-react';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      id="main-header"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white/95 backdrop-blur-md shadow-md border-b border-zinc-200' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Logo switches cleanly between light-on-transparent and dark-on-white */}
          <a href="#" id="nav-logo" className="flex items-center focus:outline-none shrink-0">
            <img
              src={isScrolled ? '/logo.png' : '/logo-white.png'}
              alt={`${EVENT_DATA.name} by ${EVENT_DATA.organizer}`}
              className={`w-auto object-contain transition-all duration-300 ${
                'h-16 sm:h-24'
              }`}
            />
          </a>

          {/* Desktop Links */}
          <nav className="hidden md:flex items-center space-x-8">
            {EVENT_DATA.navLinks.map((link, idx) => (
              <a
                key={idx}
                id={`nav-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                href={link.href}
                className={`text-sm font-bold uppercase tracking-wider transition-colors ${
                  isScrolled
                    ? 'text-zinc-700 hover:text-black'
                    : 'text-zinc-200 hover:text-yellow-400'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* CTA Button */}
          <div className="hidden md:flex items-center">
            <a
              id="nav-register-btn"
              href="#register"
              className={`inline-flex items-center gap-2 px-6 py-2.5 bg-yellow-400 text-black font-black text-xs uppercase tracking-wider transition-all duration-300 rounded-md cursor-pointer border border-transparent ${
                isScrolled
                  ? 'hover:bg-black hover:text-yellow-400 hover:border-black'
                  : 'hover:bg-black hover:text-yellow-400 hover:border-yellow-400'
              }`}
            >
              <span>Register Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              id="mobile-menu-btn"
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 focus:outline-none rounded-md transition-colors duration-200 cursor-pointer ${
                isScrolled
                  ? 'text-zinc-900 hover:bg-zinc-100'
                  : 'text-white hover:bg-white/10'
              }`}
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu-dropdown"
          className="md:hidden bg-white border-t border-b border-zinc-200 px-4 pt-3 pb-5 space-y-3 mt-2 shadow-md"
        >
          <div className="flex flex-col space-y-2">
            {EVENT_DATA.navLinks.map((link, idx) => (
              <a
                key={idx}
                id={`mobile-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-bold uppercase tracking-wider text-zinc-700 hover:text-black py-1.5"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="pt-2 border-t border-zinc-100">
            <a
              id="mobile-register-btn"
              href="#register"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 py-3 bg-yellow-400 text-black hover:bg-black hover:text-yellow-400 border border-transparent hover:border-black font-black text-xs uppercase tracking-wider rounded-md transition-all duration-300 cursor-pointer"
            >
              <span>Register Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
