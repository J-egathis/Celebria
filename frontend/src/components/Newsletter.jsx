import React from 'react';

const Newsletter = () => {
  return (
    <div className="w-full relative overflow-hidden bg-[#A37B5C] py-20 md:py-32 rounded-3xl" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")', backgroundBlendMode: 'overlay' }}>
      <div className="absolute inset-0 bg-black/10 mix-blend-multiply"></div>
      
      <div className="relative z-10 max-w-5xl mx-auto px-4 md:px-8">
        <div className="bg-white rounded-[2rem] p-4 md:p-6 flex flex-col md:flex-row gap-8 md:gap-16 shadow-2xl items-stretch">
          
          <div className="w-full md:w-1/2 rounded-[1.5rem] overflow-hidden bg-gray-100 relative min-h-[300px]">
            {/* Using user's uploaded photo 2 */}
            <img 
              src="/invite2.png" 
              alt="Wedding Invitation" 
              className="w-full h-full object-cover object-top absolute inset-0"
            />
          </div>

          <div className="w-full md:w-1/2 flex flex-col justify-center py-8 md:py-12 px-4 md:pr-12">
            <h2 className="text-3xl md:text-4xl font-semibold text-black mb-6 leading-tight">
              An Invitation Worth Keeping.
            </h2>
            <p className="text-sm text-black leading-relaxed mb-10 max-w-sm">
              Save the date and join us in celebrating our special day. Receive all the details, venue notes, and updates straight to your inbox.
            </p>
            <button className="bg-black text-white px-8 py-3 rounded-full text-sm font-medium hover:bg-gray-800 transition-colors self-start">
              RSVP Now
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Newsletter;
