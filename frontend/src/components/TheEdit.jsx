import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';

const defaultProducts = [
  {
    id: 1,
    name: 'The Decor',
    desc: 'Elegant floral arrangements',
    image: '/archway.jpg',
    video: '/invitation1.mp4',
    marginTop: 'mt-0'
  },
  {
    id: 2,
    name: 'The Details',
    desc: 'Golden warm lighting',
    image: '/table.jpg',
    video: '/invitation2.mp4',
    marginTop: 'mt-6 md:mt-12'
  },
  {
    id: 3,
    name: 'The Venue',
    desc: 'A magical celebration space',
    image: '/royal.jpg',
    marginTop: 'mt-12 md:mt-24'
  }
];

const PhoneCard = ({ product }) => {
  const navigate = useNavigate();

  const handleProductClick = () => {
    if (product.website_url) {
      navigate(`/customize/${product.id}`);
    } else {
      navigate(`/preview/${product.id}`);
    }
  };

  return (
    <div 
      onClick={handleProductClick}
      className={`w-full ${product.marginTop || 'mt-0'} relative group cursor-pointer flex flex-col items-center`}
    >
      
      {/* Silver Phone Chassis */}
      <div className="w-full max-w-[280px] aspect-[9/19] bg-[#e5e5e5] rounded-[2.5rem] p-[3px] shadow-2xl border border-gray-300 relative group-hover:-translate-y-4 transition-transform duration-500">
        
        {/* Black Inner Bezel */}
        <div className="w-full h-full bg-black rounded-[2.4rem] p-[3px] relative">
          
          {/* Screen */}
          <div className="w-full h-full bg-white rounded-[2.3rem] overflow-hidden relative">
            {product.video ? (
              <video 
                src={product.video} 
                autoPlay 
                loop 
                muted 
                playsInline 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            ) : (
              <img 
                src={product.image} 
                alt={product.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            )}
            
            {/* Single Front Camera Punch Hole */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-4 h-4 bg-black rounded-full z-20 border border-white/5 flex items-center justify-center">
               <div className="w-1 h-1 bg-blue-500/20 rounded-full"></div>
            </div>

            {/* Text Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none"></div>
            <div className="absolute bottom-6 left-0 right-0 text-center z-30 px-4">
              <h4 className="font-serif italic text-2xl text-white mb-1 drop-shadow-md">{product.name}</h4>
              <p className="text-[10px] text-gray-200 uppercase tracking-widest">{product.desc}</p>
            </div>
          </div>

        </div>

        {/* Side Buttons */}
        <div className="absolute top-24 -left-1.5 w-1 h-12 bg-gray-400 rounded-l-sm border border-gray-500 shadow-sm"></div>
        <div className="absolute top-40 -left-1.5 w-1 h-12 bg-gray-400 rounded-l-sm border border-gray-500 shadow-sm"></div>
        <div className="absolute top-32 -right-1.5 w-1 h-16 bg-gray-400 rounded-r-sm border border-gray-500 shadow-sm"></div>
      </div>

    </div>
  );
};

const TheEdit = ({ setCurrentPage }) => {
  const [featuredTemplates, setFeaturedTemplates] = useState(defaultProducts);

  useEffect(() => {
    const fetchStarred = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/templates');
        if (response.ok) {
          const data = await response.json();
          const starred = data.filter(t => t.is_starred);
          
          if (starred.length > 0) {
            const top3 = starred.slice(0, 3).map((t, idx) => ({
              id: t.id,
              name: t.title,
              desc: t.subtitle,
              image: t.image_url ? `http://localhost:5000${t.image_url}` : 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&q=80',
              video: t.video_url ? `http://localhost:5000${t.video_url}` : null,
              website_url: t.website_url,
              marginTop: idx === 1 ? 'mt-6 md:mt-12' : (idx === 2 ? 'mt-12 md:mt-24' : 'mt-0')
            }));
            setFeaturedTemplates(top3);
          }
        }
      } catch (err) {
        console.error('Error fetching starred templates:', err);
      }
    };
    fetchStarred();
  }, []);

  return (
    <div id="the-details" className="w-full font-sans scroll-mt-12">
      <div className="flex flex-col lg:flex-row justify-between items-center mb-10 gap-6">
        <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-wide text-black">THE DETAILS</h2>
        
        <button 
          onClick={() => setCurrentPage('collection')} 
          className="flex items-center gap-2 bg-black text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-gray-800 transition-colors ml-auto lg:ml-0 mt-4 lg:mt-0"
        >
          View Album
          <div className="bg-white/20 p-1 rounded-full">
            <ArrowUpRight className="w-3.5 h-3.5 text-white" />
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative justify-items-center">
        {featuredTemplates.map((product) => (
          <PhoneCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

export default TheEdit;
