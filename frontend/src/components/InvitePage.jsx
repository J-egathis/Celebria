import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const InvitePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [template, setTemplate] = useState(null);

  useEffect(() => {
    fetchTemplate();
  }, [id]);

  const fetchTemplate = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/templates/${id}`);
      if (res.ok) {
        const data = await res.json();
        setTemplate(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="w-full h-screen bg-gray-100 flex flex-col relative overflow-hidden">
      
      {/* Back Button */}
      <button 
        onClick={() => navigate(-1)} 
        className="fixed top-6 left-6 z-50 bg-white p-3 rounded-full shadow-lg border border-gray-200 hover:bg-gray-50 transition-colors"
      >
        <ArrowLeft className="w-5 h-5 text-black" />
      </button>

      {/* Template Preview */}
      {template ? (
        template.website_url ? (
            <iframe 
                src={`http://localhost:5000/api/templates/render/preview?url=${encodeURIComponent(template.website_url)}`}
                className="w-full h-full border-none"
                title="Template Preview"
            />
        ) : (
            <div className="w-full h-full flex flex-col items-center justify-center">
                <h3 className="text-xl font-bold mb-2 text-gray-800">No HTML Preview</h3>
                <p className="text-gray-500">This template does not have a website URL uploaded.</p>
            </div>
        )
      ) : (
        <div className="w-full h-full flex items-center justify-center">
            <p className="text-gray-500">Loading preview...</p>
        </div>
      )}
      
    </div>
  );
};

export default InvitePage;
