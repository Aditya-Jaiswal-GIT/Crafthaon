import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  BarChart3, 
  Users, 
  Settings, 
  GraduationCap, 
  CalendarCheck,
  LayoutDashboard,
  LogOut,
  BrainCircuit,
  BookOpen, 
  Building2, 
  CalendarRange
} from 'lucide-react';
import * as animejs from 'animejs';
// @ts-ignore
const anime = animejs.default || animejs;

const Sidebar: React.FC = () => {
  const location = useLocation();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const [activeOffset, setActiveOffset] = useState<number>(0);

  const groups = [
    {
      label: 'Overview',
      items: [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard }
      ]
    },
    {
      label: 'People',
      items: [
        { name: 'Students', path: '/students', icon: GraduationCap },
        { name: 'Teachers', path: '/teachers', icon: Users }
      ]
    },
    {
      label: 'Academics',
      items: [
        { name: 'Attendance', path: '/attendance', icon: CalendarCheck },
        { name: 'Reports', path: '/reports', icon: BarChart3 }
      ]
    },
    {
      label: 'System',
      items: [
        { name: 'Settings', path: '/settings', icon: Settings }
      ]
    }
  ];

  const psNavItems = [
    { name: 'PS Dashboard',   path: '/plansphere/dashboard',   icon: BrainCircuit },
    { name: 'Courses',        path: '/plansphere/courses',       icon: BookOpen },
    { name: 'Instructors',    path: '/plansphere/instructors',   icon: GraduationCap },
    { name: 'Classrooms',     path: '/plansphere/classrooms',    icon: Building2 },
    { name: 'Timetables',     path: '/plansphere/timetables',    icon: CalendarRange },
  ];

  // Spell: Sliding Indicator Effect
  useEffect(() => {
    // Small timeout to allow DOM layout to settle before finding offset
    setTimeout(() => {
      const activeLink = document.querySelector('nav a.active') as HTMLElement;
      if (activeLink && indicatorRef.current) {
        const offset = activeLink.offsetTop;
        setActiveOffset(offset);
        
        anime({
          targets: indicatorRef.current,
          translateY: offset,
          duration: 400,
          easing: 'spring(1, 80, 10, 0)'
        });
      }
    }, 50);
  }, [location.pathname]);

  return (
    <div ref={sidebarRef} className="fixed inset-y-0 left-0 w-72 p-4 z-40">
      <div className="bg-md-surface-container/60 backdrop-blur-2xl w-full h-full rounded-[32px] border border-white/20 shadow-xl flex flex-col overflow-hidden relative">
        
        {/* TOP SECTION */}
        <div className="p-6 flex items-center">
          <div className="w-8 h-8 rounded-xl bg-md-primary text-white flex items-center justify-center font-bold mr-3 shadow-md">
            C
          </div>
          <div>
            <h2 className="font-display text-2xl italic text-md-primary leading-none">Crafthaon</h2>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-md-outline/60 mt-1">v2.0 · Term 1</p>
          </div>
        </div>

        {/* NAV SECTION */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-4 relative mt-2">
          {/* The magical sliding indicator */}
          <div 
            ref={indicatorRef} 
            className="absolute left-4 right-4 h-11 bg-md-primary rounded-full shadow-lg shadow-md-primary/20 pointer-events-none z-0"
            style={{ top: 0, opacity: activeOffset > 0 ? 1 : 0 }} 
          />

          <nav className="relative z-10 pb-6">
            {groups.map((group) => (
              <div key={group.label} className="mb-4">
                <p className="mx-4 mt-4 mb-2 text-[9px] font-mono uppercase tracking-[0.15em] text-md-outline/40">
                  {group.label}
                </p>
                {group.items.map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    className={({ isActive }) => `
                      flex items-center px-4 h-11 mb-1 text-sm font-medium rounded-full transition-colors duration-300
                      ${isActive ? 'text-white' : 'text-md-on-surface-variant hover:text-md-on-background hover:bg-md-surface-variant/50'}
                    `}
                  >
                    <item.icon className="mr-3 h-[18px] w-[18px]" />
                    {item.name}
                  </NavLink>
                ))}
              </div>
            ))}

            <div className="mx-3 my-2 border-t border-md-outline/10" />
            <p className="px-4 text-[10px] font-bold uppercase tracking-widest text-md-outline/50 mb-1 mt-4">
              PlanSphere AI
            </p>
            <div className="space-y-1">
              {psNavItems.map((item) => (
                <NavLink key={item.name} to={item.path}
                  className={({ isActive }) => `flex items-center px-4 h-11 mb-1 text-sm font-medium rounded-full transition-all duration-300
                    ${isActive ? 'bg-md-tertiary text-white shadow-md shadow-md-tertiary/20 scale-[1.02]'
                              : 'text-md-on-surface-variant hover:text-md-on-background hover:bg-md-surface-variant/50 hover:scale-[1.02]'}`}
                >
                  <item.icon className="mr-3 h-[18px] w-[18px]" />
                  {item.name}
                </NavLink>
              ))}
            </div>
          </nav>
        </div>

        {/* BOTTOM SECTION */}
        <div className="p-4 mt-auto">
          <div className="bg-md-surface-container-high rounded-[20px] p-3 flex items-center group cursor-pointer transition-colors hover:bg-md-surface-variant">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-md-primary to-md-tertiary flex items-center justify-center text-white font-bold ring-2 ring-md-primary/20 mr-3">
              A
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-md-on-background truncate">Admin User</p>
              <p className="font-mono text-[9px] uppercase tracking-widest text-md-primary bg-md-primary/10 inline-block px-2 py-0.5 rounded-full mt-0.5">Admin</p>
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
              <LogOut className="w-4 h-4 text-md-outline hover:text-md-error" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
