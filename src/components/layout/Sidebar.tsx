import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Users, 
  UserSquare2, 
  FileText, 
  Calendar, 
  BookOpen,
  LibraryBig,
  BrainCircuit,
  Settings,
  X
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const canManageUsersAndSubjects = user?.role === 'ADMIN' || user?.role === 'TEACHER';

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Students', path: '/students', icon: Users },
    ...(canManageUsersAndSubjects ? [{ name: 'Teachers', path: '/teachers', icon: UserSquare2 }] : []),
    { name: 'Attendance', path: '/attendance', icon: Calendar },
    { name: 'Grades', path: '/grades', icon: BookOpen },
    ...(canManageUsersAndSubjects ? [{ name: 'Subjects', path: '/subjects', icon: LibraryBig }] : []),
    { name: 'Analytics & AI', path: '/analytics-ai', icon: BrainCircuit },
    { name: 'Reports', path: '/reports', icon: FileText },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-primary-navy text-white transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:inset-0
      `}>
        <div className="flex items-center justify-between h-16 px-6 bg-primary-navy border-b border-white border-opacity-10">
          <span className="text-xl font-bold tracking-tight">SAAS Admin</span>
          <button onClick={onClose} className="lg:hidden text-white">
            <X size={24} />
          </button>
        </div>

        <nav className="mt-6 px-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => `
                flex items-center px-4 py-3 text-sm font-medium rounded-sm transition-colors duration-200
                ${isActive 
                  ? 'bg-primary-blue text-white' 
                  : 'text-neutral-gray-300 hover:bg-white hover:bg-opacity-10 hover:text-white'}
              `}
            >
              <item.icon className="mr-3 h-5 w-5" />
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-6 border-t border-white border-opacity-10">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-primary-blue flex items-center justify-center text-xs font-bold">
              AS
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium">Admin User</p>
              <p className="text-xs text-neutral-gray-300">admin@saas.edu</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
