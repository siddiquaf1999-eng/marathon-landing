import { EVENT_DATA } from '../data/eventData';
// import { Shirt, Medal, Timer, Droplets, Utensils, Award } from 'lucide-react';
import Reveal from './Reveal';

// const iconMap = {
//   Shirt,
//   Medal,
//   Timer,
//   Droplets,
//   Utensils,
//   Award,
// };

export default function AboutDetails() {
  return (
    <div className="bg-[#FAFAFA] text-[#212121] overflow-hidden">
      
      {/* 1. About Event Section */}
      <section id="about" className="py-20 border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <Reveal>
                <div>
                  <span className="text-xs font-bold text-yellow-600 uppercase tracking-widest block mb-2">
                    About The Event
                  </span>
                  <h2 className="text-3xl sm:text-5xl font-black text-black uppercase tracking-tight">
                    Promoting Health, Strength & Active Living
                  </h2>
                  <p className="mt-4 text-base sm:text-lg text-zinc-600 leading-relaxed">
                    Organised by <span className="font-bold text-black">{EVENT_DATA.organizer}</span>, the{' '}
                    <span className="font-bold text-black">{EVENT_DATA.name}</span> is a signature community 
                    event designed to inspire women and families towards daily fitness, physical resilience, and healthy lifestyles. 
                    Join fellow runners in a supportive, high-energy environment celebrating wellness and strength.
                  </p>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <Reveal delay={100}>
                <img
                  src="/logo.png"
                  alt={`${EVENT_DATA.name} by ${EVENT_DATA.organizer}`}
                  className="w-64 sm:w-80 lg:w-full max-w-sm h-auto object-contain"
                />
              </Reveal>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          {/* <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {EVENT_DATA.stats.map((stat, idx) => (
              <Reveal key={idx} delay={idx * 80}>
                <div className="bg-white p-6 border border-zinc-200 material-shadow-1 text-left rounded-md transition-colors duration-200 hover:border-zinc-400">
                  <span className="block text-3xl sm:text-4xl font-black text-black tracking-tight">
                    {stat.value}
                  </span>
                  <span className="block text-xs sm:text-sm font-medium text-zinc-500 uppercase tracking-wider mt-1">
                    {stat.label}
                  </span>
                </div>
              </Reveal>
            ))}
          </div> */}

        </div>
      </section>

      {/* 2. Participant Perks (With Lucide Icons) */}
      {/* <section id="perks" className="py-20 border-b border-zinc-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <Reveal>
            <div className="max-w-3xl mb-12">
              <span className="text-xs font-bold text-yellow-600 uppercase tracking-widest block mb-2">
                Participant Perks
              </span>
              <h2 className="text-3xl sm:text-5xl font-black text-black uppercase tracking-tight">
                What Every Runner Gets
              </h2>
              <p className="mt-3 text-zinc-600 text-sm sm:text-base">
                Every participant will receive an official kit and complete on-ground support from the {EVENT_DATA.organizer} team.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {EVENT_DATA.perks.map((perk, idx) => {
              const IconComponent = iconMap[perk.icon] || Medal;
              return (
                <Reveal key={idx} delay={(idx % 3) * 100}>
                  <div className="bg-[#FAFAFA] p-6 border border-zinc-200 material-shadow-1 flex items-start gap-4 rounded-md transition-colors duration-200 hover:border-zinc-400 hover:bg-white h-full">
                    <div className="w-12 h-12 bg-yellow-400 text-black flex items-center justify-center flex-shrink-0 shadow-sm rounded-md">
                      <IconComponent className="w-6 h-6 stroke-[2]" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-black uppercase">
                        {perk.title}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-zinc-600 leading-relaxed">
                        {perk.desc}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

        </div>
      </section> */}

      {/* 3. Event Schedule & Venue Note */}
      <section id="schedule" className="py-20 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            
            <div className="lg:col-span-5 space-y-4">
              <Reveal>
                <span className="text-xs font-bold text-yellow-600 uppercase tracking-widest block">
                  Race Day Details
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-black uppercase tracking-tight">
                  Date & Timeline
                </h2>
                <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                  Mark your calendar for <strong className="text-black">{EVENT_DATA.date}</strong>! 
                  The official venue is currently being confirmed with city authorities and will be announced 
                  to all registered participants.
                </p>

                <div className="bg-white p-5 border border-zinc-200 space-y-2 mt-6 material-shadow-1 rounded-md transition-colors duration-200 hover:border-zinc-400">
                  <span className="text-xs font-bold uppercase tracking-wider text-black block">
                    Venue Notice
                  </span>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    Venue will be finalized and announced shortly. Registered participants will receive direct 
                    SMS & Email notifications with the Google Map location.
                  </p>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-7">
              <Reveal delay={120}>
                <div className="bg-white border border-zinc-200 material-shadow-1 rounded-md overflow-hidden">
                  <div className="divide-y divide-zinc-200">
                    {EVENT_DATA.schedule.map((slot, idx) => (
                      <div
                        key={idx}
                        className="p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-zinc-50 transition-colors duration-200"
                      >
                        <div className="flex items-start gap-4 min-w-0">
                          <span className="w-2.5 h-2.5 bg-yellow-400 flex-shrink-0 mt-1.5"></span>
                          <div>
                            <span className="block text-sm sm:text-base font-bold text-black">
                              {slot.event}
                            </span>
                            {slot.desc && (
                              <span className="block text-xs sm:text-sm text-zinc-500 mt-0.5 leading-relaxed">
                                {slot.desc}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-xs sm:text-sm font-black text-zinc-600 bg-[#F5F5F5] px-3 py-1 rounded-md flex-shrink-0 whitespace-nowrap">
                          {slot.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>

          </div>

        </div>
      </section>

    </div>
  );
}
