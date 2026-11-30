import React, { useState, useEffect } from 'react';
import { ArrowUpRight, Sparkles, UserCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Navbar = ({ setCurrentPage, currentPage }) => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('role');
    if (token) {
      setIsLoggedIn(true);
      setRole(userRole);
    }
  }, []);

  const handleLoginClick = () => {
    if (isLoggedIn) {
      if (role === 'admin') navigate('/admin');
      else navigate('/user-dashboard'); // Fallback for normal users
    } else {
      navigate('/login');
    }
  };

  const scrollToDetails = () => {
    if (currentPage !== 'home') {
      setCurrentPage('home');
      setTimeout(() => {
        document.getElementById('the-details')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById('the-details')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToPricing = () => {
    if (currentPage !== 'home') {
      setCurrentPage('home');
      setTimeout(() => {
        document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToFAQ = () => {
    if (currentPage !== 'home') {
      setCurrentPage('home');
      setTimeout(() => {
        document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="flex items-center justify-between py-4 relative">
      {/* Left: Logo */}
      <div className="flex items-center gap-2 cursor-pointer w-1/3" onClick={() => setCurrentPage('home')}>
         <Sparkles className="w-5 h-5 text-black" />
         <span className="text-black font-bold tracking-widest text-lg uppercase hidden md:block">Celebria</span>
      </div>
      
      {/* Center: Links Pill */}
      <div className="hidden lg:flex absolute left-1/2 -translate-x-1/2 bg-black/5 px-6 py-2.5 rounded-full items-center justify-center gap-6 text-sm font-semibold text-black border border-black/10 w-max">
        <span 
          onClick={() => setCurrentPage('home')}
          className={`cursor-pointer transition-colors hover:opacity-70`}
        >
          Home
        </span>
        <span onClick={scrollToDetails} className="cursor-pointer transition-colors whitespace-nowrap hover:opacity-70">
          Choose Your Design
        </span>
        <span 
          onClick={() => setCurrentPage('collection')}
          className={`cursor-pointer transition-colors capitalize hover:opacity-70`}
        >
          Collection
        </span>
        <span onClick={scrollToPricing} className="cursor-pointer transition-colors whitespace-nowrap hover:opacity-70">
          Let's Get Started
        </span>
        <span onClick={scrollToFAQ} className="cursor-pointer transition-colors hover:opacity-70">
          Q&A
        </span>
      </div>
      
      {/* Right: Buttons */}
      <div className="flex items-center justify-end gap-3 w-1/3">
        <button 
          onClick={handleLoginClick}
          className="flex items-center gap-2 bg-black text-white px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-gray-800 transition-colors shadow-md"
        >
          {isLoggedIn ? (role === 'admin' ? 'Admin Panel' : 'Dashboard') : 'Login'}
          <UserCircle className="w-4 h-4" />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
