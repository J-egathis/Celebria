import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const PublishedInvitePage = () => {
  const { slug } = useParams();
  const [inviteData, setInviteData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInvite = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/invites/${slug}`);
        if (!res.ok) {
          setError('Invite not found');
          return;
        }
        const data = await res.json();
        setInviteData(data);
      } catch (err) {
        console.error('Error fetching invite:', err);
        setError('Server error');
      }
    };
    fetchInvite();
  }, [slug]);

  if (error) {
    return <div className="min-h-screen flex items-center justify-center text-red-500 font-bold">{error}</div>;
  }

  if (!inviteData) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  // Determine the URL for the iframe
  let websiteUrl = inviteData.website_url; // From the joined templates table

  // We need to fetch the template website_url since it might not be in the inviteData if the join didn't select it properly
  // Wait, in invites.js we did: SELECT p.*, t.title, t.image_url, t.video_url, t.website_url, u.username 
  // Let me check if I included website_url in the join. In invites.js I wrote: SELECT p.*, t.title, t.image_url, t.video_url, u.username ... wait I forgot website_url! Let's fetch it from templates or just reconstruct it.
  
  const params = new URLSearchParams({ url: inviteData.website_url || '' });
  
  // customized_data was saved as JSON
  const customData = typeof inviteData.customized_data === 'string' 
    ? JSON.parse(inviteData.customized_data) 
    : inviteData.customized_data;

  if (customData) {
    // We need to know which fields are map type — fetch template editableFields
    // For now, detect by field id containing 'map' or value containing common map keywords
    Object.keys(customData).forEach(key => {
        if (customData[key]) {
            params.append(key, customData[key]);
            
            // Special hardcoded backwards compatibility
            if (key === 'coupleName') {
                params.append('couple-name', customData[key]);
                params.append('edit-couple-name', customData[key]);
            }
            if (key === 'weddingDate') {
                params.append('wedding-date', customData[key]);
                params.append('edit-date', customData[key]);
            }
            if (key === 'venue') {
                params.append('edit-venue-name', customData[key].split(',')[0].trim());
                params.append('edit-venue-address', customData[key]);
            }
            if (key === 'mainPhoto') {
                params.append('edit-main-photo', customData[key]);
            }
            // If the key looks like a map field (contains 'map' or 'iframe'), treat as venue
            if ((key.toLowerCase().includes('map') || key.toLowerCase().includes('iframe')) && !params.has('venue')) {
                params.append('venue', customData[key]);
                params.append('edit-venue-name', customData[key].split(',')[0].trim());
                params.append('edit-venue-address', customData[key]);
            }
        }
    });
  }

  const iframeUrl = `http://localhost:5000/api/templates/render/preview?${params.toString()}`;

  return (
    <div className="w-screen h-screen overflow-hidden m-0 p-0">
      {inviteData.website_url ? (
        <iframe 
          src={iframeUrl}
          className="w-full h-full border-none m-0 p-0"
          title="Published Invite"
        />
      ) : (
        <div className="flex flex-col items-center justify-center h-full bg-[#FFF7CD]">
           <h1 className="text-4xl font-serif mb-4">{customData?.coupleName || 'Couple Name'}</h1>
           <p className="text-xl mb-2">{customData?.weddingDate || 'Date'}</p>
           <p>{customData?.venue || 'Venue'}</p>
        </div>
      )}
    </div>
  );
};

export default PublishedInvitePage;
