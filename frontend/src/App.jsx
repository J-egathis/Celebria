import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TheEdit from './components/TheEdit';
import Marquee from './components/Marquee';
import Pricing from './components/Pricing';
import Testimonials from './components/Testimonials';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import CollectionPage from './components/CollectionPage';
import InvitePage from './components/InvitePage';
import LoginPage from './components/LoginPage';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import CustomizePage from './components/CustomizePage';
import PublishedInvitePage from './components/PublishedInvitePage';
import TemplateBuilder from './components/TemplateBuilder';

function MainLayout() {
  const [currentPage, setCurrentPage] = useState('home');
  const location = useLocation();

  // Reset to home view when returning to root
  React.useEffect(() => {
    if (location.pathname === '/') {
      window.scrollTo(0, 0);
    }
  }, [location.pathname]);

  return (
    <div className={`w-full min-h-screen font-sans flex flex-col bg-white text-dark`}>
      {/* Fixed Navbar */}
      <div className="fixed top-0 left-0 right-0 z-50 px-4 md:px-8 lg:px-12 py-2 bg-white/90 backdrop-blur-md border-b border-black/5 shadow-sm transition-all">
        <Navbar setCurrentPage={setCurrentPage} currentPage={currentPage} />
      </div>

      {/* Hero Section */}
      <div className={`px-4 md:px-8 lg:px-12 pt-24 ${currentPage === 'home' ? 'pb-12' : 'pb-6'}`}>
        {currentPage === 'home' && <Hero />}
      </div>
      
      {/* Main Content Area */}
      <div className="flex-1 w-full">
        {currentPage === 'home' ? (
          <>
            <div className="px-4 md:px-8 lg:px-12 py-16 w-full">
              <TheEdit setCurrentPage={setCurrentPage} />
            </div>
            <Marquee />
            <div className="px-4 md:px-8 lg:px-12 pb-8 pt-16 w-full bg-white">
              <Pricing />
              <Testimonials />
              <FAQ />
            </div>
          </>
        ) : (
          <CollectionPage />
        )}
      </div>

      {/* Footer Section */}
      <Footer setCurrentPage={setCurrentPage} currentPage={currentPage} />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />} />
        <Route path="/invite/:slug" element={<PublishedInvitePage />} />
        <Route path="/preview/:id" element={<InvitePage />} />
        <Route path="/customize/:id" element={<CustomizePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/builder/:id" element={<TemplateBuilder />} />
        <Route path="/user-dashboard" element={<UserDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
