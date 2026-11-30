import React from 'react';

const Marquee = () => {
  return (
    <div className="w-full bg-white border-y border-black/10 py-5 overflow-hidden flex items-center relative">
      <div className="flex animate-marquee whitespace-nowrap w-max">
        {[...Array(12)].map((_, i) => (
          <span key={`marquee-${i}`} className="flex items-center ml-8 md:ml-12 text-black text-lg md:text-xl font-semibold tracking-wide">
            Designed to Be Lived With <span className="ml-8 md:ml-12 text-black/50">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
};

export default Marquee;
