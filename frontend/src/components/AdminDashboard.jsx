import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LogOut, Plus, Image as ImageIcon, Video, Tag, Type, Trash2, Star, Eye, Wand2 } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [templates, setTemplates] = useState([]);
  const [users, setUsers] = useState([]);
  const [publishedInvites, setPublishedInvites] = useState([]);

  const [userFilterName, setUserFilterName] = useState('');
  const [userFilterDate, setUserFilterDate] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);

  const [inviteFilterName, setInviteFilterName] = useState('');
  const [inviteFilterDate, setInviteFilterDate] = useState('');
  const [selectedInvites, setSelectedInvites] = useState([]);

  const handleBulkDeleteUsers = async () => {
    if (!window.confirm('Delete selected users?')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:5000/api/auth/users/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ ids: selectedUsers })
      });
      if (res.ok) {
        setSelectedUsers([]);
        fetchUsers(token);
      } else alert('Failed to delete');
    } catch (e) { console.error(e); }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete user?')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:5000/api/auth/users/' + id, {
        method: 'DELETE',
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.ok) fetchUsers(token);
      else alert('Failed to delete');
    } catch (e) { console.error(e); }
  };

  const handleBulkDeleteInvites = async () => {
    if (!window.confirm('Delete selected invites?')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:5000/api/invites/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ ids: selectedInvites })
      });
      if (res.ok) {
        setSelectedInvites([]);
        fetchPublishedInvites(token);
      } else alert('Failed to delete');
    } catch (e) { console.error(e); }
  };

  const handleDeleteInvite = async (id) => {
    if (!window.confirm('Delete invite?')) return;
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:5000/api/invites/' + id, {
        method: 'DELETE',
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (res.ok) fetchPublishedInvites(token);
      else alert('Failed to delete');
    } catch (e) { console.error(e); }
  };

  const filteredUsers = users.filter(u => {
    const uname = u.username || '';
    const uemail = u.email || '';
    const matchName = uname.toLowerCase().includes(userFilterName.toLowerCase()) || uemail.toLowerCase().includes(userFilterName.toLowerCase());
    const matchDate = userFilterDate ? new Date(u.created_at).toISOString().split('T')[0] === userFilterDate : true;
    return matchName && matchDate;
  });

  const filteredInvites = publishedInvites.filter(inv => {
    const tname = inv.template_name || '';
    const uname = inv.username || '';
    const uslug = inv.url_slug || '';
    const matchName = tname.toLowerCase().includes(inviteFilterName.toLowerCase()) || uname.toLowerCase().includes(inviteFilterName.toLowerCase()) || uslug.toLowerCase().includes(inviteFilterName.toLowerCase());
    const matchDate = inviteFilterDate ? new Date(inv.created_at).toISOString().split('T')[0] === inviteFilterDate : true;
    return matchName && matchDate;
  });

  
  const activeTab = searchParams.get('tab') || 'templates';
  const setActiveTab = (tab) => setSearchParams({ tab });
  const [isAdding, setIsAdding] = useState(false);
  const [isNewCategory, setIsNewCategory] = useState(false);
  
  const uniqueCategories = [...new Set(templates.map(t => t.category).filter(c => c && c !== 'ALL'))];

  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    price: '[ FREE ]',
    category: 'ALL',
    image: null,
    video: null,
    website_zip: null
  });

  useEffect(() => {
    // Verify admin token
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    if (!token) {
      navigate('/login');
    } else if (role !== 'admin') {
      alert('Access Denied: You are logged in as a normal user, not an admin.');
      navigate('/user-dashboard');
    } else {
      fetchTemplates();
      fetchUsers(token);
      fetchPublishedInvites(token);
    }
  }, [navigate]);

  const fetchTemplates = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/templates');
      const data = await response.json();
      if (response.ok) setTemplates(data);
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  };

  const fetchUsers = async (token) => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchPublishedInvites = async (token) => {
    try {
      const response = await fetch('http://localhost:5000/api/invites/admin/all', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (response.ok) setPublishedInvites(data);
    } catch (error) {
      console.error('Error fetching published invites:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this template?')) return;
    
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`http://localhost:5000/api/templates/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        fetchTemplates();
      } else {
        const text = await response.text();
        alert(`Failed to delete template: ${response.status} ${text}`);
      }
    } catch (error) {
      console.error('Error deleting template:', error);
      alert('Error deleting template: ' + error.message);
    }
  };

  const handleStar = async (id, currentStatus) => {
    const token = localStorage.getItem('token');
    try {
      const response = await fetch(`http://localhost:5000/api/templates/${id}/star`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ is_starred: !currentStatus })
      });
      if (response.ok) {
        fetchTemplates();
      } else {
        alert('Failed to update star status');
      }
    } catch (error) {
      console.error('Error updating template star status:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    const submitData = new FormData();
    submitData.append('title', formData.title);
    submitData.append('subtitle', formData.subtitle);
    submitData.append('price', formData.price);
    submitData.append('category', formData.category.toUpperCase());
    if (formData.image) submitData.append('image', formData.image);
    if (formData.video) submitData.append('video', formData.video);
    if (formData.website_zip) submitData.append('website_zip', formData.website_zip);

    try {
      const response = await fetch('http://localhost:5000/api/templates', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        // Do not set Content-Type header when sending FormData; browser will set it with the correct boundary
        body: submitData
      });

      if (response.ok) {
        alert('Template added successfully!');
        setIsAdding(false);
        setFormData({ title: '', subtitle: '', price: '[ FREE ]', category: 'ALL', image: null, video: null, website_zip: null });
        fetchTemplates();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to add template');
      }
    } catch (error) {
      console.error(error);
      alert('Server error while adding template');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-dark flex">
      
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 p-6 flex flex-col justify-between hidden md:flex">
        <div>
          <h2 className="text-2xl font-serif font-bold text-black mb-12">Celebria Admin</h2>
          <nav className="space-y-4">
            <button 
              onClick={() => setActiveTab('templates')}
              className={`w-full text-left font-bold uppercase tracking-widest text-xs px-4 py-3 rounded-lg transition-colors ${activeTab === 'templates' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              Templates
            </button>
            <button 
              onClick={() => setActiveTab('users')}
              className={`w-full text-left font-bold uppercase tracking-widest text-xs px-4 py-3 rounded-lg transition-colors ${activeTab === 'users' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              Users
            </button>
            <button 
              onClick={() => setActiveTab('published')}
              className={`w-full text-left font-bold uppercase tracking-widest text-xs px-4 py-3 rounded-lg transition-colors ${activeTab === 'published' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              Published Invites
            </button>
          </nav>
        </div>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-2 text-red-500 font-bold uppercase tracking-widest text-xs hover:opacity-70 transition-opacity"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 md:p-12 overflow-y-auto">
        
        {/* Mobile Header */}
        <div className="md:hidden flex justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-serif font-bold text-black">Celebria Admin</h2>
          <button onClick={handleLogout} className="text-red-500 p-2"><LogOut className="w-5 h-5" /></button>
        </div>

        {activeTab === 'templates' && (
          <div className="flex justify-between items-end mb-10">
            <div>
              <h1 className="text-3xl font-bold text-black mb-2">Manage Templates</h1>
              <p className="text-sm text-gray-500">View and add new digital invite templates</p>
            </div>
            <button 
              onClick={() => setIsAdding(!isAdding)}
              className="flex items-center gap-2 bg-black text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-gray-800 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
            >
              {isAdding ? 'View All Templates' : <><Plus className="w-4 h-4" /> Add Template</>}
            </button>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-black mb-2">Registered Users</h1>
              <p className="text-sm text-gray-500">View all users who have signed up</p>
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              <input type="text" placeholder="Search name/email..." value={userFilterName} onChange={e => setUserFilterName(e.target.value)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-black" />
              <input type="date" value={userFilterDate} onChange={e => setUserFilterDate(e.target.value)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-black" />
              {selectedUsers.length > 0 && (
                <button onClick={handleBulkDeleteUsers} className="bg-red-500 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-red-600 transition-colors flex items-center gap-2">
                  <Trash2 className="w-4 h-4" /> Bulk ({selectedUsers.length})
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === 'published' && (
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-black mb-2">Published Invites</h1>
              <p className="text-sm text-gray-500">View all invites customized and published by users</p>
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              <input type="text" placeholder="Search name/slug..." value={inviteFilterName} onChange={e => setInviteFilterName(e.target.value)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-black" />
              <input type="date" value={inviteFilterDate} onChange={e => setInviteFilterDate(e.target.value)} className="px-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-black" />
              {selectedInvites.length > 0 && (
                <button onClick={handleBulkDeleteInvites} className="bg-red-500 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-red-600 transition-colors flex items-center gap-2">
                  <Trash2 className="w-4 h-4" /> Bulk ({selectedInvites.length})
                </button>
              )}
            </div>
          </div>
        )}

        {/* Add Form */}
        {activeTab === 'templates' && isAdding && (
          <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-xl shadow-black/5 border border-gray-100 mb-12 animate-in fade-in slide-in-from-top-4 duration-300">
            <h3 className="text-lg font-bold text-black uppercase tracking-widest mb-6 border-b border-gray-100 pb-4">Add New Template</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Title (Couple Names)</label>
                <div className="relative">
                  <Type className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} type="text" placeholder="e.g. ALEX & EMMA" className="w-full bg-gray-50 border border-gray-200 px-11 py-3 rounded-xl text-sm focus:border-black focus:ring-1 focus:ring-black outline-none" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Subtitle (Theme)</label>
                <div className="relative">
                  <Type className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input value={formData.subtitle} onChange={e => setFormData({...formData, subtitle: e.target.value})} type="text" placeholder="e.g. Premium Floral" className="w-full bg-gray-50 border border-gray-200 px-11 py-3 rounded-xl text-sm focus:border-black focus:ring-1 focus:ring-black outline-none" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Category</label>
                  {isNewCategory && uniqueCategories.length > 0 && (
                    <button type="button" onClick={() => { setIsNewCategory(false); setFormData({...formData, category: uniqueCategories[0] || ''}); }} className="text-[10px] text-blue-500 hover:underline font-bold uppercase tracking-widest">
                      Select Existing
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  
                  {!isNewCategory && uniqueCategories.length > 0 ? (
                    <select 
                      required 
                      value={formData.category} 
                      onChange={e => {
                        if (e.target.value === 'ADD_NEW') {
                          setIsNewCategory(true);
                          setFormData({...formData, category: ''});
                        } else {
                          setFormData({...formData, category: e.target.value});
                        }
                      }} 
                      className="w-full bg-gray-50 border border-gray-200 pl-11 pr-4 py-3 rounded-xl text-sm focus:border-black focus:ring-1 focus:ring-black outline-none appearance-none"
                    >
                      <option value="" disabled>Select a Category...</option>
                      {uniqueCategories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                      <option value="ADD_NEW" className="font-bold text-[#F57799]">+ Add New Category</option>
                    </select>
                  ) : (
                    <input 
                      required 
                      value={formData.category} 
                      onChange={e => setFormData({...formData, category: e.target.value})} 
                      type="text" 
                      placeholder="e.g. FLORAL, MINIMAL" 
                      className="w-full bg-gray-50 border border-gray-200 px-11 py-3 rounded-xl text-sm focus:border-black focus:ring-1 focus:ring-black outline-none" 
                    />
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Price</label>
                <div className="relative">
                  <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} type="text" placeholder="e.g. [ $240 ]" className="w-full bg-gray-50 border border-gray-200 px-11 py-3 rounded-xl text-sm focus:border-black focus:ring-1 focus:ring-black outline-none" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Upload Image</label>
                <div className="relative">
                  <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input accept="image/*" onChange={e => setFormData({...formData, image: e.target.files[0]})} type="file" className="w-full bg-gray-50 border border-gray-200 pl-11 pr-4 py-3 rounded-xl text-sm focus:border-black focus:ring-1 focus:ring-black outline-none file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-black file:text-white hover:file:bg-gray-800" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Upload Video (Optional)</label>
                <div className="relative">
                  <Video className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input accept="video/*" onChange={e => setFormData({...formData, video: e.target.files[0]})} type="file" className="w-full bg-gray-50 border border-gray-200 pl-11 pr-4 py-3 rounded-xl text-sm focus:border-black focus:ring-1 focus:ring-black outline-none file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-black file:text-white hover:file:bg-gray-800" />
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Upload Website (.ZIP) (Optional)</label>
                <div className="relative">
                  <Tag className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input accept=".zip" onChange={e => setFormData({...formData, website_zip: e.target.files[0]})} type="file" className="w-full bg-gray-50 border border-gray-200 pl-11 pr-4 py-3 rounded-xl text-sm focus:border-black focus:ring-1 focus:ring-black outline-none file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[#F57799] file:text-white hover:file:bg-[#e06282]" />
                  <p className="text-[10px] text-gray-400 mt-2 ml-1">Upload your HTML website folder as a .zip file. Ensure index.html is inside.</p>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" className="bg-[#F57799] text-white px-8 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-[#e06282] transition-colors shadow-lg shadow-[#F57799]/20">
                Save Template
              </button>
            </div>
          </form>
        )}

        {/* Existing Templates Grid */}
        {activeTab === 'templates' && !isAdding && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
              {templates.map(template => (
                <div key={template.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 relative group">
                  <div className="w-16 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    {template.image_url ? (
                      <img src={`http://localhost:5000${template.image_url}`} alt="thumbnail" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><ImageIcon className="w-6 h-6 text-gray-300" /></div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-black text-sm">{template.title}</h4>
                    <p className="text-xs text-gray-500 tracking-widest uppercase mt-1">{template.subtitle}</p>
                    <p className="text-xs font-semibold text-[#F57799] mt-2">{template.price}</p>
                  </div>
                  
                  {/* Actions Container */}
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {/* Build Button */}
                    {template.website_url && (
                        <button 
                          onClick={() => navigate(`/admin/builder/${template.id}`)}
                          className="p-2 bg-purple-50 text-purple-500 rounded-lg hover:bg-purple-100 transition-colors"
                          title="Visual Template Builder"
                        >
                          <Wand2 className="w-4 h-4" />
                        </button>
                    )}

                    {/* View Button */}
                    <button 
                      onClick={() => navigate(`/preview/${template.id}`)}
                      className="p-2 bg-blue-50 text-blue-500 rounded-lg hover:bg-blue-100 transition-colors"
                      title="View Template"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    
                    {/* Star Button */}
                    <button 
                      onClick={() => handleStar(template.id, template.is_starred)}
                      className={`p-2 rounded-lg transition-colors ${
                        template.is_starred 
                          ? 'bg-yellow-50 text-yellow-500 hover:bg-yellow-100' 
                          : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                      }`}
                      title={template.is_starred ? "Remove Feature" : "Feature Template"}
                    >
                      <Star className="w-4 h-4" fill={template.is_starred ? "currentColor" : "none"} />
                    </button>

                    {/* Delete Button */}
                    <button 
                      onClick={() => handleDelete(template.id)}
                      className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors"
                      title="Delete Template"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            {templates.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-400">
                No templates found in database. Add one to get started.
              </div>
            )}
          </div>
        )}

        {/* Users Table */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in duration-300">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="p-4 w-12"><input type="checkbox" onChange={e => setSelectedUsers(e.target.checked ? filteredUsers.map(u => u.id) : [])} checked={selectedUsers.length > 0 && selectedUsers.length === filteredUsers.length} className="cursor-pointer" /></th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-widest">ID</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Username</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Email</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Role</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Joined On</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="p-4"><input type="checkbox" checked={selectedUsers.includes(user.id)} onChange={e => { if (e.target.checked) setSelectedUsers([...selectedUsers, user.id]); else setSelectedUsers(selectedUsers.filter(id => id !== user.id)); }} className="cursor-pointer" /></td>
                      <td className="p-4 text-sm font-medium text-gray-500">#{user.id}</td>
                      <td className="p-4 text-sm font-bold text-black">{user.username}</td>
                      <td className="p-4 text-sm text-gray-600">{user.email}</td>
                      <td className="p-4 text-sm">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${user.role === 'admin' ? 'bg-[#F57799]/10 text-[#F57799]' : 'bg-gray-100 text-gray-600'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-gray-500">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-sm">
                        {user.role !== 'admin' && (
                          <button onClick={() => handleDeleteUser(user.id)} className="text-red-400 hover:text-red-600 p-2 rounded-lg hover:bg-red-50 transition-colors" title="Delete User">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {users.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                No users found.
              </div>
            )}
          </div>
        )}

        {/* Published Invites Table */}
        {activeTab === 'published' && (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in duration-300">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="p-4 w-12"><input type="checkbox" onChange={e => setSelectedInvites(e.target.checked ? filteredInvites.map(i => i.id) : [])} checked={selectedInvites.length > 0 && selectedInvites.length === filteredInvites.length} className="cursor-pointer" /></th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-widest">ID</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-widest">URL Slug</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-widest">User</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Template Name</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Published On</th>
                    <th className="p-4 text-xs font-bold text-gray-500 uppercase tracking-widest text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvites.map(invite => (
                    <tr key={invite.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="p-4"><input type="checkbox" checked={selectedInvites.includes(invite.id)} onChange={e => { if (e.target.checked) setSelectedInvites([...selectedInvites, invite.id]); else setSelectedInvites(selectedInvites.filter(id => id !== invite.id)); }} className="cursor-pointer" /></td>
                      <td className="p-4 text-sm font-medium text-gray-500">#{invite.id}</td>
                      <td className="p-4 text-sm font-bold text-[#F57799] cursor-pointer hover:underline" onClick={() => window.open(`/invite/${invite.url_slug}`, '_blank')}>
                        /{invite.url_slug}
                      </td>
                      <td className="p-4 text-sm font-bold text-black">
                        {invite.username} <span className="text-xs font-normal text-gray-400 block">{invite.email}</span>
                      </td>
                      <td className="p-4 text-sm text-gray-600">{invite.template_name}</td>
                      <td className="p-4 text-sm text-gray-500">
                        {new Date(invite.created_at).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-sm text-right flex justify-end gap-2">
                         <button 
                            onClick={() => window.open(`/invite/${invite.url_slug}`, '_blank')}
                            className="p-2 bg-blue-50 text-blue-500 rounded-lg hover:bg-blue-100 transition-colors"
                            title="View Invite"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteInvite(invite.id)} className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors" title="Delete Invite">
                            <Trash2 className="w-4 h-4" />
                          </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {publishedInvites.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                No published invites yet.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
