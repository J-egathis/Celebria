import React from 'react';

const Footer = ({ setCurrentPage, currentPage }) => {
  return (
    <div className="w-full mt-auto p-4 md:p-8">
      <footer className="w-full bg-white border border-black/10 text-black rounded-[2rem] md:rounded-[3rem] relative overflow-hidden flex flex-col p-8 md:p-12 min-h-[500px] shadow-sm">
        
        {/* 4 Corner Dots */}
        <div className="absolute top-4 left-4 w-2 h-2 rounded-full border border-black/20 bg-white"></div>
        <div className="absolute top-4 right-4 w-2 h-2 rounded-full border border-black/20 bg-white"></div>
        <div className="absolute bottom-4 left-4 w-2 h-2 rounded-full border border-black/20 bg-white z-20"></div>
        <div className="absolute bottom-4 right-4 w-2 h-2 rounded-full border border-black/20 bg-white z-20"></div>

        <div className="flex flex-col md:flex-row justify-between w-full relative z-10 pt-4 md:pt-8">
          {/* Left Side: Contacts */}
          <div className="flex flex-col mb-16 md:mb-0">
            <h2 className="text-3xl md:text-5xl font-medium mb-4 tracking-tight">Contacts</h2>
            <a href="mailto:hello@celebria.com" className="text-[#F57799] font-medium underline flex items-center gap-1 hover:text-[#FB9B8F] transition-colors decoration-2 underline-offset-4">
              hello@celebria.com <span className="text-sm">↗</span>
            </a>
          </div>

          {/* Right Side: Copyright & Socials */}
          <div className="flex flex-col items-start md:items-end gap-6 md:gap-4 text-sm font-medium text-black/60 pt-2">
            <div className="mb-2">© 2026 Celebria Studio</div>
            <div className="flex flex-wrap gap-4 md:gap-6">
              <span className="hover:text-black cursor-pointer transition-colors flex items-center gap-0.5">Instagram <span className="text-[10px]">↗</span></span>
              <span className="hover:text-black cursor-pointer transition-colors flex items-center gap-0.5">Pinterest <span className="text-[10px]">↗</span></span>
              <span className="hover:text-black cursor-pointer transition-colors flex items-center gap-0.5">Facebook <span className="text-[10px]">↗</span></span>
            </div>
          </div>
        </div>

        {/* Massive Text at the Bottom */}
        <div className="absolute bottom-[-5%] md:bottom-[-15%] left-0 right-0 flex justify-center items-center pointer-events-none select-none overflow-hidden">
          <h1 className="text-[28vw] md:text-[24vw] leading-none font-bold tracking-tighter text-black/30 w-full text-center" style={{ letterSpacing: '-0.05em' }}>
            celebria
          </h1>
        </div>

      </footer>
    </div>
  );
};

export default Footer;
