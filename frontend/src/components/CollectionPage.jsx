import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const CollectionPage = () => {
  const navigate = useNavigate();
  const [invites, setInvites] = useState([]);
  const [categories, setCategories] = useState(['ALL']);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/templates');
      const data = await response.json();
      if (response.ok) {
        // Map backend DB fields to frontend format
        const mappedData = data.map((t, i) => ({
          id: t.id,
          displayId: (i + 1).toString().padStart(2, '0'),
          title: t.title,
          subtitle: t.subtitle,
          category: t.category || 'ALL',
          price: t.price,
          website_url: t.website_url,
          image: t.image_url ? `http://localhost:5000${t.image_url}` : 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&q=80',
          video: t.video_url ? `http://localhost:5000${t.video_url}` : null
        }));
        setInvites(mappedData);

        // Extract unique categories
        const uniqueCategories = ['ALL', ...new Set(mappedData.map(item => item.category).filter(c => c && c !== 'ALL'))];
        setCategories(uniqueCategories);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredInvites = selectedCategory === 'ALL' 
    ? invites 
    : invites.filter(invite => invite.category === selectedCategory);

  const handleInviteClick = (invite) => {
    if (invite.website_url) {
      // Direct user to the new customization editor
      navigate(`/customize/${invite.id}`);
    } else {
      // Fallback to internal demo template
      navigate(`/preview/${invite.id}`);
    }
  };

  return (
    <div className="w-full bg-white text-dark min-h-screen font-sans flex flex-col overflow-x-hidden">
      
      {/* Hero Section */}
      <div className="px-4 md:px-8 lg:px-12 pt-12 pb-16 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-4xl bg-[#FDC3A1]/20 blur-[100px] pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-12 relative z-10">
          <div className="flex flex-col">
            <div className="flex items-center gap-4 text-xs font-medium text-black tracking-widest uppercase mb-4">
              <span>Gallery</span>
              <span>Digital Invites</span>
            </div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl leading-[1.2] font-semibold tracking-tight text-black">
              DIGITAL INVITES
            </h1>
          </div>

          <div className="max-w-md">
            <p className="text-black text-sm leading-relaxed mb-8">
              Hand-crafted digital wedding invitations. Built frame-by-frame to bring timeless elegance directly to your guests' screens. Every detail customized to perfection.
            </p>
            <div className="flex gap-12 text-center md:text-left">
              <div>
                <p className="text-3xl font-bold text-black mb-1">{invites.length}</p>
                <p className="text-[10px] text-black tracking-widest uppercase font-semibold">Works</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-black mb-1">{categories.length - 1}</p>
                <p className="text-[10px] text-black tracking-widest uppercase font-semibold">Themes</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-black mb-1">{invites.filter(i => i.price.toUpperCase().includes('FREE')).length}</p>
                <p className="text-[10px] text-black tracking-widest uppercase font-semibold">Free</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="border-t border-[#FDC3A1]/40 px-4 md:px-8 lg:px-12 py-4 flex flex-col lg:flex-row justify-between items-center gap-4 text-[11px] font-semibold tracking-wider text-black uppercase">
        <div className="flex flex-wrap gap-2 w-full lg:w-auto">
          {categories.map(cat => (
            <button 
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 transition-colors rounded border ${
                selectedCategory === cat 
                  ? 'border-[#FB9B8F] bg-[#FB9B8F] text-white hover:bg-[#e8827a]' 
                  : 'border-[#FDC3A1]/50 text-black hover:border-[#FB9B8F]'
              }`}
            >
              {cat} 
              <span className={`ml-1 ${selectedCategory === cat ? 'opacity-70' : 'opacity-50'}`}>
                {cat === 'ALL' ? invites.length : invites.filter(i => i.category === cat).length}
              </span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-6 w-full lg:w-auto justify-end">
          <div className="flex items-center gap-2 cursor-pointer hover:text-black transition-colors">
            <span className="text-black">Price</span> ANY <span className="text-[8px]">↓</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer hover:text-black transition-colors">
            <span className="text-black">Sort</span> RECENT <span className="text-[8px]">↓</span>
          </div>
        </div>
      </div>

      {/* Subheader Bar */}
      <div className="border-t border-[#FDC3A1]/40 px-4 md:px-8 lg:px-12 py-3 flex justify-between items-center text-[10px] font-semibold tracking-widest text-black uppercase">
        <div>{filteredInvites.length} WORKS SHOWN</div>
        <div className="flex gap-4">
          <span className="text-black">GRID</span>
          <span className="text-black">/</span>
          <span className="hover:text-black cursor-pointer transition-colors">LIST</span>
        </div>
      </div>

      {/* Grid */}
      <div className="px-4 md:px-8 lg:px-12 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-16 justify-items-center">
          {filteredInvites.map((invite) => (
            <div 
              key={invite.id} 
              onClick={() => handleInviteClick(invite)}
              className="flex flex-col group cursor-pointer w-full max-w-[280px]"
            >
              {/* Silver Phone Chassis */}
              <div className="w-full aspect-[9/19] bg-[#e5e5e5] rounded-[2.5rem] p-[3px] shadow-xl shadow-[#FDC3A1]/30 border border-[#FDC3A1]/30 relative group-hover:-translate-y-4 transition-transform duration-500 mb-6">
                <div className="w-full h-full bg-black rounded-[2.4rem] p-[3px] relative">
                  <div className="w-full h-full bg-white rounded-[2.3rem] overflow-hidden relative">
                    {invite.video ? (
                      <video 
                        src={invite.video} 
                        autoPlay 
                        loop 
                        muted 
                        playsInline 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <img src={invite.image} alt={invite.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    )}
                    {/* Single Front Camera Punch Hole */}
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 w-4 h-4 bg-black rounded-full z-20 shadow-inner flex items-center justify-center">
                      <div className="w-1 h-1 bg-blue-500/20 rounded-full"></div>
                    </div>
                  </div>
                </div>
                <div className="absolute top-24 -left-1.5 w-1 h-12 bg-gray-400 rounded-l-sm border border-gray-500 shadow-sm"></div>
                <div className="absolute top-40 -left-1.5 w-1 h-12 bg-gray-400 rounded-l-sm border border-gray-500 shadow-sm"></div>
                <div className="absolute top-32 -right-1.5 w-1 h-16 bg-gray-400 rounded-r-sm border border-gray-500 shadow-sm"></div>
              </div>
              
              {/* Info */}
              <div className="flex justify-between items-start text-xs font-medium uppercase tracking-wide w-full px-2">
                <div className="flex gap-4">
                  <span className="text-black">{invite.displayId}</span>
                  <div className="flex flex-col">
                    <span className="text-black font-bold mb-1">{invite.title}</span>
                    <span className="text-black text-[10px] tracking-widest">{invite.subtitle}</span>
                  </div>
                </div>
                <span className="text-black">{invite.price}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CollectionPage;
