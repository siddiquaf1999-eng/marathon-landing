import { EVENT_DATA } from '../data/eventData';
import { ArrowRight } from 'lucide-react';

export default function Hero() {
  return (
    <section
      id="hero-section"
      className="relative min-h-[86svh] md:min-h-screen flex items-end md:items-center bg-black overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img
          src="/indian-runner.jpg"
          alt="Fitness Marathon 2026"
          className="w-full h-full object-cover object-[70%_16%] md:object-center animate-hero-bg will-change-transform"
        />
        {/* Mobile: dark top for navbar + strong dark bottom for text leaving runner clear in middle */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-black/95 md:hidden" />
        {/* Desktop: editorial left-to-right scrim */}
        <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-black/95 via-black/60 to-black/0" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent md:from-black/70 md:via-transparent" />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-10 pt-28 pb-10 sm:pt-36 sm:pb-16 md:py-24">
        <div className="max-w-lg space-y-3.5 sm:space-y-4">

          {/* Headline */}
          <div className="animate-hero-fade animation-delay-100">
            <h1 className="text-[2.65rem] sm:text-7xl lg:text-8xl font-black text-white uppercase leading-none tracking-tight">
              {EVENT_DATA.name.split(' ')[0]}
            </h1>
            <h1 className="text-[2.65rem] sm:text-7xl lg:text-8xl font-black text-yellow-400 uppercase leading-none tracking-tight">
              {EVENT_DATA.name.split(' ').slice(1).join(' ')}
            </h1>
          </div>

          {/* Description */}
          <p className="text-white/75 md:text-white/60 text-sm sm:text-lg leading-relaxed animate-hero-fade animation-delay-200">
            Join hundreds of women across the city for a morning of movement,
            strength, and community. Whether you're lacing up for the first time
            or chasing a new personal best — this race is built for you.
          </p>

          {/* CTA */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-5 pt-1 animate-hero-fade animation-delay-300">
            <a
              id="hero-register-btn"
              href="#register"
              className="inline-flex items-center gap-2.5 px-7 sm:px-8 py-3 sm:py-3.5 bg-yellow-400 text-black hover:bg-black hover:text-yellow-400 border border-transparent hover:border-yellow-400 font-bold text-xs sm:text-sm uppercase tracking-widest transition-all duration-300 rounded-md cursor-pointer"
            >
              <span>Register Now</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#about"
              className="text-white/70 hover:text-yellow-400 text-sm font-medium transition-colors duration-200 cursor-pointer"
            >
              Event details →
            </a>
          </div>

        </div>
      </div>
    </section>
  );
}
