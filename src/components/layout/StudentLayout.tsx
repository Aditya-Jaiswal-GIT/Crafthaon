import React, { useEffect, useState } from 'react';
import { useLocation, Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { Search, Bell, Menu } from 'lucide-react';
import anime from 'animejs';

const StudentLayout: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Route to Title mapping
  const routeNames: Record<string, string> = {
    '/student/dashboard': 'My Dashboard',
    '/student/attendance': 'Attendance Record',
    '/student/marks': 'Academic Performance',
    '/student/reports': 'Report Cards',
    '/student/timetable': 'Class Schedule',
    '/student/analytics': 'Personal Analytics',
    '/student/fees': 'Fee Payments',
    '/student/profile': 'My Profile',
  };

  const currentTitle = routeNames[location.pathname] || 'Student Portal';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Search bar expanding animation
  useEffect(() => {
    anime({
      targets: '#student-topbar-search',
      width: searchFocused ? 280 : 160,
      duration: 400,
      easing: 'spring(1, 80, 10, 0)'
    });
  }, [searchFocused]);

  return (
    <div className="min-h-screen bg-transparent relative flex flex-col lg:flex-row">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen relative z-10 transition-all duration-300 ease-in-out lg:ml-72">
        
        {/* TOPBAR */}
        <header 
          className={`sticky top-0 z-30 pt-6 pb-4 px-4 md:px-8 transition-all duration-300 ${
            scrolled ? 'bg-md-background/80 backdrop-blur-xl border-b border-md-outline/5 shadow-sm' : 'bg-transparent'
          }`}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-md-surface-container text-md-on-surface hover:bg-md-primary/10 hover:text-md-primary transition-colors"
              >
                <Menu size={24} />
              </button>
              <div className="hidden sm:block">
                <p className="font-mono text-[10px] uppercase tracking-widest text-md-outline/60 mb-1">
                  Student Portal <span className="mx-1">/</span> {currentTitle}
                </p>
                <h1 className="font-display text-2xl md:text-3xl font-bold text-md-on-background capitalize truncate max-w-[200px] md:max-w-none">{currentTitle}</h1>
              </div>
            </div>

            <div className="flex items-center gap-2 md:gap-4">
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-md-outline z-10" />
                <input 
                  id="student-topbar-search"
                  type="text" 
                  placeholder={searchFocused ? "Search marks, events..." : "Search..."}
                  className="bg-md-surface-container rounded-full h-10 pl-10 pr-4 text-sm font-medium text-md-on-background focus:outline-none focus:ring-2 focus:ring-md-primary/50 transition-all placeholder:text-md-outline/50 relative overflow-hidden"
                  style={{ width: '160px' }}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                />
              </div>

              <button className="md:hidden p-2 rounded-full bg-md-surface-container text-md-on-surface-variant">
                <Search size={20} />
              </button>

              <button 
                className="w-10 h-10 rounded-full bg-md-surface-container flex items-center justify-center text-md-on-surface-variant hover:text-md-primary hover:bg-md-primary/10 transition-all relative group"
              >
                <Bell size={18} />
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-md-secondary rounded-full border-2 border-md-surface-container shadow-sm"></span>
              </button>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 p-4 md:p-8 pt-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;
