import React from 'react';

const About = () => {
  return (
    <div className="w-full flex flex-col lg:flex-row gap-12 lg:gap-24 items-center">
      <div className="w-full lg:w-1/2 flex flex-col justify-center">
        <h2 className="text-4xl md:text-5xl font-medium text-dark leading-tight mb-8">
          Moments That Shape <br /> A Lifetime
        </h2>
        
        <div className="space-y-6 text-black text-sm leading-relaxed max-w-md">
          <p>
            We invite you to share in the joy as we celebrate the beginning of our new life together. Guided by love, devotion, and lasting happiness, every moment is planned to make this day truly magical.
          </p>
          <p>
            Rather than just an event, we focus on timeless memories and carefully chosen details that age gracefully over time. The result is a celebration of hearts that brings warmth and harmony to everyone.
          </p>
          <p className="font-medium text-black">
            Because the best love stories don't ask for attention—they simply belong.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2">
        <div className="rounded-[2rem] overflow-hidden w-full h-[400px] md:h-[500px] bg-gray-200 shadow-2xl">
          <img 
            src="/palace.jpg" 
            alt="Grand Palace Wedding Venue" 
            className="w-full h-full object-cover object-center"
          />
        </div>
      </div>
    </div>
  );
};

export default About;
