import React from 'react';

const Gallery = () => {
  return (
    <div className="w-full">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-[#F9F9F9] rounded-2xl flex items-center justify-center p-8 aspect-square text-center border border-gray-100">
          <p className="text-sm font-medium text-black leading-relaxed">
            Love Shapes Life.<br/>Crafted for eternity.
          </p>
        </div>
        
        <div className="rounded-2xl overflow-hidden aspect-square bg-[#d9c7b8]">
          <img src="/royal.jpg" alt="Royal Setup" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
        </div>
        
        <div className="rounded-2xl overflow-hidden aspect-square bg-[#222]">
          <img src="/invite1.png" alt="Archway Invitation" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
        </div>
        
        <div className="rounded-2xl overflow-hidden aspect-square bg-[#e2e2e2]">
          <img src="/table.jpg" alt="Luxury Table" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
        </div>

        <div className="rounded-2xl overflow-hidden aspect-square bg-[#333]">
          <img src="/archway.jpg" alt="Floral Arch" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
        </div>

        <div className="rounded-2xl overflow-hidden aspect-square bg-[#f0f0f0]">
          <img src="/invite2.png" alt="Palace Invitation" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
        </div>
        
        <div className="bg-[#F9F9F9] rounded-2xl flex items-center justify-center p-8 aspect-square text-center border border-gray-100">
          <p className="text-sm font-medium text-black leading-relaxed">
            Designed for Love.<br/>Timeless moments.
          </p>
        </div>

        <div className="rounded-2xl overflow-hidden aspect-square bg-[#c4c4c4]">
          <img src="/palace.jpg" alt="Grand Venue" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
        </div>
      </div>
    </div>
  );
};

export default Gallery;
