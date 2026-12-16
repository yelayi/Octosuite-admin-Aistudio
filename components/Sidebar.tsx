
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, FileText, Building, Settings, CreditCard, 
  Users, Activity, ChevronDown, ChevronUp, ArrowLeft, User
} from './Icons';
import { BrandLogo } from './BrandLogo';
import { useTranslation } from '../contexts/LanguageContext';
import { TRANSITIONS } from '../constants/theme';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ collapsed, setCollapsed }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isSettingsMode = location.pathname.startsWith('/settings');

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <>
      <div className={`flex flex-col h-screen bg-white dark:bg-[#0A0A0A] border-r border-gray-200 dark:border-[#262626] text-[#161616] dark:text-gray-200 ${TRANSITIONS} ${collapsed ? 'w-[3.5rem]' : 'w-[17rem]'} flex-shrink-0 z-20 overflow-hidden tour-step-sidebar`}>
        
        {/* Brand Header */}
        <div 
          onClick={() => navigate('/no-access')}
          className={`h-12 flex items-center bg-white dark:bg-[#0A0A0A] border-b border-gray-200 dark:border-[#262626] cursor-pointer hover:bg-gray-50 dark:hover:bg-[#111] transition-colors ${collapsed ? 'justify-center' : 'px-5'}`}
        >
          {!collapsed ? (
             <div className="flex items-center gap-3 w-full">
               <BrandLogo type="main" size={20} />
               <span className="text-xs font-bold text-[#161616] dark:text-white">Doc Split</span>
             </div>
          ) : (
            <BrandLogo type="main" size={24} />
          )}
        </div>

        <nav className="flex-1 overflow-y-auto custom-scrollbar overflow-x-hidden py-4">
          
          {isSettingsMode && (
            <button
              onClick={() => navigate('/dashboard')}
              className={`w-full flex items-center h-10 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-[#1A1A1A] hover:text-[#161616] dark:hover:text-white transition-colors mb-4 ${collapsed ? 'justify-center' : 'px-5'}`}
            >
              <ArrowLeft size={16} className={collapsed ? '' : 'mr-3'} />
              {!collapsed && <span className="text-[10px] font-bold">{t('back')}</span>}
            </button>
          )}

          <div className="space-y-0.5">
          {!isSettingsMode ? (
            <>
              <button
                onClick={() => navigate('/dashboard')}
                className={`w-full flex items-center h-10 ${TRANSITIONS} ${collapsed ? 'justify-center px-0' : 'justify-between pl-5 pr-4'} ${
                  isActive('/dashboard') 
                    ? 'bg-gray-100 dark:bg-[#161616] font-bold text-[#161616] dark:text-white border-l-[3px] border-[#474D22]' 
                    : 'border-l-[3px] border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1A1A1A] hover:text-[#161616] dark:hover:text-white'
                }`}
              >
                <div className="flex items-center">
                  <LayoutDashboard size={20} strokeWidth={2} className={`${collapsed ? '' : 'mr-3'} ${isActive('/dashboard') ? 'text-[#474D22] dark:text-white' : ''}`} />
                  {!collapsed && <span className="text-sm font-medium">{t('dashboard')}</span>}
                </div>
              </button>

              <button
                onClick={() => navigate('/debtors/invoice')}
                className={`w-full flex items-center h-10 ${TRANSITIONS} ${collapsed ? 'justify-center px-0' : 'justify-between pl-5 pr-4'} ${
                  isActive('/debtors/invoice') 
                    ? 'bg-gray-100 dark:bg-[#161616] font-bold text-[#161616] dark:text-white border-l-[3px] border-[#474D22]' 
                    : 'border-l-[3px] border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1A1A1A] hover:text-[#161616] dark:hover:text-white'
                }`}
              >
                <div className="flex items-center">
                  <FileText size={20} strokeWidth={2} className={`${collapsed ? '' : 'mr-3'} ${isActive('/debtors/invoice') ? 'text-[#474D22] dark:text-white' : ''}`} />
                  {!collapsed && <span className="text-sm font-medium">{t('invoice')}</span>}
                </div>
              </button>

              <button
                onClick={() => navigate('/logs')}
                className={`w-full flex items-center h-10 ${TRANSITIONS} ${collapsed ? 'justify-center px-0' : 'justify-between pl-5 pr-4'} ${
                  isActive('/logs') 
                    ? 'bg-gray-100 dark:bg-[#161616] font-bold text-[#161616] dark:text-white border-l-[3px] border-[#474D22]' 
                    : 'border-l-[3px] border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1A1A1A] hover:text-[#161616] dark:hover:text-white'
                }`}
              >
                <div className="flex items-center">
                  <Activity size={20} strokeWidth={2} className={`${collapsed ? '' : 'mr-3'} ${isActive('/logs') ? 'text-[#474D22] dark:text-white' : ''}`} />
                  {!collapsed && <span className="text-sm font-medium">Logs</span>}
                </div>
              </button>

              <button
                onClick={() => navigate('/companies')}
                className={`w-full flex items-center h-10 ${TRANSITIONS} ${collapsed ? 'justify-center px-0' : 'justify-between pl-5 pr-4'} ${
                  location.pathname.startsWith('/companies')
                    ? 'bg-gray-100 dark:bg-[#161616] font-bold text-[#161616] dark:text-white border-l-[3px] border-[#474D22]' 
                    : 'border-l-[3px] border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1A1A1A] hover:text-[#161616] dark:hover:text-white'
                }`}
              >
                <div className="flex items-center">
                  <Building size={20} strokeWidth={2} className={`${collapsed ? '' : 'mr-3'} ${location.pathname.startsWith('/companies') ? 'text-[#474D22] dark:text-white' : ''}`} />
                  {!collapsed && <span className="text-sm font-medium">{t('companies')}</span>}
                </div>
              </button>
            </>
          ) : (
            <div>
              <button
                onClick={() => navigate('/settings/profile')}
                className={`w-full flex items-center h-10 ${TRANSITIONS} ${collapsed ? 'justify-center px-0' : 'justify-between pl-5 pr-4'} ${
                  isActive('/settings/profile') 
                    ? 'bg-gray-100 dark:bg-[#161616] font-bold text-[#161616] dark:text-white border-l-[3px] border-[#474D22]' 
                    : 'border-l-[3px] border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1A1A1A] hover:text-[#161616] dark:hover:text-white'
                }`}
              >
                <div className="flex items-center">
                  <User size={16} className={`mr-3 ${isActive('/settings/profile') ? 'text-[#474D22] dark:text-white' : ''}`} />
                  {!collapsed && <span className="text-sm font-medium">{t('my_profile')}</span>}
                </div>
              </button>

              <button
                onClick={() => navigate('/settings/organization')}
                className={`w-full flex items-center h-10 ${TRANSITIONS} ${collapsed ? 'justify-center px-0' : 'justify-between pl-5 pr-4'} ${
                  isActive('/settings/organization') 
                    ? 'bg-gray-100 dark:bg-[#161616] font-bold text-[#161616] dark:text-white border-l-[3px] border-[#474D22]' 
                    : 'border-l-[3px] border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1A1A1A] hover:text-[#161616] dark:hover:text-white'
                }`}
              >
                <div className="flex items-center">
                  <Building size={16} className={`mr-3 ${isActive('/settings/organization') ? 'text-[#474D22] dark:text-white' : ''}`} />
                  {!collapsed && <span className="text-sm font-medium">{t('organization_profile')}</span>}
                </div>
              </button>

              <button
                onClick={() => navigate('/settings/plans')}
                className={`w-full flex items-center h-10 ${TRANSITIONS} ${collapsed ? 'justify-center px-0' : 'justify-between pl-5 pr-4'} ${
                  isActive('/settings/plans') 
                    ? 'bg-gray-100 dark:bg-[#161616] font-bold text-[#161616] dark:text-white border-l-[3px] border-[#474D22]' 
                    : 'border-l-[3px] border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1A1A1A] hover:text-[#161616] dark:hover:text-white'
                }`}
              >
                <div className="flex items-center">
                  <CreditCard size={16} className={`mr-3 ${isActive('/settings/plans') ? 'text-[#474D22] dark:text-white' : ''}`} />
                  {!collapsed && <span className="text-sm font-medium">{t('plan_billing')}</span>}
                </div>
              </button>

              <button
                onClick={() => navigate('/settings/logs')}
                className={`w-full flex items-center h-10 ${TRANSITIONS} ${collapsed ? 'justify-center px-0' : 'justify-between pl-5 pr-4'} ${
                  isActive('/settings/logs') 
                    ? 'bg-gray-100 dark:bg-[#161616] font-bold text-[#161616] dark:text-white border-l-[3px] border-[#474D22]' 
                    : 'border-l-[3px] border-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-[#1A1A1A] hover:text-[#161616] dark:hover:text-white'
                }`}
              >
                <div className="flex items-center">
                  <Activity size={16} className={`mr-3 ${isActive('/settings/logs') ? 'text-[#474D22] dark:text-white' : ''}`} />
                  {!collapsed && <span className="text-sm font-medium">Logs</span>}
                </div>
              </button>
            </div>
          )}
          </div>
        </nav>

        {/* Footer / Version */}
        <div className={`h-12 border-t border-gray-200 dark:border-[#262626] bg-white dark:bg-[#0A0A0A] flex items-center justify-center px-4`}>
          <span className="text-[10px] text-gray-500 dark:text-gray-500 font-bold whitespace-nowrap text-center">
            {collapsed ? 'iomarket' : 'Powered by iomarket'}
          </span>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
