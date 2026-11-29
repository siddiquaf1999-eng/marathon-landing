import { useState, useEffect } from 'react';
import { EVENT_DATA } from '../data/eventData';
import { Phone, Mail, MessageSquare, MapPin, Calendar, Clock, X } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [termsOpen, setTermsOpen] = useState(false);

  useEffect(() => {
    if (!termsOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setTermsOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [termsOpen]);

  return (
    <footer className="bg-zinc-950 text-zinc-400 border-t border-zinc-800 text-sm">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12">
          
          {/* Brand & Organizer */}
          <div className="md:col-span-5 space-y-4">
            <a href="#" id="footer-logo-link" className="inline-block bg-white rounded-md px-4 py-2.5 shadow-sm">
              <img
                src="/logo.png"
                alt={`${EVENT_DATA.name} by ${EVENT_DATA.organizer}`}
                className="h-16 sm:h-20 w-auto object-contain"
              />
            </a>
            <p className="text-zinc-400 text-sm leading-relaxed max-w-sm">
              {EVENT_DATA.tagline} Empowering women of all ages to embrace health, endurance, and everyday fitness.
            </p>
          </div>

          {/* Event Quick Facts */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Event Info
            </h4>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
                <span>{EVENT_DATA.date}</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
                <span>{EVENT_DATA.time}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0 mt-0.5" />
                <span>Venue: {EVENT_DATA.venue}</span>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
              Contact & Inquiries
            </h4>
            <div className="space-y-2 text-xs">
              <a
                id="footer-whatsapp-link"
                href={`https://wa.me/${EVENT_DATA.contact.whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-zinc-300 hover:text-yellow-400 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5 text-yellow-400" />
                <span>WhatsApp: {EVENT_DATA.contact.phone}</span>
              </a>
              <a
                id="footer-email-link"
                href={`mailto:${EVENT_DATA.contact.email}`}
                className="flex items-center gap-2 text-zinc-300 hover:text-yellow-400 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-yellow-400" />
                <span>{EVENT_DATA.contact.email}</span>
              </a>
              <a
                id="footer-phone-link"
                href={`tel:${EVENT_DATA.contact.phone.replace(/[^0-9+]/g, '')}`}
                className="flex items-center gap-2 text-zinc-300 hover:text-yellow-400 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-yellow-400" />
                <span>{EVENT_DATA.contact.phone}</span>
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>
            © {currentYear} {EVENT_DATA.organizer}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            {EVENT_DATA.navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="hover:text-zinc-300 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <button
              id="footer-terms-btn"
              type="button"
              onClick={() => setTermsOpen(true)}
              className="hover:text-zinc-300 transition-colors cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>

      {termsOpen && (
        <div
          id="footer-terms-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="terms-modal-title"
          onClick={() => setTermsOpen(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-zinc-800 border border-zinc-200 rounded-md max-w-2xl w-full max-h-[85vh] flex flex-col shadow-xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-4">
              <h3 id="terms-modal-title" className="text-base font-black uppercase tracking-wide text-zinc-950">
                Terms &amp; Conditions
              </h3>
              <button
                id="close-terms-modal-btn"
                type="button"
                onClick={() => setTermsOpen(false)}
                aria-label="Close Terms and Conditions"
                className="p-1.5 rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-3 text-xs sm:text-sm text-zinc-600 leading-relaxed">
              <ol className="space-y-2.5">
                {EVENT_DATA.terms.map((item, idx) => (
                  <li key={item.title}>
                    <strong className="text-zinc-950">
                      {idx + 1}. {item.title}:
                    </strong>{' '}
                    {item.body}
                  </li>
                ))}
              </ol>
              <p className="pt-3 border-t border-zinc-200 font-medium text-zinc-900">
                {EVENT_DATA.termsConfirmationText}
              </p>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
