import React, { useState } from 'react';
import { Plus } from 'lucide-react';

const faqs = [
  {
    question: "1. What can be changed in the template for free?",
    answer: "We can adjust colors, fonts, and replace placeholder text and images with your own to perfectly match your wedding theme."
  },
  {
    question: "2. How can I see the RSVP responses from my guests?",
    answer: "All RSVP responses are automatically collected in a private, easy-to-read digital spreadsheet that you can access instantly anytime."
  },
  {
    question: "3. Is this cheaper than paper invitations?",
    answer: "Yes! Digital invitations save you hundreds of dollars on printing and postage, while being much more environmentally friendly and easier to track."
  },
  {
    question: "4. What if we need changes after we see the first version?",
    answer: "Our template packages include one free round of revisions. If you choose our custom bespoke package, you get unlimited revisions until you are completely satisfied."
  },
  {
    question: "5. We're not sure what design we want - can you help?",
    answer: "Absolutely. Our design team is available to consult with you and recommend a style that perfectly fits your vision, venue, and love story."
  }
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggle = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div id="faq" className="w-full max-w-3xl mx-auto py-16 md:py-24 px-4 scroll-mt-12">
      <div className="text-center mb-12">
        <p className="text-[10px] uppercase tracking-widest text-black font-bold mb-3">Everything Explained</p>
        <h2 className="text-4xl md:text-5xl font-serif text-black mb-4 tracking-tight">Common Questions</h2>
      </div>

      <div className="flex flex-col border-t border-[#FDC3A1]/30">
        {faqs.map((faq, index) => (
          <div key={index} className="border-b border-[#FDC3A1]/30">
            <button 
              onClick={() => toggle(index)} 
              className="w-full py-6 flex justify-between items-center text-left group"
            >
              <span className={`font-serif text-lg transition-colors ${openIndex === index ? 'text-black' : 'text-black group-hover:text-black'}`}>
                {faq.question}
              </span>
              <Plus className={`w-5 h-5 shrink-0 transition-transform duration-300 ${openIndex === index ? 'rotate-45 text-black' : 'text-black group-hover:text-black'}`} />
            </button>
            <div 
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                openIndex === index ? 'max-h-40 opacity-100 pb-6' : 'max-h-0 opacity-0'
              }`}
            >
              <p className="text-black text-sm leading-relaxed pr-8">
                {faq.answer}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FAQ;
