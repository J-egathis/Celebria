import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Sparkles, User, Calendar, MapPin, Image as ImageIcon } from 'lucide-react';

const CustomizePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [template, setTemplate] = useState(null);
  
  // Customization State
  const [formData, setFormData] = useState({});
  const [debouncedData, setDebouncedData] = useState({});

  useEffect(() => {
    // Fetch template details
    const fetchTemplate = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/templates/${id}`);
        if (res.ok) {
          const data = await res.json();
          
          if (data.editableFields) {
             data.editableFields = data.editableFields.map(field => {
                const isMapField = field.type === 'map' || 
                                   (field.label && field.label.toLowerCase().includes('map')) ||
                                   (field.label && field.label.toLowerCase().includes('venue')) ||
                                   (field.id && field.id.toLowerCase().includes('venue'));
                if (isMapField) field.type = 'map';
                return field;
             });
          }
          
          setTemplate(data);
          
          // Initialize formData from editableFields
          if (data.editableFields && data.editableFields.length > 0) {
            let initialData = {};
            data.editableFields.forEach(field => {
              const isMapField = field.type === 'map' || 
                                 (field.label && field.label.toLowerCase().includes('map')) ||
                                 (field.label && field.label.toLowerCase().includes('venue')) ||
                                 (field.id && field.id.includes('venue'));
              initialData[field.id] = (field.type === 'image' || isMapField) ? '' : field.defaultValue;
            });

            // Try to load user's previously saved data if it exists
            const token = localStorage.getItem('token');
            if (token) {
              try {
                const savedRes = await fetch(`http://localhost:5000/api/invites/mine/${id}`, {
                  headers: { 'Authorization': `Bearer ${token}` }
                });
                if (savedRes.ok) {
                  const savedData = await savedRes.json();
                  if (Object.keys(savedData).length > 0) {
                    initialData = { ...initialData, ...savedData };
                  }
                }
              } catch(e) {
                console.error('Error fetching saved data:', e);
              }
            }

            setFormData(initialData);
            setDebouncedData(initialData);
          }
        }
      } catch (err) {
        console.error('Error fetching template:', err);
      }
    };
    fetchTemplate();
  }, [id]);

  // Debounce effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedData(formData);
    }, 200); // 200ms debounce — snappy preview

    return () => clearTimeout(timer);
  }, [formData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoUpload = async (e, photoId) => {
    const file = e.target.files[0];
    if (!file || !template) return;

    const data = new FormData();
    data.append('photo', file);
    data.append('url', template.website_url);
    data.append('photoId', photoId);

    try {
      const res = await fetch('http://localhost:5000/api/templates/upload-photo', {
        method: 'POST',
        body: data
      });
      const json = await res.json();
      if (json.success) {
        setFormData(prev => ({ ...prev, [photoId]: json.url }));
      } else {
        alert('Upload failed: ' + json.error);
      }
    } catch (err) {
      console.error('Error uploading:', err);
      alert('Error uploading photo');
    }
  };

  const handlePublish = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login to publish your invite');
      navigate('/login');
      return;
    }

    let coupleNameStr = "";
    let name1 = "", name2 = "";
    if (template && template.editableFields) {
        template.editableFields.forEach(f => {
            const lbl = (f.label || "").toLowerCase();
            if (lbl.includes('couple name 1') || lbl === 'groom' || lbl.includes('groom name')) name1 = debouncedData[f.id];
            if (lbl.includes('couple name 2') || lbl === 'bride' || lbl.includes('bride name')) name2 = debouncedData[f.id];
            if (lbl === 'couple name' || lbl === 'couplename') coupleNameStr = debouncedData[f.id];
        });
    }
    if (name1 && name2 && !coupleNameStr) {
        coupleNameStr = `${name1} weds ${name2}`;
    }

    try {
      const res = await fetch('http://localhost:5000/api/invites/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          template_id: template.id,
          customized_data: debouncedData,
          couple_name: coupleNameStr
        })
      });

      const json = await res.json();
      if (res.ok) {
        alert('Invite published successfully!');
        navigate(`/invite/${json.url_slug}`);
      } else {
        alert(json.error || 'Failed to publish invite');
      }
    } catch (err) {
      console.error('Error publishing:', err);
      alert('Server error while publishing');
    }
  };

  if (!template) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50">Loading Template...</div>;
  }

  // Construct Preview URL dynamically
  let previewUrl = '';
  if (template.website_url) {
    const params = new URLSearchParams({ url: template.website_url });
    
    // Build a lookup of field types
    const fieldTypes = {};
    if (template.editableFields) {
      template.editableFields.forEach(f => {
        const isMapField = f.type === 'map' || 
                           (f.label && f.label.toLowerCase().includes('map')) ||
                           (f.label && f.label.toLowerCase().includes('venue')) ||
                           (f.id && f.id.toLowerCase().includes('venue'));
        fieldTypes[f.id] = isMapField ? 'map' : f.type;
      });
    }
    
    // Append all dynamic fields to URL params
    Object.keys(debouncedData).forEach(key => {
        if (debouncedData[key]) {
            const fieldType = fieldTypes[key];
            
            if (fieldType === 'map') {
                // Map field: pass as 'venue' so the backend map logic finds it
                params.append('venue', debouncedData[key]);
            } else {
                params.append(key, debouncedData[key]);
            }
            
            // Special hardcoded backwards compatibility for current templates
            if (key === 'coupleName') {
                params.append('couple-name', debouncedData[key]);
                params.append('edit-couple-name', debouncedData[key]);
            }
            if ((key === 'weddingDate' || fieldType === 'date' || key.toLowerCase().includes('date')) && !key.startsWith('event-')) {
                params.append('wedding-date', debouncedData[key]);
                params.append('edit-date', debouncedData[key]);
            }
            if (key === 'venue' || fieldType === 'map') {
                params.append('edit-venue-name', debouncedData[key].split(',')[0].trim());
                params.append('edit-venue-address', debouncedData[key]);
            }
            if (key === 'mainPhoto') {
                params.append('edit-main-photo', debouncedData[key]);
            }
        }
    });
    
    previewUrl = `http://localhost:5000/api/templates/render/preview?${params.toString()}`;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)} 
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-700" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900 font-serif">Customize Template</h1>
            <p className="text-xs text-gray-500 uppercase tracking-widest">{template.title}</p>
          </div>
        </div>
        <button onClick={handlePublish} className="bg-black text-white px-6 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2 hover:bg-gray-800 transition-colors">
          <Save className="w-4 h-4" />
          Save & Publish
        </button>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row h-[calc(100vh-73px)] w-full">
        {/* Editor Sidebar */}
        <div className="w-full lg:w-[450px] xl:w-[500px] bg-white border-r p-8 overflow-y-auto">
          <div className="flex items-center gap-2 mb-8">
            <Sparkles className="w-5 h-5 text-yellow-500" />
            <h2 className="text-xl font-bold text-gray-900">Personalize</h2>
          </div>

          <div className="space-y-8">
            
            {template.editableFields && template.editableFields.length > 0 ? (
                template.editableFields.map(field => {
                    // Auto-detect date field by type OR label
                    const isDateField = field.type === 'date' || field.label?.toLowerCase().includes('date');
                    
                    return (
                    <div key={field.id}>
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                        {field.type === 'image' ? <ImageIcon className="w-4 h-4 text-gray-400" /> 
                          : field.type === 'map' ? <MapPin className="w-4 h-4 text-gray-400" />
                          : isDateField ? <Calendar className="w-4 h-4 text-gray-400" />
                          : <User className="w-4 h-4 text-gray-400" />}
                        {field.label}
                      </label>
                      
                      {field.type === 'image' ? (
                          <input 
                            type="file" 
                            accept="image/*"
                            onChange={(e) => handlePhotoUpload(e, field.id)}
                            className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all bg-gray-50 hover:bg-gray-100"
                          />
                      ) : field.type === 'map' ? (
                          <input 
                            type="text" 
                            name={field.id}
                            value={formData[field.id] || ''}
                            onChange={handleInputChange}
                            placeholder="Enter location / address for map" 
                            className="w-full border border-gray-200 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all bg-gray-50 hover:bg-gray-100"
                          />
                      ) : isDateField ? (
                          // Date picker — store as DD.MM.YYYY, show calendar picker
                          <div>
                          <input
                            type="date"
                            name={field.id}
                            value={(() => {
                              const v = formData[field.id] || '';
                              const m = v.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
                              if (m) return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;
                              return v;
                            })()}
                            onChange={(e) => {
                              const raw = e.target.value;
                              if (!raw) {
                                setFormData(prev => ({ ...prev, [field.id]: '' }));
                                setDebouncedData(prev => ({ ...prev, [field.id]: '' }));
                                return;
                              }
                              const [y, mo, d] = raw.split('-');
                              const formatted = `${d}.${mo}.${y}`;
                              // Update BOTH immediately — no debounce wait for date picker
                              setFormData(prev => ({ ...prev, [field.id]: formatted }));
                              setDebouncedData(prev => ({ ...prev, [field.id]: formatted }));
                            }}
                            className="w-full border border-gray-200 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all bg-gray-50 hover:bg-gray-100 cursor-pointer"
                          />
                          {formData[field.id] && (() => {
                            const v = formData[field.id];
                            const m = v.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
                            if (!m) return null;
                            const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
                            const d = parseInt(m[1], 10);
                            const mo = parseInt(m[2], 10) - 1;
                            const y = parseInt(m[3], 10);
                            return (
                              <p className="text-xs text-green-600 font-semibold mt-1.5 ml-1">
                                ✓ Selected: {d} {MONTHS[mo]} {y}
                              </p>
                            );
                          })()}
                          </div>
                      ) : (
                          <input 
                            type="text" 
                            name={field.id}
                            value={formData[field.id] || ''}
                            onChange={handleInputChange}
                            placeholder={field.defaultValue || `Enter ${field.label}`} 
                            className="w-full border border-gray-200 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all bg-gray-50 hover:bg-gray-100"
                          />
                      )}
                      <p className="text-[11px] text-gray-400 mt-2 font-medium tracking-wide">Updates section: <span className="text-gray-600">#{field.id}</span></p>
                    </div>
                    );
                })
            ) : (
                // Fallback for old templates without data-editable tags
                <>
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                        <User className="w-4 h-4 text-gray-400" />
                        Couple's Name
                      </label>
                      <input 
                        type="text" 
                        name="coupleName"
                        value={formData.coupleName || ''}
                        onChange={handleInputChange}
                        placeholder="e.g. Tariq & Zara" 
                        className="w-full border border-gray-200 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all bg-gray-50 hover:bg-gray-100"
                      />
                    </div>
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        Wedding Date
                      </label>
                      <input 
                        type="text" 
                        name="weddingDate"
                        value={formData.weddingDate || ''}
                        onChange={handleInputChange}
                        placeholder="e.g. 15.12.26" 
                        className="w-full border border-gray-200 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all bg-gray-50 hover:bg-gray-100"
                      />
                    </div>
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        Venue
                      </label>
                      <input 
                        type="text" 
                        name="venue"
                        value={formData.venue || ''}
                        onChange={handleInputChange}
                        placeholder="e.g. The Grand Palace" 
                        className="w-full border border-gray-200 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all bg-gray-50 hover:bg-gray-100"
                      />
                    </div>
                    <div>
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                        <ImageIcon className="w-4 h-4 text-gray-400" />
                        Main Photo
                      </label>
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={(e) => handlePhotoUpload(e, 'mainPhoto')}
                        className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all bg-gray-50 hover:bg-gray-100"
                      />
                    </div>
                </>
            )}

            <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 mt-10">
              <h3 className="text-sm font-bold text-blue-900 mb-2">How it works</h3>
              <p className="text-xs text-blue-700/80 leading-relaxed">
                Type in the fields above. The preview will automatically update to show your changes live. 
              </p>
            </div>
          </div>
        </div>

        {/* Live Preview Area */}
        <div className="flex-1 bg-gray-100 flex items-center justify-center p-6 md:p-10 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#d1d5db 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
          
          {template.website_url ? (
            <div className="relative z-10 w-[375px] max-w-full h-full max-h-[812px] bg-white rounded-[3rem] p-[0.6rem] shadow-2xl border-[6px] border-gray-200 shrink-0 flex flex-col">
              <div className="w-full h-full rounded-[2.2rem] overflow-hidden bg-white relative flex-1 flex flex-col">
                <iframe 
                  key={previewUrl}
                  src={previewUrl}
                  className="w-full flex-1 border-none bg-white"
                  title="Template Preview"
                ></iframe>
              </div>
            </div>
          ) : (
            <div className="relative z-10 w-full max-w-lg bg-white rounded-2xl p-12 text-center shadow-xl">
               <h3 className="text-xl font-bold mb-2">No HTML ZIP Found</h3>
               <p className="text-gray-500">This template does not have an uploaded website zip to customize. Please edit a fully digital template.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomizePage;
