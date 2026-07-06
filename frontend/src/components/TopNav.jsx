import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Terminal, MoreHorizontal, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const TopNav = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const navItems = [
    { name: 'Overview', path: '/dashboard' },
    { name: 'Commits', path: '/commits' },
    { name: 'Pull Requests', path: '/pull-requests' },
    { name: 'Reports', path: '/reports' }
  ];

  const getInitial = (name) => {
    return name ? name.charAt(0).toUpperCase() : 'U';
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="flex items-center justify-between px-6 py-4 border-b-[0.5px] border-white/5 bg-transparent backdrop-blur-md sticky top-0 z-40">
      {/* Left: Logo */}
      <NavLink to="/dashboard" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
        <div className="w-6 h-6 rounded flex items-center justify-center bg-brand text-white">
          <Terminal size={14} />
        </div>
        <span className="font-display font-bold text-[20px] tracking-[-0.5px]">
          <span className="text-white">Dev </span>
          <span className="text-brand">Trackr</span>
        </span>
      </NavLink>

      {/* Center: Links */}
      <div className="flex items-center gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `text-[14px] font-medium transition-colors duration-150 px-4 py-1.5 rounded-full ${
                isActive 
                  ? 'bg-brand/20 text-brand-light' 
                  : 'text-white/40 hover:text-white/80'
              }`
            }
          >
            {item.name}
          </NavLink>
        ))}
      </div>

      {/* Right: User */}
      <div className="flex items-center gap-4">
        <a 
          href="https://github.com/Armanshekhu/-DevTrackr-AI-Developer-Productivity-Dashboard-"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 text-[13px] font-medium text-white/50 border-[0.5px] border-white/10 px-3 py-1.5 rounded-md hover:bg-white/5 hover:text-white transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>
          GitHub
        </a>
        
        <div className="flex items-center gap-3 ml-2 border-l-[0.5px] border-white/10 pl-4 relative" ref={dropdownRef}>
          <span className="text-[14px] font-medium text-white/40">{user?.name || 'Developer'}</span>
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-[14px] font-bold">
            {getInitial(user?.name)}
          </div>
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-8 h-8 rounded-md bg-[#18181b] flex items-center justify-center text-white/50 border-[0.5px] border-white/5 hover:text-white/80 transition-colors"
          >
            <MoreHorizontal size={16} />
          </button>
          
          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute right-0 top-12 w-48 bg-[#121216] border-[0.5px] border-white/10 rounded-lg shadow-xl overflow-hidden z-50 animate-fade-in">
              <div className="p-3 border-b-[0.5px] border-white/5">
                <p className="text-[13px] font-medium text-white truncate">{user?.name || 'Developer'}</p>
                <p className="text-[11px] text-white/40 truncate">{user?.email || 'user@example.com'}</p>
              </div>
              <div className="p-1">
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-[13px] text-red-400 hover:bg-white/5 rounded-md transition-colors text-left"
                >
                  <LogOut size={14} />
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default TopNav;
