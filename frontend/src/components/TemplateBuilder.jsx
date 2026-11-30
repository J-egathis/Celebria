import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, MousePointerClick, Type, Image as ImageIcon, Trash2 } from 'lucide-react';

const TemplateBuilder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [template, setTemplate] = useState(null);
  const [fields, setFields] = useState([]);
  const [selectedElement, setSelectedElement] = useState(null);
  const [labelInput, setLabelInput] = useState('');
  const [typeInput, setTypeInput] = useState('text');
  const [idInput, setIdInput] = useState('');
  const [isBuilderMode, setIsBuilderMode] = useState(true);
  const iframeRef = React.useRef(null);

  useEffect(() => {
    fetchTemplate();
    window.addEventListener('message', handleIframeMessage);
    return () => window.removeEventListener('message', handleIframeMessage);
  }, [id]);

  useEffect(() => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage({ type: 'TOGGLE_MODE', isBuilderMode }, '*');
    }
  }, [isBuilderMode]);

  const fetchTemplate = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/templates/${id}`);
      if (response.ok) {
        const data = await response.json();
        setTemplate(data);
        if (data.editableFields) {
           setFields(data.editableFields.map(f => ({
               id: f.id,
               label: f.label,
               type: f.type,
               selector: `#${f.id}`
           })));
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleIframeMessage = (event) => {
    if (event.data && event.data.type === 'BUILDER_CLICK') {
      const el = event.data.element;
      
      // Auto-detect type from element
      const detectedType = el.elementType || (el.isMap ? 'map' : el.isImage ? 'image' : 'text');
      
      // Auto-generate a decent ID if it doesn't have one
      let defaultId = el.id || '';
      
      if (el.selector && el.selector.includes('#events-list')) {
          const match = el.selector.match(/div:nth-child\((\d+)\)\.event-item/);
          if (match) {
              const childIndex = parseInt(match[1], 10);
              const eventIndex = childIndex - 1; // 1-based to 0-based
              
              if (el.selector.includes('.event-name') || el.tagName === 'H3') {
                  defaultId = `event-${eventIndex}-name`;
              } else if (el.selector.includes('.event-datetime') || el.tagName === 'DIV') {
                  defaultId = `event-${eventIndex}-date`; // user can also use -time
              } else if (el.selector.includes('.event-description') || el.tagName === 'P') {
                  defaultId = `event-${eventIndex}-description`;
              } else if (el.selector.includes('.event-venue')) {
                  defaultId = `event-${eventIndex}-venue`;
              } else {
                  defaultId = `event-${eventIndex}-name`;
              }
          }
      }

      if (!defaultId) {
          defaultId = `${detectedType}_${Math.floor(Math.random() * 1000)}`;
      }

      setSelectedElement(el);
      setIdInput(defaultId);
      setTypeInput(detectedType);
      setLabelInput('');
    }
  };

  const addField = () => {
    if (!selectedElement) return;
    if (!labelInput.trim()) {
      alert("Please enter a Display Label (e.g., 'Groom Name') before adding the field.");
      return;
    }
    
    // Check if ID already exists
    if (fields.some(f => f.id === idInput)) {
        alert("ID already used by another field.");
        return;
    }

    const newField = {
      selector: selectedElement.selector,
      originalId: selectedElement.id,   // original DOM id — always used to find the element
      id: idInput,                        // user-defined id for the field in Customize Template
      label: labelInput,
      type: typeInput
    };

    setFields([...fields, newField]);
    setSelectedElement(null);
  };

  const removeField = async (fieldId) => {
    const updatedFields = fields.filter(f => f.id !== fieldId);
    setFields(updatedFields);
    
    // Auto-save to persist the deletion in HTML immediately
    try {
      const token = localStorage.getItem('token');
      await fetch(`http://localhost:5000/api/templates/${id}/apply-builder`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ fields: updatedFields })
      });
    } catch (e) {
      console.error('Auto-save after delete failed:', e);
    }
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/templates/${id}/apply-builder`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ fields })
      });

      if (response.ok) {
        const json = await response.json();
        const notFound = json.results?.filter(r => r.status === 'not_found') || [];
        if (notFound.length > 0) {
          alert(`Saved! But ${notFound.length} field(s) could not be matched in the HTML:\n${notFound.map(r => `• ${r.id || r.selector}`).join('\n')}\n\nPlease re-select those elements in the builder.`);
        } else {
          alert(`All ${json.results?.length || fields.length} fields saved successfully!`);
        }
        fetchTemplate();
      } else {
        alert('Failed to save configuration');
      }
    } catch (error) {
      console.error(error);
      alert('Error saving configuration');
    }
  };

  if (!template) return <div className="p-10">Loading...</div>;

  const previewUrl = template.website_url 
    ? `http://localhost:5000/api/templates/render/preview?url=${encodeURIComponent(template.website_url)}&builder=true`
    : '';

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <div className="w-[400px] bg-white border-r flex flex-col h-full shadow-lg z-10 relative">
        <div className="p-6 border-b flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/admin')} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-bold text-lg">Visual Builder</h1>
          </div>
          <button onClick={handleSave} className="bg-black text-white px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-2 hover:bg-gray-800 transition-colors">
            <Save className="w-4 h-4" /> Save
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-sm mb-6 border border-blue-100 flex flex-col gap-3">
            <div className="flex items-start gap-3">
                <MousePointerClick className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p>Hover and click any element on the template to make it editable.</p>
            </div>
            <div className="mt-2 pt-3 border-t border-blue-200 flex items-center justify-between">
                <span className="font-bold text-xs uppercase tracking-wider">Mode: {isBuilderMode ? 'Select Elements' : 'Interact (Test)'}</span>
                <button 
                  onClick={() => setIsBuilderMode(!isBuilderMode)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${isBuilderMode ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                >
                  Switch to {isBuilderMode ? 'Interact Mode' : 'Builder Mode'}
                </button>
            </div>
          </div>

          {selectedElement && (
            <div className="bg-white border-2 border-blue-500 rounded-xl p-5 mb-8 shadow-md relative animate-in fade-in zoom-in-95 duration-200">
              <div className="absolute -top-3 left-4 bg-white px-2 text-xs font-bold text-blue-500 uppercase tracking-wider">New Field</div>
              <p className="text-xs text-gray-500 font-mono bg-gray-100 p-2 rounded mb-4 truncate" title={selectedElement.text}>
                {selectedElement.text || '<empty>'}
              </p>
              
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1 block">Display Label</label>
                  <input 
                    type="text" 
                    value={labelInput} 
                    onChange={e => setLabelInput(e.target.value)} 
                    placeholder="e.g. Groom Name" 
                    className="w-full border p-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1 block">HTML ID</label>
                  <input 
                    type="text" 
                    value={idInput} 
                    onChange={e => setIdInput(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''))} 
                    className="w-full border p-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1 block">Type</label>
                  <select value={typeInput} onChange={e => setTypeInput(e.target.value)} className="w-full border p-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="text">Text</option>
                    <option value="date">Date (Calendar Picker)</option>
                    <option value="image">Image</option>
                    <option value="map">Map (Iframe)</option>
                  </select>
                </div>
                <div className="flex gap-2 pt-2">
                  <button onClick={addField} className="flex-1 bg-blue-600 text-white font-bold py-2 rounded-lg hover:bg-blue-700 text-sm">Add Field</button>
                  <button onClick={() => setSelectedElement(null)} className="flex-1 bg-gray-100 text-gray-700 font-bold py-2 rounded-lg hover:bg-gray-200 text-sm">Cancel</button>
                </div>
              </div>
            </div>
          )}

          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-4 border-b pb-2">Configured Fields ({fields.length})</h3>
          
          <div className="space-y-3">
            {fields.map(field => (
              <div key={field.id} className="border border-gray-200 p-3 rounded-xl flex items-center justify-between bg-gray-50 group hover:bg-white transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    {field.type === 'image' ? <ImageIcon className="w-4 h-4 text-gray-500" /> : <Type className="w-4 h-4 text-gray-500" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{field.label}</p>
                    <p className="text-[10px] font-mono text-gray-500">#{field.id}</p>
                  </div>
                </div>
                <button onClick={() => removeField(field.id)} className="text-gray-400 hover:text-red-500 p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {fields.length === 0 && !selectedElement && (
                <div className="text-center py-10 text-gray-400 text-sm">No fields configured yet.</div>
            )}
          </div>
        </div>
      </div>

      {/* Preview Area */}
      <div className="flex-1 bg-gray-200 relative overflow-hidden flex items-center justify-center p-8">
         <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#d1d5db 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
         <div className="relative z-10 w-[400px] h-[850px] max-h-full bg-white shadow-2xl rounded-xl overflow-hidden border-4 border-gray-300">
           {previewUrl ? (
             <iframe ref={iframeRef} src={previewUrl} className="w-full h-full border-none" title="Builder Preview" />
           ) : (
             <div className="flex items-center justify-center h-full text-gray-400">No template URL</div>
           )}
         </div>
      </div>
    </div>
  );
};

export default TemplateBuilder;
