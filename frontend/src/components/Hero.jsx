import React, { useState, useEffect } from 'react';
import { MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const heroImages = [
  { id: 1, src: '/invite2.png', alt: 'Wedding Palace', bg: 'bg-[#DCE2DF]' },
  { id: 2, src: '/royal.jpg', alt: 'Royal Wedding Hall', bg: 'bg-[#E8F0E4]' },
  { id: 3, src: '/archway.jpg', alt: 'Ethereal Archway', bg: 'bg-[#2A2A2A]' },
  { id: 4, src: '/table.jpg', alt: 'Elegant Table', bg: 'bg-gray-200' },
  { id: 5, src: '/phone.jpg', alt: 'Wedding Details', bg: 'bg-gray-300' },
];

const Hero = () => {
  const [images, setImages] = useState(heroImages);

  useEffect(() => {
    const timer = setInterval(() => {
      setImages((prev) => {
        const next = [...prev];
        const first = next.shift();
        next.push(first);
        return next;
      });
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="mt-6 w-full flex flex-col lg:flex-row relative lg:min-h-[450px]">
      
      {/* Left Column */}
      <div className="w-full lg:w-[45%] flex flex-col py-4 z-20">
        <h1 className="text-4xl md:text-5xl lg:text-[3.5rem] leading-[1.15] font-serif font-bold tracking-tight text-black mb-8">
          TIMELESS MEMORIES.<br />
          BEAUTIFUL MOMENTS.
        </h1>

        <p className="text-black text-sm max-w-[280px] leading-relaxed mb-4 lg:mb-8 font-medium font-sans">
          Crafting unforgettable moments, sweet memories, and thoughtful details. For a day that feels timeless and purely magical.
        </p>
      </div>



      {/* Right Column */}
      <div className="w-full lg:w-[55%] flex flex-col z-10 font-sans">
        <div className="relative rounded-[2rem] overflow-hidden h-[350px] lg:h-[450px] w-full bg-[#8A5A44]/20 border-l-[12px] border-[#161616] lg:border-none">
          <AnimatePresence>
            <motion.img 
              key={images[1].id}
              src={images[1].src} 
              alt="Wedding Highlight" 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="w-full h-full object-cover object-center rounded-[2rem] absolute inset-0"
            />
          </AnimatePresence>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 md:gap-3 mt-4 lg:ml-auto pr-2 md:pr-8 justify-end">
          {['The Ceremony', 'The Reception', 'The Details', 'The Vows'].map((tag) => (
            <span key={tag} className="px-4 py-1.5 rounded-full border border-black/20 text-[11px] md:text-xs text-black font-medium hover:bg-black/10 transition-colors cursor-pointer">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Hero;
