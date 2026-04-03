import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Search, Bell } from 'lucide-react';
import * as animejs from 'animejs';
// @ts-ignore
const anime = animejs.default || animejs;

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [scrolled, setScrolled] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const location = useLocation();

  // Route to Title mapping
  const routeNames: Record<string, string> = {
    '/': 'Overview',
    '/students': 'Students',
    '/teachers': 'Teachers',
    '/attendance': 'Attendance',
    '/reports': 'Reports',
    '/settings': 'Settings',
  };

  const currentTitle = routeNames[location.pathname] || 'Dashboard';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Spell: Search bar expanding animation
  useEffect(() => {
    anime({
      targets: '#topbar-search',
      width: searchFocused ? 280 : 160,
      duration: 400,
      easing: 'spring(1, 80, 10, 0)'
    });
  }, [searchFocused]);

  // Click ripple effect for the whole app
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Only apply ripple to buttons or interactable cards
      if (target.closest('button') || target.classList.contains('card')) {
        const wrap = target.closest('button') || target.closest('.card');
        if (!wrap) return;
        
        const rect = wrap.getBoundingClientRect();
        const ripple = document.createElement('div');
        ripple.className = 'absolute bg-md-primary/20 rounded-full pointer-events-none transform -translate-x-1/2 -translate-y-1/2 z-50';
        ripple.style.width = '20px';
        ripple.style.height = '20px';
        ripple.style.left = `${e.clientX - rect.left}px`;
        ripple.style.top = `${e.clientY - rect.top}px`;
        
        wrap.appendChild(ripple);
        
        anime({
          targets: ripple,
          scale: [0, 15],
          opacity: [0.8, 0],
          duration: 600,
          easing: 'easeOutExpo',
          complete: () => ripple.remove()
        });
      }
    };
    
    document.addEventListener('click', handleGlobalClick);
    return () => document.removeEventListener('click', handleGlobalClick);
  }, []);

  return (
    <div className="min-h-screen bg-transparent relative flex">
      {/* 5-Layer background rendering done global index.css, just need structural container here */}
      
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 ml-[300px] flex flex-col min-h-screen relative z-10 transition-all duration-300 ease-in-out">
        
        {/* TOPBAR */}
        <header 
          className={`sticky top-0 z-30 pt-6 pb-4 px-8 transition-all duration-300 ${
            scrolled ? 'bg-md-background/80 backdrop-blur-xl border-b border-md-outline/5 shadow-sm' : 'bg-transparent'
          }`}
        >
          <div className="flex items-center justify-between">
            {/* Page Title injected gracefully */}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-md-outline/60 mb-1">
                Home <span className="mx-1">/</span> {currentTitle}
              </p>
              <h1 className="font-display text-3xl text-md-on-background capitalize">{currentTitle}</h1>
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-4">
              
              {/* Expanding Search Spell */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-md-outline z-10" />
                <input 
                  id="topbar-search"
                  type="text" 
                  placeholder={searchFocused ? "Type to search students, classes..." : "Search..."}
                  className="bg-md-surface-container rounded-full h-10 pl-10 pr-4 text-sm font-medium text-md-on-background focus:outline-none focus:ring-2 focus:ring-md-primary/50 transition-colors placeholder:text-md-outline/50 relative overflow-hidden"
                  style={{ width: '160px' }}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                />
              </div>

              {/* Notification Bell with jiggle spell on hover */}
              <button 
                className="w-10 h-10 rounded-full bg-md-surface-container flex items-center justify-center text-md-on-surface-variant hover:text-md-primary hover:bg-md-primary/10 transition-colors"
                onMouseEnter={(e) => {
                  anime({
                    targets: e.currentTarget.querySelector('svg'),
                    rotate: [0, -15, 15, -15, 15, 0],
                    duration: 500,
                    easing: 'easeInOutSine'
                  });
                }}
              >
                <Bell size={18} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-md-error rounded-full border-2 border-md-surface-container"></span>
              </button>

            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 p-8 pt-4">
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
