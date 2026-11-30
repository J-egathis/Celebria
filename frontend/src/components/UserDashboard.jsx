import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Heart, Clock, Edit3, Eye, ExternalLink } from 'lucide-react';

const UserDashboard = () => {
  const navigate = useNavigate();
  const [invites, setInvites] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchInvites = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/invites/my-invites', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setInvites(data);
        }
      } catch (e) {
        console.error('Error fetching invites:', e);
      }
    };
    fetchInvites();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/');
  };

  const handleDeleteInvite = async (id) => {
    if (!window.confirm("Are you sure you want to delete this saved design?")) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/invites/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setInvites(invites.filter(inv => inv.id !== id));
      } else {
        alert("Failed to delete design");
      }
    } catch (e) {
      console.error(e);
      alert("Error deleting design");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-dark">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center">
        <h2 className="text-2xl font-serif font-bold text-black">My Dashboard</h2>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-2 text-red-500 font-bold uppercase tracking-widest text-xs hover:opacity-70 transition-opacity"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="p-8 md:p-12 max-w-6xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-black mb-2">Welcome Back!</h1>
          <p className="text-sm text-gray-500">Manage your saved designs and event RSVPs here.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Saved Templates */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 lg:col-span-2">
            <h3 className="text-xl font-bold text-black mb-6 flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-400" /> Saved Designs
            </h3>
            
            {invites.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center py-12">
                <Heart className="w-12 h-12 text-gray-200 mb-4" />
                <p className="text-gray-500 text-sm mb-6">You haven't saved any designs yet.</p>
                <button 
                  onClick={() => navigate('/')}
                  className="bg-black text-white px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-gray-800 transition-colors"
                >
                  Browse Collection
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {invites.map((invite) => (
                  <div key={invite.id} className="border border-gray-100 rounded-2xl overflow-hidden hover:shadow-md transition-shadow group flex flex-col">
                    <div className="h-40 bg-gray-100 overflow-hidden relative">
                      {invite.image_url ? (
                        <img src={`http://localhost:5000${invite.image_url}`} alt={invite.template_name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 font-serif italic text-xl">{invite.template_name}</div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <button onClick={() => navigate(`/customize/${invite.template_id}`)} className="bg-white text-black p-2 rounded-full hover:scale-110 transition-transform" title="Edit Design">
                          <Edit3 className="w-5 h-5" />
                        </button>
                        <a href={`/invite/${invite.url_slug}`} target="_blank" rel="noreferrer" className="bg-white text-black p-2 rounded-full hover:scale-110 transition-transform" title="View Live Invite">
                          <ExternalLink className="w-5 h-5" />
                        </a>
                      </div>
                    </div>
                    <div className="p-5 flex flex-col flex-grow bg-white">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-lg truncate flex-grow">{invite.template_name}</h4>
                        <button onClick={() => handleDeleteInvite(invite.id)} className="text-red-400 hover:text-red-600 p-1" title="Delete Design">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mb-4 flex-grow">Created: {new Date(invite.created_at).toLocaleDateString()}</p>
                      
                      <div className="flex gap-2 mt-auto">
                        <button 
                          onClick={() => navigate(`/customize/${invite.template_id}`)}
                          className="flex-1 bg-gray-100 hover:bg-gray-200 text-black py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-colors text-center"
                        >
                          Edit
                        </button>
                        <a 
                          href={`/invite/${invite.url_slug}`}
                          target="_blank" 
                          rel="noreferrer"
                          className="flex-1 bg-black hover:bg-gray-800 text-white py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-colors text-center"
                        >
                          View Live
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col">
            <h3 className="text-xl font-bold text-black mb-6 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-400" /> Recent Activity
            </h3>
            {invites.length > 0 ? (
              <div className="space-y-4">
                {invites.slice(0, 5).map(invite => (
                  <div key={invite.id} className="flex gap-3 items-start border-b border-gray-50 pb-4 last:border-0 last:pb-0">
                    <div className="w-2 h-2 rounded-full bg-green-400 mt-2"></div>
                    <div>
                      <p className="text-sm font-medium">Published <span className="font-bold">{invite.template_name}</span></p>
                      <p className="text-xs text-gray-500">{new Date(invite.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center flex-grow text-center">
                <Clock className="w-10 h-10 text-gray-200 mb-3" />
                <p className="text-gray-500 text-sm">Your recent activity will appear here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
