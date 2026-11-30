import React from 'react';
import InstagramBtn from './InstagramBtn';
import WhatsAppBtn from './WhatsAppBtn';

const Instagram = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const MessageCircle = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
  </svg>
);

const testimonials = [
  {
    initials: "T", bg: "bg-[#FB9B8F]", name: "Tanya", location: "AT Austria",
    text: "We are very pleased, this is a modern alternative to paper invitations, very beautiful, with important information and musical accompaniment! no need to waste time clarifying the address of all guests... We are really very happy, you do a great job! 👏",
    platform: "Instagram", handle: "@tanysha2101", Icon: Instagram, iconColor: "text-black"
  },
  {
    initials: "VF", bg: "bg-[#F57799]", name: "Valerie & Franz", location: "IT Italy",
    text: "Once again, a heartfelt thank you for your incredible work! It was such a joy to collaborate with you, and we are absolutely delighted with the digital invitation. We truly appreciate everything, thank you so, so much! ❤️",
    platform: "WhatsApp", handle: "WhatsApp", Icon: MessageCircle, iconColor: "text-black"
  },
  {
    initials: "JS", bg: "bg-[#FDC3A1]", name: "Jathusha Sris", location: "GB United Kingdom",
    text: "Everything was perfect, you dealt with the tweaks very efficiently, gave me detailed explanation and also reassured me with everything. Thank you very much for your service and thank you for making it easy. 💖",
    platform: "Instagram", handle: "@jathusris", Icon: Instagram, iconColor: "text-black"
  },
  {
    initials: "EL", bg: "bg-[#FB9B8F]", name: "Elena & Luis", location: "ES Spain",
    text: "Absolutely stunning! All our guests were amazed by the digital invite. It saved us so much money and time on printing and tracking RSVPs. The design was perfectly aligned with our wedding theme. Highly recommend! 🌿",
    platform: "Instagram", handle: "@ele_luis", Icon: Instagram, iconColor: "text-black"
  },
  {
    initials: "M", bg: "bg-[#FDC3A1]", name: "Michael", location: "US United States",
    text: "The easiest part of our wedding planning. The custom design was exactly what we envisioned, and the support team was super responsive to all our small tweaks and last-minute venue changes. 10/10!",
    platform: "WhatsApp", handle: "WhatsApp", Icon: MessageCircle, iconColor: "text-black"
  }
];

const TestimonialCard = ({ t }) => {
  const { Icon } = t;
  return (
    <div className="w-[320px] md:w-[380px] shrink-0 whitespace-normal bg-white border border-[#FDC3A1]/30 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col mx-3">
      <div className="flex items-center gap-4 mb-4">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg ${t.bg}`}>
          {t.initials}
        </div>
        <div>
          <h4 className="font-bold text-black">{t.name}</h4>
          <p className="text-[10px] text-black uppercase tracking-widest">{t.location}</p>
        </div>
      </div>
      
      <p className="text-sm text-black leading-relaxed flex-1 mb-6">"{t.text}"</p>
      
      <div className="flex items-center gap-2 text-xs text-black mt-auto pt-4 border-t border-[#FFF7CD]">
        <Icon className={`w-4 h-4 ${t.iconColor}`} />
        <span className="font-medium">{t.handle}</span>
      </div>
    </div>
  );
};

const Testimonials = () => {
  return (
    <div className="w-full py-16 md:py-24 overflow-hidden border-t border-[#FDC3A1]/30">
      
      <div className="text-center mb-12 px-4">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif text-black mb-4">
          More Love From Our Clients
        </h2>
        <p className="text-black text-sm md:text-base mb-8">
          Collected from Instagram and WhatsApp
        </p>
        
        <div className="flex justify-center items-center gap-6">
          <InstagramBtn />
          <WhatsAppBtn />
        </div>
      </div>

      <div className="relative flex w-full group">
        <div className="flex animate-marquee group-hover:[animation-play-state:paused]">
          {testimonials.map((t, i) => <TestimonialCard key={`first-${i}`} t={t} />)}
        </div>
        <div className="flex animate-marquee group-hover:[animation-play-state:paused]" aria-hidden="true">
          {testimonials.map((t, i) => <TestimonialCard key={`second-${i}`} t={t} />)}
        </div>
      </div>

    </div>
  );
};

export default Testimonials;
