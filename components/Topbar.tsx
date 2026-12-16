
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Bell, PlayCircle, Search, ChevronDown, Menu, Grid3x3, Settings, 
  FileText, CreditCard, Archive, ArrowRightLeft, Check,
  User, LogOut, Sun, Moon, Users, Globe, AlertCircle, Info, X
} from './Icons';
import { useTranslation } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { useTour } from '../contexts/TourContext';
import { useLogs } from '../contexts/LogsContext';
import { getTourStepsForPath } from '../constants/tourSteps';

interface TopbarProps {
  toggleSidebar: () => void;
  collapsed: boolean;
}

const Topbar: React.FC<TopbarProps> = ({ toggleSidebar, collapsed }) => {
  const { startTour } = useTour();
  const {
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    dismissNotification,
  } = useLogs();
  const location = useLocation();
  const [isAppSwitcherOpen, setIsAppSwitcherOpen] = useState(false);
  const [isTenantDropdownOpen, setIsTenantDropdownOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');
  const [currentTenant, setCurrentTenant] = useState('iomarket AG');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = (() => { try { return localStorage.getItem('theme'); } catch (e) { return null; } })();
      if (savedTheme) {
        return savedTheme === 'dark';
      }
      return true; // Default to dark mode
    }
    return true;
  });
  
  const { language, setLanguage, t } = useTranslation();
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const switcherRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      (() => { try { localStorage.setItem('theme', 'dark'); } catch (e) {} })();
    } else {
      document.documentElement.classList.remove('dark');
      (() => { try { localStorage.setItem('theme', 'light'); } catch (e) {} })();
    }
  }, [isDarkMode]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(event.target as Node)) {
        setIsAppSwitcherOpen(false);
        setIsTenantDropdownOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const visibleNotifications =
    notifFilter === 'unread' ? notifications.filter((n) => !n.read) : notifications;

  const handleDismissNotification = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    dismissNotification(id);
  };

  const apps = [
    { name: 'Invoice Workflow', icon: FileText, color: 'bg-brand-medium', iconColor: 'text-white' },
    { name: 'Purchase-to-Pay', icon: CreditCard, color: 'bg-teal-600', iconColor: 'text-white', path: '/unexpected-error' },
    { name: 'Archive', icon: Archive, color: 'bg-amber-700', iconColor: 'text-white' },
    { name: 'Compare', icon: ArrowRightLeft, color: 'bg-indigo-600', iconColor: 'text-white' },
  ];

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="h-12 bg-white dark:bg-[#0A0A0A] border-b border-gray-200 dark:border-[#262626] flex items-center justify-between px-0 sticky top-0 z-[60] text-[#161616] dark:text-white transition-colors duration-300">
      <div className="flex items-center flex-1 h-full">
        <button onClick={toggleSidebar} className="h-full w-12 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-[#1A1A1A] text-gray-600 dark:text-white border-r border-gray-200 dark:border-[#262626] transition-colors">
           <span className="sr-only">Toggle Sidebar</span>
           <Menu size={20} />
        </button>

        <div className="relative w-full max-w-lg h-full hidden md:block border-r border-gray-200 dark:border-[#262626] tour-step-search">
           <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
             <Search size={16} />
           </div>
           <input 
            type="text" 
            placeholder={t('search_resources')} 
            className="w-full h-full pl-12 pr-4 bg-white dark:bg-[#0A0A0A] text-sm text-[#161616] dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:bg-gray-50 dark:focus:bg-[#111111] transition-colors"
           />
        </div>
      </div>

      <div className="flex items-center h-full">
        <div className="hidden lg:flex items-center h-full border-l border-gray-200 dark:border-[#262626]">
           <button onClick={() => startTour(getTourStepsForPath(location.pathname))} className="h-full px-6 flex items-center gap-2 text-xs font-bold hover:bg-gray-100 dark:hover:bg-[#1A1A1A] transition-colors text-gray-600 dark:text-white">
            <PlayCircle size={14} className="text-brand-bright" />
            {t('product_tour')}
          </button>
        </div>

        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="h-full w-12 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-[#1A1A1A] border-l border-gray-200 dark:border-[#262626] transition-colors"
        >
          {isDarkMode ? <Sun size={18} className="text-white" /> : <Moon size={18} className="text-gray-600" />}
        </button>

        {/* Language Picker */}
        <div className="relative h-full" ref={langRef}>
          <div 
            onClick={() => setIsLangOpen(!isLangOpen)}
            className="h-full px-4 flex items-center gap-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-[#1A1A1A] border-l border-gray-200 dark:border-[#262626] transition-colors text-gray-600 dark:text-white"
          >
            <span className="text-xs font-bold uppercase">{language}</span>
            <ChevronDown size={12} />
          </div>

          {isLangOpen && (
            <div className="absolute top-full right-0 bg-white dark:bg-[#111111] border border-gray-200 dark:border-[#262626] shadow-lg z-[100] min-w-[150px]">
              <button 
                onClick={() => { setLanguage('en'); setIsLangOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold hover:bg-gray-100 dark:hover:bg-[#1A1A1A] text-[#161616] dark:text-white transition-colors"
              >
                English
              </button>
              <button 
                onClick={() => { setLanguage('de'); setIsLangOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-xs font-bold hover:bg-gray-100 dark:hover:bg-[#1A1A1A] text-[#161616] dark:text-white transition-colors"
              >
                Deutsch
              </button>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="relative h-full" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setIsNotificationsOpen((prev) => !prev);
              setIsLangOpen(false);
              setIsAppSwitcherOpen(false);
              setIsProfileOpen(false);
            }}
            aria-label="Notifications"
            title="Notifications"
            className={`relative h-full w-12 flex items-center justify-center border-l border-gray-200 dark:border-[#262626] hover:bg-gray-100 dark:hover:bg-[#1A1A1A] transition-colors cursor-pointer ${
              isNotificationsOpen ? 'bg-gray-100 dark:bg-[#1A1A1A]' : ''
            }`}
          >
            <Bell size={18} className="text-gray-600 dark:text-white" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 min-w-[16px] h-4 px-1 flex items-center justify-center bg-brand-medium text-white text-[9px] font-bold rounded-[3px] tabular-nums leading-none">
                {unreadCount}
              </span>
            )}
          </button>

          {isNotificationsOpen && (
            <div className="absolute top-full right-0 w-96 max-w-[calc(100vw-1rem)] bg-white dark:bg-[#111111] border border-gray-200 dark:border-[#262626] shadow-xl z-[100]">
              <div className="px-4 py-3 border-b border-gray-200 dark:border-[#262626] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-[#161616] dark:text-white">
                    Notifications
                  </span>
                  <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 tabular-nums">
                    {unreadCount} unread
                  </span>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-[11px] font-semibold text-brand-dark dark:text-[#B4C23E] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="px-4 py-2 border-b border-gray-100 dark:border-[#222222] bg-gray-50/60 dark:bg-[#141414] flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setNotifFilter('all')}
                  className={`px-3 py-1 text-[11px] font-semibold rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                    notifFilter === 'all'
                      ? 'bg-white dark:bg-[#262626] text-[#161616] dark:text-white shadow-sm'
                      : 'text-gray-500 dark:text-gray-400 hover:text-[#161616] dark:hover:text-white'
                  }`}
                >
                  All ({notifications.length})
                </button>
                <button
                  type="button"
                  onClick={() => setNotifFilter('unread')}
                  className={`px-3 py-1 text-[11px] font-semibold rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                    notifFilter === 'unread'
                      ? 'bg-white dark:bg-[#262626] text-[#161616] dark:text-white shadow-sm'
                      : 'text-gray-500 dark:text-gray-400 hover:text-[#161616] dark:hover:text-white'
                  }`}
                >
                  Unread ({unreadCount})
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto custom-scrollbar divide-y divide-gray-100 dark:divide-[#1E1E1E]">
                {visibleNotifications.length > 0 ? (
                  visibleNotifications.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        markNotificationRead(item.id);
                        setIsNotificationsOpen(false);
                        navigate(item.targetPath);
                      }}
                      className={`px-4 py-3 flex items-start gap-3 cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-[#181818] ${
                        !item.read ? 'bg-brand-medium/[0.04] dark:bg-brand-medium/[0.06]' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {item.source === 'ebill-auth' ? (
                          <FileText
                            size={15}
                            className={
                              item.status === 'success'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : item.status === 'warning'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-brand-medium dark:text-[#B4C23E]'
                            }
                          />
                        ) : item.status === 'error' ? (
                          <AlertCircle size={15} className="text-red-600 dark:text-red-400" />
                        ) : item.status === 'warning' ? (
                          <AlertCircle size={15} className="text-amber-600 dark:text-amber-400" />
                        ) : item.status === 'success' ? (
                          <Check size={15} className="text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Info size={15} className="text-brand-medium dark:text-[#B4C23E]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`text-xs truncate ${
                              !item.read
                                ? 'font-bold text-[#161616] dark:text-white'
                                : 'font-medium text-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {item.title}
                          </p>
                          <button
                            type="button"
                            onClick={(e) => handleDismissNotification(e, item.id)}
                            aria-label={`Dismiss notification: ${item.title}`}
                            className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 p-0.5 shrink-0 cursor-pointer"
                          >
                            <X size={12} />
                          </button>
                        </div>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
                          {item.description}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5 text-[10px] text-gray-400 dark:text-gray-500 tabular-nums flex-wrap">
                          <span>{item.company}</span>
                          {item.meta && (
                            <>
                              <span aria-hidden="true">/</span>
                              <span>{item.meta}</span>
                            </>
                          )}
                          <span aria-hidden="true">/</span>
                          <span>{item.timestamp}</span>
                          {!item.read && (
                            <>
                              <span aria-hidden="true">/</span>
                              <span className="font-semibold text-brand-dark dark:text-[#B4C23E]">
                                Unread
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-10 px-4 text-center">
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      {notifFilter === 'unread'
                        ? 'All notifications have been read.'
                        : 'No notifications available.'}
                    </p>
                  </div>
                )}
              </div>

              <div className="px-4 py-2.5 border-t border-gray-200 dark:border-[#262626] bg-gray-50/50 dark:bg-[#141414] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsNotificationsOpen(false);
                    navigate('/logs');
                  }}
                  className="py-1 text-xs font-semibold text-brand-dark dark:text-white hover:text-brand-medium dark:hover:text-[#B4C23E] transition-colors cursor-pointer"
                >
                  Transaction logs
                </button>
                <span className="text-gray-300 dark:text-gray-700 text-xs" aria-hidden="true">|</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsNotificationsOpen(false);
                    navigate('/settings/logs');
                  }}
                  className="py-1 text-xs font-semibold text-brand-dark dark:text-white hover:text-brand-medium dark:hover:text-[#B4C23E] transition-colors cursor-pointer"
                >
                  Settings logs
                </button>
              </div>
            </div>
          )}
        </div>

        <button 
           onClick={() => navigate('/settings/general')}
           className="h-full w-12 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-[#1A1A1A] border-l border-gray-200 dark:border-[#262626] transition-colors"
         >
           <Settings size={18} className="text-gray-600 dark:text-white" />
         </button>

        <div className="relative h-full" ref={switcherRef}>
          <button 
             onClick={() => setIsAppSwitcherOpen(!isAppSwitcherOpen)}
             className={`h-full w-12 flex items-center justify-center border-l border-gray-200 dark:border-[#262626] hover:bg-gray-100 dark:hover:bg-[#1A1A1A] transition-colors ${isAppSwitcherOpen ? 'bg-gray-100 dark:bg-[#1A1A1A]' : ''}`} 
           >
             <Grid3x3 size={18} className="text-gray-600 dark:text-white" />
           </button>

           {isAppSwitcherOpen && (
             <div className="absolute top-full right-0 w-80 bg-white dark:bg-[#111111] border border-gray-200 dark:border-[#262626] shadow-xl z-[100]">
                <div onClick={() => setIsTenantDropdownOpen(!isTenantDropdownOpen)} className="px-4 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-[#1A1A1A] cursor-pointer border-b border-gray-200 dark:border-[#262626] transition-colors">
                  <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-brand-medium flex items-center justify-center text-xs font-bold text-white">IO</div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-[#161616] dark:text-white">{currentTenant}</span>
                        <span className="text-[10px] text-gray-400">Enterprise</span>
                      </div>
                  </div>
                  <ChevronDown size={16} className="text-gray-500 dark:text-white" />
                </div>

                <div className="p-0">
                   {apps.map((app) => (
                     <button key={app.name} onClick={() => { if (app.path) { navigate(app.path); setIsAppSwitcherOpen(false); } }} className="w-full flex items-center gap-4 px-4 py-3 hover:bg-gray-50 dark:hover:bg-[#1A1A1A] border-b border-gray-200 dark:border-[#262626] last:border-0 group transition-colors">
                       <div className={`w-8 h-8 flex items-center justify-center ${app.color} text-white`}>
                          <app.icon size={16} />
                       </div>
                       <span className="text-sm font-medium text-gray-700 dark:text-gray-200 group-hover:text-brand-dark dark:group-hover:text-white">{app.name}</span>
                     </button>
                   ))}
                </div>
             </div>
           )}
        </div>

        <div className="relative h-full" ref={profileRef}>
          <div 
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className={`h-full flex items-center gap-3 px-4 cursor-pointer border-l border-gray-200 dark:border-[#262626] hover:bg-gray-100 dark:hover:bg-[#1A1A1A] transition-colors ${isProfileOpen ? 'bg-gray-100 dark:bg-[#1A1A1A]' : ''}`} 
          >
            <div className="w-6 h-6 bg-brand-bright flex items-center justify-center text-black font-bold text-[10px] rounded-full">
              {user?.name.split(' ').map(n => n[0]).join('') || 'DK'}
            </div>
            {!collapsed && <ChevronDown size={12} className="text-gray-600 dark:text-white" />}
          </div>

          {isProfileOpen && (
            <div className="absolute top-full right-0 w-64 bg-white dark:bg-[#111111] border border-gray-200 dark:border-[#262626] shadow-xl z-[100]">
              <div className="px-4 py-4 border-b border-gray-200 dark:border-[#262626]">
                <p className="text-sm font-bold text-[#161616] dark:text-white">{user?.name || 'Daniel Kohler'}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email || 'd.kohler@io-market.com'}</p>
              </div>
              <div>
                <button 
                  onClick={() => {
                    navigate('/settings/general');
                    setIsProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-[#1A1A1A] text-sm text-gray-700 dark:text-gray-200 transition-colors"
                >
                  <User size={16} />
                  {t('profile_settings')}
                </button>
                <button 
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-[#1A1A1A] text-sm text-red-600 dark:text-red-400 transition-colors"
                >
                  <LogOut size={16} />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Topbar;
