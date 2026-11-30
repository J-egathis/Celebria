import React from 'react';
import { Check, Zap } from 'lucide-react';

const Pricing = () => {
  return (
    <div id="pricing" className="w-full max-w-7xl mx-auto py-16 md:py-24 scroll-mt-12">
      
      {/* Section Header */}
      <div className="text-center mb-12 md:mb-16 px-4">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold uppercase tracking-wide text-black mb-4">Let's Get Started</h2>
        <p className="text-black max-w-2xl mx-auto text-sm md:text-base">
          Choose the perfect digital invitation package for your special day. From quick templates to fully bespoke creations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-6 items-center px-4 md:px-8">
        
        {/* Card 1: Save the Date */}
        <div className="bg-white rounded-[2rem] p-8 border border-[#FDC3A1]/40 shadow-xl shadow-[#FB9B8F]/10 flex flex-col h-full lg:h-[95%]">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-black bg-[#F57799]/10 px-3 py-1.5 rounded-full w-max mb-6 uppercase tracking-wider">
            <Zap className="w-3 h-3 fill-current" /> NEW - INTRO PRICE
          </div>
          
          <h3 className="font-serif text-3xl text-black mb-3">Save the Date</h3>
          <p className="text-black text-sm mb-6 min-h-[40px]">
            Announce your date with a stunning interactive experience.
          </p>
          
          <div className="flex items-baseline gap-3 mb-2">
            <span className="font-serif text-5xl text-black">€35</span>
            <span className="font-serif text-3xl text-black line-through">€50</span>
          </div>
          <p className="text-xs text-black mb-6 font-medium">Limited time - introductory price</p>
          
          <div className="flex gap-2 mb-8 text-xs font-medium">
            <span className="px-3 py-1.5 border border-gray-200 text-black rounded-md">Ready in 2-4 days</span>
            <span className="px-3 py-1.5 bg-[#F57799]/10 text-black rounded-md flex items-center gap-1"><Zap className="w-3 h-3 fill-current" /> Express: 24h</span>
          </div>

          <hr className="border-gray-100 mb-6" />

          <p className="text-[10px] font-bold text-black uppercase tracking-widest mb-4">Always Included</p>
          <ul className="space-y-3 mb-8 flex-1">
            {['Fully interactive personalised page', 'Your names, date & venue', 'Share with unlimited guests', 'Available in any language'].map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-black">
                <Check className="w-5 h-5 text-black shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <button className="w-full bg-[#F57799] hover:bg-[#e05f84] text-white py-4 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 mb-8 shadow-lg shadow-[#F57799]/30">
            &rarr; Choose Your Save the Date
          </button>

          <div className="mt-auto">
            <p className="text-[10px] font-bold text-black uppercase tracking-widest mb-3">3 Designs To Choose From</p>
            <div className="flex gap-2">
              <div className="w-12 h-16 bg-[#FFF7CD] rounded border border-[#FDC3A1]/40 overflow-hidden"><img src="/palace.jpg" className="w-full h-full object-cover opacity-60" /></div>
              <div className="w-12 h-16 bg-[#FFF7CD] rounded border border-[#FDC3A1]/40 overflow-hidden"><img src="/royal.jpg" className="w-full h-full object-cover opacity-60" /></div>
              <div className="w-12 h-16 bg-[#FFF7CD] rounded border border-[#FDC3A1]/40 text-black flex items-center justify-center text-[8px] text-center p-1">+ More coming soon</div>
            </div>
          </div>
        </div>

        {/* Card 2: Template Invitation (MOST POPULAR) */}
        <div className="bg-white rounded-[2rem] p-8 border-2 border-[#FB9B8F] shadow-2xl shadow-[#FB9B8F]/20 flex flex-col h-full relative z-10 lg:-mx-2 scale-100 lg:scale-105">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-white bg-[#FB9B8F] px-3 py-1.5 rounded-full w-max mb-6 uppercase tracking-wider">
            ★ MOST POPULAR
          </div>
          
          <h3 className="font-serif text-3xl text-black mb-3">Template Invitation</h3>
          <p className="text-black text-sm mb-6 min-h-[40px]">
            Choose from 9 beautiful designs. We adjust colors, texts, and photos to yours.
          </p>
          
          <div className="flex items-baseline gap-3 mb-2">
            <span className="font-serif text-5xl text-black">€75</span>
            <span className="font-serif text-3xl text-black line-through">€120</span>
          </div>
          <p className="text-xs text-black mb-6 font-medium">Limited time offer</p>
          
          <div className="flex gap-2 mb-8 text-xs font-medium">
            <span className="px-3 py-1.5 border border-gray-200 text-black rounded-md">Ready in 4-7 days</span>
            <span className="px-3 py-1.5 bg-[#FB9B8F]/10 text-black rounded-md flex items-center gap-1"><Zap className="w-3 h-3 fill-current" /> Express: 24-48h</span>
          </div>

          <hr className="border-gray-100 mb-6" />

          <p className="text-[10px] font-bold text-black uppercase tracking-widest mb-4">Always Included</p>
          <ul className="space-y-3 mb-8 flex-1">
            {['Personal designer by your side', '5 sections of your choice', 'Smart RSVP tracking', 'Opening animation', '3 photos of your choice', 'Unlimited revisions and unlimited guests'].map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-black">
                <Check className="w-5 h-5 text-black shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <button className="w-full bg-[#FB9B8F] hover:bg-[#e8827a] text-white py-4 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 mb-8 shadow-lg shadow-[#FB9B8F]/30">
            &rarr; Choose Template Invitation
          </button>

          <div className="mt-auto">
            <p className="text-[10px] font-bold text-black uppercase tracking-widest mb-3">9 Templates To Choose From</p>
            <div className="flex gap-2 overflow-hidden">
               {[1,2,3,4,5,6].map((i) => (
                 <div key={i} className="w-10 h-14 bg-[#FFF7CD] rounded border border-[#FDC3A1]/40 overflow-hidden shrink-0">
                   <img src={`/invite${i%2+1}.png`} className="w-full h-full object-cover opacity-80" />
                 </div>
               ))}
            </div>
          </div>
        </div>

        {/* Card 3: Custom Invitation */}
        <div className="bg-white rounded-[2rem] p-8 border border-[#FDC3A1]/40 shadow-xl shadow-[#FDC3A1]/10 flex flex-col h-full lg:h-[95%] relative overflow-hidden">
          
          {/* Unique Ribbon */}
          <div className="absolute top-6 -right-10 bg-[#FDC3A1] text-white text-[9px] font-bold uppercase tracking-widest py-1 px-12 rotate-45 shadow-md">
            UNIQUE
          </div>

          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-black border border-[#FDC3A1]/30 bg-[#FDC3A1]/10 px-3 py-1.5 rounded-full w-max mb-6 uppercase tracking-wider">
            + 100% BESPOKE
          </div>
          
          <h3 className="font-serif text-3xl text-black mb-3">Custom Invitation</h3>
          <p className="text-black text-sm mb-6 min-h-[40px]">
            A completely unique invitation built from scratch: no templates, pure imagination.
          </p>
          
          <div className="flex items-baseline gap-3 mb-2">
            <span className="font-serif text-5xl text-black">€155</span>
            <span className="font-serif text-3xl text-black line-through">€300</span>
          </div>
          <p className="text-xs text-black mb-6 font-medium">Base price - extra features available</p>
          
          <div className="flex gap-2 mb-8 text-xs font-medium">
            <span className="px-3 py-1.5 border border-[#FDC3A1]/40 text-[#e0a870] rounded-md">Ready in 1-2 weeks</span>
            <span className="px-3 py-1.5 border border-[#FDC3A1]/40 text-[#e0a870] rounded-md flex items-center gap-1"><Zap className="w-3 h-3 fill-current" /> Express: 2-4 days</span>
          </div>

          <hr className="border-gray-100 mb-6" />

          <p className="text-[10px] font-bold text-black uppercase tracking-widest mb-4">Everything in Template, Plus</p>
          <ul className="space-y-3 mb-8 flex-1">
            {['100% original design from scratch', 'Unique concept matching your theme', 'Custom animations and interactions', 'Priority designer support'].map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-black">
                <Check className="w-5 h-5 text-black shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <button className="w-full bg-[#FDC3A1] hover:bg-[#e8aa87] text-white py-4 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 shadow-lg shadow-[#FDC3A1]/30 mt-auto">
            &rarr; Choose Custom Invitation
          </button>
        </div>

      </div>
    </div>
  );
};

export default Pricing;
