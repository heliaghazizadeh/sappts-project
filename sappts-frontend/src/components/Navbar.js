import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, HelpCircle, LogOut, X } from 'lucide-react';
import { getNotifications } from '../services/api';

const Navbar = ({ user, onLogout, currentPage }) => {
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notifRef = useRef(null);
  const helpRef = useRef(null);

  useEffect(() => {
    loadNotifications();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (helpRef.current && !helpRef.current.contains(event.target)) {
        setShowHelp(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    try {
      const data = await getNotifications();
      // Filter notifications for this user
      const userNotifs = data.filter(n => n.recipient === user.id).slice(0, 5);
      setNotifications(userNotifs);
    } catch (error) {
      console.error('Error loading notifications:', error);
      setNotifications([]);
    }
  };

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  const getNavLinks = () => {
    if (user.role === 'STUDENT') {
      return [
        { name: 'Dashboard', path: '/', active: currentPage === 'dashboard' },
        { name: 'Timetable', path: '/timetable', active: currentPage === 'timetable' },
        { name: 'Gradebook', path: '/gradebook', active: currentPage === 'gradebook' },
        { name: 'Messages', path: '/messages', active: currentPage === 'messages' },
      ];
    } else if (user.role === 'INSTRUCTOR') {
      return [
        { name: 'Dashboard', path: '/', active: currentPage === 'dashboard' },
        { name: 'Grade Entry', path: '/grades', active: currentPage === 'grades' },
        { name: 'Attendance', path: '/attendance', active: currentPage === 'attendance' },
      ];
    } else if (user.role === 'ADVISOR') {
      return [
        { name: 'Dashboard', path: '/', active: currentPage === 'dashboard' },
        { name: 'Students', path: '/students', active: currentPage === 'students' },
        { name: 'Reports', path: '/reports', active: currentPage === 'reports' },
      ];
    } else if (user.role === 'ADMIN') {
      return [
        { name: 'Dashboard', path: '/', active: currentPage === 'dashboard' },
        { name: 'User Management', path: '/users', active: currentPage === 'users' },
        { name: 'Settings', path: '/settings', active: currentPage === 'settings' },
      ];
    }
    return [];
  };

  const navLinks = getNavLinks();
  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center transform rotate-45">
                <div className="w-5 h-5 bg-white rounded transform -rotate-45"></div>
              </div>
              <span className="text-xl font-bold text-gray-900">SAPPTS</span>
            </Link>

            {/* Navigation Links */}
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-sm font-medium transition-colors ${
                    link.active
                      ? 'text-blue-600'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center gap-4">
            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative"
              >
                <Bell size={20} className="text-gray-600" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
                  <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">Notifications</h3>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="p-1 hover:bg-gray-100 rounded"
                    >
                      <X size={16} className="text-gray-500" />
                    </button>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                            !notif.is_read ? 'bg-blue-50' : ''
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className={`w-2 h-2 rounded-full mt-2 ${
                              !notif.is_read ? 'bg-blue-500' : 'bg-gray-300'
                            }`}></div>
                            <div className="flex-1">
                              <p className="font-medium text-sm text-gray-900">{notif.title}</p>
                              <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
                              <p className="text-xs text-gray-400 mt-1">
                                {new Date(notif.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-gray-500">
                        <Bell size={32} className="mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No notifications</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            {/* Help Dropdown */}
            <div className="relative" ref={helpRef}>
              <button
                onClick={() => setShowHelp(!showHelp)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <HelpCircle size={20} className="text-gray-600" />
              </button>

              {showHelp && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
                  <div className="p-4 bg-gradient-to-r from-blue-500 to-purple-600">
                    <h3 className="font-semibold text-white flex items-center gap-2">
                      <HelpCircle size={20} />
                      Help & Support
                    </h3>
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="border-b border-gray-200 pb-3">
                      <h4 className="font-medium text-sm text-gray-900 mb-1">Quick Guide</h4>
                      <p className="text-xs text-gray-600">
                        View your courses, grades, and attendance from the dashboard.
                      </p>
                    </div>
                    <div className="border-b border-gray-200 pb-3">
                      <h4 className="font-medium text-sm text-gray-900 mb-1">Contact Support</h4>
                      <p className="text-xs text-gray-600">
                        Email: support@university.edu
                      </p>
                      <p className="text-xs text-gray-600">
                        Phone: +1 (555) 123-4567
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium text-sm text-gray-900 mb-1">System Info</h4>
                      <p className="text-xs text-gray-600">
                        SAPPTS v1.0 - Student Academic Progress & Participation Tracking System
                      </p>
                    </div>
                  </div>
                  <div className="p-3 bg-gray-50 border-t border-gray-200">
                    <button
                      onClick={() => setShowHelp(false)}
                      className="w-full py-2 px-4 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      Got it!
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleLogout}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut size={20} className="text-gray-600" />
            </button>
            
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold cursor-pointer">
              {user.name.charAt(0)}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
