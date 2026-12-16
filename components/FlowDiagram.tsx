
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Upload, Filter, X, ChevronDown, Check, Mail, Zap, Archive, AlertCircle, Calendar, Search, Info, Globe, Printer } from './Icons';
import { Period, ChannelType } from '../types';
import { useTranslation } from '../contexts/LanguageContext';
import { TRANSITIONS } from '../constants/theme';

interface SourceNodeProps {
  tooltipPos?: 'top' | 'bottom';
  label: string;
  icon: React.ReactNode;
  totalValue: string;
  effectiveValue: string;
  effectiveLabel?: string;
  breakdown?: { label: string, value: string }[];
  errorValue?: string;
  fallbackValue?: string;
  tooltip?: string;
}

const SourceNode: React.FC<SourceNodeProps> = ({ label, icon, totalValue, effectiveValue, effectiveLabel = 'Effective', breakdown, errorValue, fallbackValue, tooltip }) => {
  const isNegative = effectiveLabel.toLowerCase() === 'rejected' || effectiveLabel.toLowerCase() === 'failed';
  const isPending = effectiveLabel.toLowerCase() === 'pending';
  
  const textColorClass = isNegative ? 'text-red-500' : isPending ? 'text-yellow-500' : 'text-brand-medium';
  const valueColorClass = isNegative ? 'text-red-500' : isPending ? 'text-yellow-500' : 'text-brand-dark dark:text-white';
  
  return (
    <div className="bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#333] p-4 w-[280px] hover:border-brand-medium hover:-translate-y-1 hover:shadow-lg transition-all duration-300 relative z-20 hover:z-[130] group rounded-lg shadow-sm flex flex-col gap-3">
      {tooltip && (
        <div className="absolute top-[calc(100%+12px)] left-1/2 -translate-x-1/2 w-max max-w-[280px] bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#333] p-4 rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] opacity-0 group-hover:opacity-100 group-hover:translate-y-1 transition-all duration-300 z-[120] pointer-events-none text-left flex flex-col gap-2.5">
          <div className="flex items-center gap-2 mb-0.5">
            <div className="w-6 h-6 rounded-md bg-gray-50 dark:bg-[#262626] border border-gray-100 dark:border-[#333] flex items-center justify-center text-brand-medium shrink-0">
              <Info size={12} />
            </div>
            <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300 drop-shadow-sm">{label}</span>
          </div>
          <p className="text-[#161616] dark:text-gray-400 text-xs leading-relaxed">{tooltip}</p>
          <div className="absolute top-[-5px] left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-white dark:bg-[#1A1A1A] border-t border-l border-gray-200 dark:border-[#333] rotate-45"></div>
        </div>
      )}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gray-50 dark:bg-[#262626] flex items-center justify-center text-brand-medium group-hover:bg-brand-medium group-hover:text-white transition-colors shrink-0">
          {icon}
        </div>
        <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 leading-tight">{label}</p>
      </div>
      
      <div className="grid grid-cols-2 gap-4 border-t border-gray-100 dark:border-[#333] pt-3">
         <div className="flex flex-col">
            <p className="text-[9px] text-gray-400 font-bold mb-1">Incoming files</p>
            <p className="text-lg font-medium text-brand-dark dark:text-white leading-none mb-2">{totalValue}</p>
            {breakdown && breakdown.length > 0 && (
               <div className="flex flex-col gap-1 mt-auto">
                 {breakdown.map((item, idx) => (
                   <div key={idx} className="flex items-center justify-between bg-gray-50 dark:bg-[#262626] px-1.5 py-1 rounded">
                     <span className="text-[9px] font-bold text-gray-500 dark:text-gray-400">{item.label}</span>
                     <span className="text-[10px] font-bold text-brand-dark dark:text-white leading-none">{item.value}</span>
                   </div>
                 ))}
               </div>
            )}
         </div>
         <div className="border-l border-gray-100 dark:border-[#333] pl-4 flex flex-col">
            <p className={`text-[9px] font-bold mb-1 ${textColorClass}`}>{effectiveLabel}</p>
            <p className={`text-lg font-medium leading-none mb-2 ${valueColorClass}`}>{effectiveValue}</p>
            {(errorValue || fallbackValue) && (
               <div className="flex flex-col gap-1 mt-auto">
                 {errorValue && (
                   <div className="flex items-center justify-between bg-red-50 dark:bg-red-900/10 px-1.5 py-1 rounded border border-red-100 dark:border-red-900/20">
                     <span className="text-[9px] font-bold text-red-600 dark:text-red-400">Errors</span>
                     <span className="text-[10px] font-bold text-red-600 dark:text-red-400 leading-none">{errorValue}</span>
                   </div>
                 )}
                 {fallbackValue && (
                   <div className="flex items-center justify-between bg-orange-50 dark:bg-orange-900/10 px-1.5 py-1 rounded border border-orange-100 dark:border-orange-900/20">
                     <span className="text-[9px] font-bold text-orange-600 dark:text-orange-400">Fallback</span>
                     <span className="text-[10px] font-bold text-orange-600 dark:text-orange-400 leading-none">{fallbackValue}</span>
                   </div>
                 )}
               </div>
            )}
         </div>
      </div>
      
      {/* Dot for connection on the right */}
      <div className="absolute right-[-5px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-white border-2 border-brand-medium rounded-full z-30 hidden lg:block" />
    </div>
  );
};

interface InboundNodeProps {
  incomingValue: string;
  incomingErrorValue?: string;
  incomingFallbackValue?: string;
  inProgressValue?: string;
  outgoingValue: string;
  outgoingErrorValue?: string;
  outgoingFallbackValue?: string;
  incomingErrorRate?: string;
  outgoingErrorRate?: string;
  effectiveLabel?: string;
  tooltip?: string;
}

const InboundNode: React.FC<InboundNodeProps> = ({ 
  incomingValue, 
  incomingErrorValue,
  incomingFallbackValue,
  inProgressValue, 
  outgoingValue, 
  outgoingErrorValue,
  outgoingFallbackValue,
  incomingErrorRate, 
  outgoingErrorRate, 
  effectiveLabel = 'Effective Count',
  tooltip
}) => {
  const { t } = useTranslation();
  const isNegative = effectiveLabel.toLowerCase() === 'rejected count' || effectiveLabel.toLowerCase() === 'failed count' || effectiveLabel.toLowerCase() === 'rejected' || effectiveLabel.toLowerCase() === 'failed';
  const isPending = effectiveLabel.toLowerCase() === 'pending count' || effectiveLabel.toLowerCase() === 'pending';
  
  const dotColorClass = isNegative ? 'bg-red-500' : isPending ? 'bg-yellow-500' : 'bg-green-500';
  const textColorClass = isNegative ? 'text-red-500' : isPending ? 'text-yellow-600 dark:text-yellow-500' : 'text-gray-500 dark:text-gray-400';
  const valueColorClass = isNegative ? 'text-red-500' : isPending ? 'text-yellow-600 dark:text-yellow-500' : 'text-brand-dark dark:text-white';
  
  return (
    <div className="flex flex-col items-center gap-4 relative group z-20 hover:z-[130]">
      {tooltip && (
        <div className="absolute bottom-[calc(100%+12px)] left-1/2 -translate-x-1/2 w-max max-w-[280px] bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#333] p-4 rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 transition-all duration-300 z-[120] pointer-events-none text-left flex flex-col gap-2.5">
          <div className="flex items-center gap-2 mb-0.5">
            <div className="w-6 h-6 rounded-md bg-gray-50 dark:bg-[#262626] border border-gray-100 dark:border-[#333] flex items-center justify-center text-brand-medium shrink-0">
              <Info size={12} />
            </div>
            <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300 drop-shadow-sm">Process Engine</span>
          </div>
          <p className="text-[#161616] dark:text-gray-400 text-xs leading-relaxed">{tooltip}</p>
          <div className="absolute bottom-[-5px] left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-white dark:bg-[#1A1A1A] border-b border-r border-gray-200 dark:border-[#333] rotate-45"></div>
        </div>
      )}
       {/* Connection Dots - Centered vertically relative to the boxes */}
      <div className="absolute left-[-5px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-white border-2 border-brand-medium rounded-full z-30 hidden lg:block" />
      <div className="absolute right-[-5px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-white border-2 border-brand-medium rounded-full z-30 hidden lg:block" />

      {/* Unified Split Box Container */}
      <div className="bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#333] rounded-lg flex hover:border-brand-medium hover:-translate-y-1 hover:shadow-lg transition-all duration-300 shadow-sm overflow-hidden">
        
        {/* Left Section: Intake */}
        <div className="w-[180px] p-4 flex flex-col justify-start relative">
           <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 rounded-full bg-brand-medium" />
              <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400">Intake Volume</p>
           </div>
           <div className="flex flex-col justify-start">
              <div className="flex items-baseline justify-between mb-1">
                <p className="text-2xl font-medium tracking-tight text-brand-dark dark:text-white leading-none">{incomingValue}</p>
                {incomingErrorRate && (
                    <div className="flex items-center gap-1 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/10 px-1.5 py-0.5 rounded-[4px] border border-red-100 dark:border-red-900/20">
                        <AlertCircle size={8} strokeWidth={3} />
                        <span className="text-[8px] font-bold">{incomingErrorRate}</span>
                    </div>
                )}
              </div>
              <p className={`text-[9px] text-gray-400 font-bold ${(incomingErrorValue || incomingFallbackValue) ? 'mb-3' : ''}`}>Raw input</p>
              
              {(incomingErrorValue || incomingFallbackValue) && (
                 <div className="flex flex-col gap-1">
                   {incomingErrorValue && (
                     <div className="flex items-center justify-between bg-red-50 dark:bg-red-900/10 px-1.5 py-1 rounded border border-red-100 dark:border-red-900/20">
                       <span className="text-[9px] font-bold text-red-600 dark:text-red-400">Errors</span>
                       <span className="text-[10px] font-bold text-red-600 dark:text-red-400 leading-none">{incomingErrorValue}</span>
                     </div>
                   )}
                   {incomingFallbackValue && (
                     <div className="flex items-center justify-between bg-orange-50 dark:bg-orange-900/10 px-1.5 py-1 rounded border border-orange-100 dark:border-orange-900/20">
                       <span className="text-[9px] font-bold text-orange-600 dark:text-orange-400">Fallback</span>
                       <span className="text-[10px] font-bold text-orange-600 dark:text-orange-400 leading-none">{incomingFallbackValue}</span>
                     </div>
                   )}
                 </div>
              )}
           </div>
        </div>

        {/* Vertical Divider */}
        <div className="w-px bg-gray-100 dark:bg-[#333]"></div>

        {/* Middle Section: In Progress (Optional) */}
        {inProgressValue !== undefined && (
          <>
            <div className="w-[180px] p-4 flex flex-col justify-start relative">
               <div className="flex items-center gap-2 mb-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                  <p className="text-[10px] font-bold text-yellow-600 dark:text-yellow-500">In Progress</p>
               </div>
               <div className="flex flex-col justify-start">
                  <div className="flex items-baseline justify-between mb-1">
                    <p className="text-2xl font-medium tracking-tight text-brand-dark dark:text-white leading-none">{inProgressValue}</p>
                  </div>
                  <p className="text-[9px] text-gray-400 font-bold">Processing count</p>
               </div>
            </div>
            
            {/* Vertical Divider */}
            <div className="w-px bg-gray-100 dark:bg-[#333]"></div>
          </>
        )}

        {/* Right Section: Effective Counting */}
        <div className="w-[180px] p-4 flex flex-col justify-start relative">
           <div className="flex items-center gap-2 mb-3">
              <div className={`w-1.5 h-1.5 rounded-full ${dotColorClass}`} />
              <p className={`text-[10px] font-bold ${textColorClass}`}>{effectiveLabel}</p>
           </div>
           <div className="flex flex-col justify-start">
              <div className="flex items-baseline justify-between mb-1">
                <p className={`text-2xl font-medium tracking-tight leading-none ${valueColorClass}`}>{outgoingValue}</p>
                {outgoingErrorRate && (
                    <div className="flex items-center gap-1 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/10 px-1.5 py-0.5 rounded-[4px] border border-red-100 dark:border-red-900/20">
                        <AlertCircle size={8} strokeWidth={3} />
                        <span className="text-[8px] font-bold">{outgoingErrorRate}</span>
                    </div>
                )}
              </div>
              <p className={`text-[9px] text-gray-400 font-bold ${(outgoingErrorValue || outgoingFallbackValue) ? 'mb-3' : ''}`}>Net processed</p>
              
              {(outgoingErrorValue || outgoingFallbackValue) && (
                 <div className="flex flex-col gap-1">
                   {outgoingErrorValue && (
                     <div className="flex items-center justify-between bg-red-50 dark:bg-red-900/10 px-1.5 py-1 rounded border border-red-100 dark:border-red-900/20">
                       <span className="text-[9px] font-bold text-red-600 dark:text-red-400">Errors</span>
                       <span className="text-[10px] font-bold text-red-600 dark:text-red-400 leading-none">{outgoingErrorValue}</span>
                     </div>
                   )}
                   {outgoingFallbackValue && (
                     <div className="flex items-center justify-between bg-orange-50 dark:bg-orange-900/10 px-1.5 py-1 rounded border border-orange-100 dark:border-orange-900/20">
                       <span className="text-[9px] font-bold text-orange-600 dark:text-orange-400">Fallback</span>
                       <span className="text-[10px] font-bold text-orange-600 dark:text-orange-400 leading-none">{outgoingFallbackValue}</span>
                     </div>
                   )}
                 </div>
              )}
           </div>
        </div>

      </div>

      <div className="flex items-center gap-2 bg-green-50 dark:bg-green-900/10 px-3 py-1.5 rounded-full border border-green-100 dark:border-green-900/20">
           <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
           <span className="text-[9px] font-bold text-green-700 dark:text-green-400">{t('ready_to_route')}</span>
      </div>
    </div>
  );
};

interface OutboundNodeProps {
  tooltipPos?: 'top' | 'bottom';
  label: string;
  icon?: React.ReactNode;
  totalValue: string;
  effectiveValue: string;
  effectiveLabel?: string;
  statusColor?: string;
  fallbackValue?: string;
  errorValue?: string;
  tooltip?: string;
}

const OutboundNode: React.FC<OutboundNodeProps> = ({ label, icon, totalValue, effectiveValue, effectiveLabel = 'Effective', statusColor = '#71CFC4', fallbackValue, errorValue, tooltip, tooltipPos = 'top' }) => {
  const isNegative = effectiveLabel.toLowerCase() === 'rejected' || effectiveLabel.toLowerCase() === 'failed';
  const isPending = effectiveLabel.toLowerCase() === 'pending';
  
  const textColorClass = isNegative ? 'text-red-500' : isPending ? 'text-yellow-600 dark:text-yellow-500' : 'text-brand-medium';
  const valueColorClass = isNegative ? 'text-red-500' : isPending ? 'text-yellow-600 dark:text-yellow-500' : 'text-brand-dark dark:text-white';
  
  return (
    <div className="bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#333] p-4 w-[280px] hover:border-brand-medium hover:-translate-y-1 hover:shadow-lg transition-all duration-300 relative group z-20 hover:z-[130] rounded-lg shadow-sm flex flex-col gap-3">
      {tooltip && (
        <div className="absolute bottom-[calc(100%+12px)] left-1/2 -translate-x-1/2 w-max max-w-[280px] bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#333] p-4 rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 transition-all duration-300 z-[120] pointer-events-none text-left flex flex-col gap-2.5">
          <div className="flex items-center gap-2 mb-0.5">
            <div className="w-6 h-6 rounded-md bg-gray-50 dark:bg-[#262626] border border-gray-100 dark:border-[#333] flex items-center justify-center text-brand-medium shrink-0">
              <Info size={12} />
            </div>
            <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300 drop-shadow-sm">{label}</span>
          </div>
          <p className="text-[#161616] dark:text-gray-400 text-xs leading-relaxed">{tooltip}</p>
          <div className="absolute bottom-[-5px] left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-white dark:bg-[#1A1A1A] border-b border-r border-gray-200 dark:border-[#333] rotate-45"></div>
        </div>
      )}
      <div className="absolute left-[-5px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-white border-2 border-brand-medium rounded-full z-30 hidden lg:block" />
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="w-8 h-8 rounded-full bg-gray-50 dark:bg-[#262626] flex items-center justify-center text-brand-medium group-hover:bg-brand-medium group-hover:text-white transition-colors shrink-0">
              {icon}
            </div>
          )}
          <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{label}</p>
        </div>
        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusColor }}></div>
      </div>
      
      <div className="flex flex-col gap-3 border-t border-gray-100 dark:border-[#333] pt-3">
         <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
               <p className="text-[9px] text-gray-400 font-bold mb-1">Total</p>
               <p className="text-lg font-medium text-brand-dark dark:text-white leading-none">{totalValue}</p>
            </div>
            <div className="border-l border-gray-100 dark:border-[#333] pl-4 flex flex-col">
               <p className={`text-[9px] font-bold mb-1 ${textColorClass}`}>{effectiveLabel}</p>
               <p className={`text-lg font-medium leading-none ${valueColorClass}`}>{effectiveValue}</p>
            </div>
         </div>
         {(errorValue || fallbackValue) && (
            <div className="flex items-center gap-2 mt-1">
              {errorValue && (
                <div className="flex-1 flex items-center justify-between bg-red-50 dark:bg-red-900/10 px-2 py-1.5 rounded border border-red-100 dark:border-red-900/20">
                  <span className="text-[8px] font-bold text-red-600 dark:text-red-400">Errors</span>
                  <span className="text-[10px] font-bold text-red-600 dark:text-red-400 leading-none">{errorValue}</span>
                </div>
              )}
              {fallbackValue && (
                <div className="flex-1 flex items-center justify-between bg-orange-50 dark:bg-orange-900/10 px-2 py-1.5 rounded border border-orange-100 dark:border-orange-900/20">
                  <span className="text-[8px] font-bold text-orange-600 dark:text-orange-400">Fallback</span>
                  <span className="text-[10px] font-bold text-orange-600 dark:text-orange-400 leading-none">{fallbackValue}</span>
                </div>
              )}
            </div>
         )}
      </div>
    </div>
  );
};

const Dropdown: React.FC<{ 
  label: string; 
  value: string; 
  options: string[]; 
  onSelect: (val: string) => void; 
  className?: string; 
  searchable?: boolean;
}> = ({ label, value, options, onSelect, className, searchable }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchable) {
        setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isOpen, searchable]);

  const filteredOptions = searchable 
    ? options.filter(opt => opt.toLowerCase().includes(searchTerm.toLowerCase()))
    : options;

  return (
    <div className={`flex flex-col gap-1.5 flex-1 min-w-[200px] relative ${className}`} ref={dropdownRef}>
      <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{label}</label>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between border px-4 h-10 text-sm font-medium text-[#161616] dark:text-white ${TRANSITIONS} cursor-pointer bg-white dark:bg-[#262626] rounded-[6px] ${
          isOpen 
            ? 'border-[#474D22] ring-1 ring-[#474D22]' 
            : 'border-gray-200 hover:border-gray-300 dark:border-gray-700'
        }`}
      >
        <span className="truncate">{value}</span>
        <ChevronDown size={16} className={`text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </div>
      
      {isOpen && (
        <div className="absolute top-full left-0 right-0 bg-white dark:bg-[#262626] shadow-lg z-[100] border border-gray-200 dark:border-gray-700 mt-1 rounded-[6px] overflow-hidden">
          {searchable && (
            <div className="p-2 border-b border-gray-100 dark:border-[#333]">
                <div className="flex items-center bg-gray-50 dark:bg-[#1A1A1A] rounded-[4px] px-2 h-8 border border-transparent focus-within:border-brand-medium transition-colors">
                    <Search size={14} className="text-gray-400 mr-2" />
                    <input
                        ref={searchInputRef}
                        type="text"
                        className="bg-transparent border-none outline-none text-xs w-full text-[#161616] dark:text-white placeholder-gray-400"
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onClick={(e) => e.stopPropagation()} 
                    />
                </div>
            </div>
          )}
          <div className="max-h-60 overflow-y-auto custom-scrollbar">
            {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                <div
                    key={option}
                    onClick={() => {
                        onSelect(option);
                        setIsOpen(false);
                        setSearchTerm('');
                    }}
                    className={`px-4 h-10 flex items-center text-sm cursor-pointer hover:bg-gray-50 dark:hover:bg-[#353535] ${
                        value === option 
                        ? 'bg-[#F4F4F4] dark:bg-[#353535] text-[#474D22] dark:text-white font-bold' 
                        : 'text-gray-600 dark:text-gray-300'
                    }`}
                >
                    {option}
                </div>
                ))
            ) : (
                <div className="px-4 h-10 flex items-center text-xs text-gray-400 italic">No matches found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const DateRangeSelector: React.FC<{ 
  label: string; 
  value: string; 
  onSelect: (val: string) => void; 
  className?: string; 
}> = ({ label, value, onSelect, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const presets = [
    'Last 1 Hour',
    'Last 2 Hours',
    'Last 3 Hours',
    'Today',
    'Last 3 Days',
    'Last 7 Days', 
    'Last 30 Days', 
    'This Month', 
    'Last Month', 
    'Year to Date'
  ];

  return (
    <div className={`flex flex-col gap-1.5 flex-[1.5] min-w-[200px] relative ${className}`} ref={wrapperRef}>
      <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{label}</label>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between border px-4 h-10 text-sm font-medium text-[#161616] dark:text-white ${TRANSITIONS} cursor-pointer bg-white dark:bg-[#262626] rounded-[6px] ${
          isOpen 
            ? 'border-[#474D22] ring-1 ring-[#474D22]' 
            : 'border-gray-200 hover:border-gray-300 dark:border-gray-700'
        }`}
      >
        <div className="flex items-center gap-2 truncate">
           <Calendar size={16} className="text-gray-500" />
           <span>{value}</span>
        </div>
        <ChevronDown size={16} className={`text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </div>
      
      {isOpen && (
        <div className="absolute top-full left-0 right-0 bg-white dark:bg-[#262626] shadow-lg z-[100] border border-gray-200 dark:border-gray-700 mt-1 rounded-[6px] overflow-hidden p-2 min-w-[280px]">
           <div className="text-[10px] font-bold text-gray-400 px-2 py-2">Presets</div>
           <div className="grid grid-cols-2 gap-1">
             {presets.map(p => (
               <div 
                 key={p} 
                 onClick={() => { onSelect(p); setIsOpen(false); }}
                 className={`px-3 py-2 text-sm rounded-[4px] cursor-pointer hover:bg-gray-50 dark:hover:bg-[#353535] ${value === p ? 'bg-[#F4F4F4] dark:bg-[#353535] font-bold text-[#474D22] dark:text-white' : 'text-gray-600 dark:text-gray-300'}`}
               >
                 {p}
               </div>
             ))}
           </div>
           <div className="border-t border-gray-100 dark:border-[#393939] my-2"></div>
           <div className="text-[10px] font-bold text-gray-400 px-2 py-2">Custom Range</div>
           <div className="px-2 pb-2 space-y-3">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] text-gray-400 font-bold">From</label>
                <input type="datetime-local" className="w-full text-xs p-1.5 border border-gray-200 dark:border-gray-700 rounded bg-transparent dark:text-white dark:[color-scheme:dark]" />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[9px] text-gray-400 font-bold">To</label>
                <input type="datetime-local" className="w-full text-xs p-1.5 border border-gray-200 dark:border-gray-700 rounded bg-transparent dark:text-white dark:[color-scheme:dark]" />
              </div>
              <button 
                onClick={() => { onSelect('Custom Range'); setIsOpen(false); }}
                className="w-full bg-[#474D22] text-white text-xs font-bold py-2 rounded hover:bg-[#3A3F1C] transition-colors mt-1"
              >
                Apply
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

interface FlowDiagramProps {
  period?: Period | 'Custom';
  onPeriodChange?: (p: Period | 'Custom') => void;
  customNodes?: { label: string; value: string }[];
  customIngestionValue?: string;
  filters?: {
    company: string;
    view: 'debitor' | 'creditor';
    channelFilters?: {
      enabled: string[];
      statusByChannel: Record<string, string>;
    };
    dateRange?: string;
  };
  onFilterChange?: {
    setCompany: (v: string) => void;
    setView: (v: 'debitor' | 'creditor') => void;
    setChannelFilters?: (v: { enabled: string[]; statusByChannel: Record<string, string> }) => void;
    setDateRange?: (v: string) => void;
  };
}

const FlowDiagram: React.FC<FlowDiagramProps> = ({ 
  period = 'Day', 
  customNodes, 
  customIngestionValue,
  filters,
  onFilterChange
}) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [localChannel, setLocalChannel] = useState<string>('All');
  const [localStatus, setLocalStatus] = useState<string>('All');
  const filterRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  useEffect(() => {
    if (isFilterOpen && filters?.channelFilters) {
      if (filters.channelFilters.enabled.length === 1) {
        const c = filters.channelFilters.enabled[0];
        setLocalChannel(c);
        setLocalStatus(filters.channelFilters.statusByChannel[c] || 'All');
      } else {
        setLocalChannel('All');
        setLocalStatus('All');
      }
    }
  }, [isFilterOpen, filters]);

  const handleApplyFilters = () => {
    if (!onFilterChange?.setChannelFilters) return;
    if (localChannel === 'All') {
      onFilterChange.setChannelFilters({
        enabled: ['Ebill', 'Email', 'Print'],
        statusByChannel: { Ebill: 'All', Email: 'All', Print: 'All' }
      });
    } else {
      onFilterChange.setChannelFilters({
        enabled: [localChannel],
        statusByChannel: { [localChannel]: localStatus }
      });
    }
    setIsFilterOpen(false);
  };


  const getMultiplier = () => {
    switch (period) {
      case '1h': return 1;
      case '4h': return 3.5;
      case 'Day': return 12;
      case 'Week': return 70;
      case 'Month': return 300;
      case 'Year': return 3600;
      case 'Custom': return 15;
      default: return 12;
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    if (isFilterOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isFilterOpen]);

  const m = getMultiplier();
  const formatVal = (n: number) => Math.floor(n * m).toLocaleString().replace(/,/g, '.');

  const baseNodes = customNodes || [
    { label: 'Ebill network', value: formatVal(241), color: '#38BDF8' },
    { label: 'Digital email', value: formatVal(46), color: '#67E8F9' },
    { label: 'Physical print', value: formatVal(20), color: '#A5B4FC' }
  ];

  const nodesMap: Record<string, string> = {
    'Ebill': 'Ebill network',
    'Email': 'Digital email',
    'Print': 'Physical print'
  };

  const nodesToRender = baseNodes.filter(node => {
     if (!filters?.channelFilters) return true;
     const enabledLabels = filters.channelFilters.enabled.map(ch => nodesMap[ch]);
     return enabledLabels.includes(node.label);
  });

  // Calculate Outgoing and Errors
  const { outgoingTotal, nodesWithMetrics, outgoingErrorRate, totalOutgoingErrors, totalOutgoingFallbacks } = useMemo(() => {
    const withMetrics = nodesToRender.map(node => {
        const totalVal = parseInt(node.value.replace(/\./g, '')) || 0;
        
        let effectiveVal = totalVal;
        let fallbackVal = 0;
        let errorVal = 0;

        if (node.label === 'Physical print') {
             errorVal = Math.floor(totalVal * 0.012) + (totalVal % 3) + 1;
             fallbackVal = Math.floor(totalVal * 0.005) + (totalVal % 2) + 1;
             effectiveVal = totalVal - errorVal - fallbackVal;
        } else {
             fallbackVal = Math.floor(totalVal * 0.008) + (totalVal % 2) + 1;
             errorVal = Math.floor(totalVal * 0.004) + (totalVal % 3) + 1;
             effectiveVal = totalVal - fallbackVal - errorVal;
        }
        
        return { 
            ...node, 
            totalValue: node.value, 
            effectiveValue: effectiveVal.toLocaleString().replace(/,/g, '.'),
            fallbackValue: fallbackVal > 0 ? fallbackVal.toLocaleString().replace(/,/g, '.') : undefined,
            errorValue: errorVal > 0 ? errorVal.toLocaleString().replace(/,/g, '.') : undefined
        };
    });

    const totalOut = withMetrics.reduce((acc, curr) => {
        return acc + (parseInt(curr.effectiveValue.replace(/\./g, '')) || 0);
    }, 0);
    
    const totalOutgoingErrors = withMetrics.reduce((acc, curr) => {
        return acc + (curr.errorValue ? parseInt(curr.errorValue.replace(/\./g, '')) || 0 : 0);
    }, 0);
    
    const totalOutgoingFallbacks = withMetrics.reduce((acc, curr) => {
        return acc + (curr.fallbackValue ? parseInt(curr.fallbackValue.replace(/\./g, '')) || 0 : 0);
    }, 0);

    // Error rate calculation for central node
    const totalAttempted = withMetrics.reduce((acc, curr) => acc + (parseInt(curr.totalValue.replace(/\./g, '')) || 0), 0);
    const totalErrors = totalAttempted - totalOut;
    const rate = totalAttempted > 0 ? (totalErrors / totalAttempted * 100).toFixed(1) + '%' : '0%';

    return { 
        outgoingTotal: totalOut.toLocaleString().replace(/,/g, '.'),
        nodesWithMetrics: withMetrics,
        outgoingErrorRate: rate,
        totalOutgoingErrors,
        totalOutgoingFallbacks
    };
  }, [nodesToRender]);

  const ingestionVal = customIngestionValue || formatVal(833);

  // Derive inbound values based on total roughly
  const totalNum = parseInt(ingestionVal.replace(/\./g, '').replace(/,/g, '')) || 833;
  const inboundSftpVal = Math.floor(totalNum * 0.45);
  const inboundEmailVal = Math.floor(totalNum * 0.35);
  const inboundApiVal = Math.floor(totalNum * 0.20);

  // Pseudo-random errors for inbound sources (Total Incoming = Effective + Errors)
  const errSftp = Math.floor(inboundSftpVal * 0.008) + 14; 
  const errEmail = Math.floor(inboundEmailVal * 0.015) + 21;
  const errApi = Math.floor(inboundApiVal * 0.002) + 1;

  const sftpMetrics = {
      effective: inboundSftpVal.toLocaleString().replace(/,/g, '.'),
      total: (inboundSftpVal + errSftp).toLocaleString().replace(/,/g, '.')
  };
  
  const emailMetrics = {
      effective: inboundEmailVal.toLocaleString().replace(/,/g, '.'),
      total: (inboundEmailVal + errEmail).toLocaleString().replace(/,/g, '.')
  };

  const apiMetrics = {
      effective: inboundApiVal.toLocaleString().replace(/,/g, '.'),
      total: (inboundApiVal + errApi).toLocaleString().replace(/,/g, '.')
  };

  return (
    <div className="w-full bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#393939] rounded-[6px] overflow-visible">
      
      {/* Integrated Filter Bar */}
      {filters && onFilterChange && (
        <div className="p-8 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616]">
          <div className="flex flex-wrap items-end gap-6">
            <Dropdown 
              label={t('company')} 
              value={filters.company} 
              options={['OctoSuite Enterprise', 'Global Admin', 'Partner Hub LLC']} 
              onSelect={onFilterChange.setCompany} 
              className="flex-[2] min-w-[240px]" 
              searchable={true}
            />
            
            {/* New Date Range Selector */}
            {filters.dateRange && onFilterChange.setDateRange && (
              <DateRangeSelector
                label="Date range"
                value={filters.dateRange}
                onSelect={onFilterChange.setDateRange}
              />
            )}

            <div className="flex flex-col gap-1.5 relative" ref={filterRef}>
              <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{t('advanced_filter')}</label>
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className={`flex items-center gap-2 h-10 px-4 border text-sm font-medium transition-colors rounded-[6px] ${
                  isFilterOpen 
                    ? 'bg-brand-medium text-white border-brand-medium' 
                    : 'bg-white dark:bg-[#262626] border-gray-200 dark:border-gray-700 text-[#161616] dark:text-white hover:border-gray-400'
                }`}
              >
                <Filter size={16} />
                <span className="text-[10px] font-bold">{t('advanced_filter')}</span>
              </button>

              {isFilterOpen && (
                <div className="absolute top-full right-0 mt-1 w-[360px] max-h-[80vh] overflow-y-auto bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-700 shadow-xl z-[110] rounded-[6px]">
                  <div className="p-6 space-y-6">
                    <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 pb-4">
                      <div className="flex items-center gap-2">
                        <Filter size={16} className="text-[#161616] dark:text-white" />
                        <h4 className="text-xs font-bold text-[#161616] dark:text-white">Filter Parameters</h4>
                      </div>
                      <button onClick={() => setIsFilterOpen(false)} className="hover:bg-gray-100 dark:hover:bg-[#353535] p-1 rounded-sm text-gray-500 dark:text-gray-400">
                        <X size={16} />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400">Channels & statuses</label>
                      <div className="flex flex-col gap-4">
                        <div className="space-y-4">
                          <div className="space-y-2 mb-2">
                            <label className="block text-[10px] font-bold text-gray-400">Channel</label>
                            <div className="flex bg-gray-100 dark:bg-[#1A1A1A] rounded-[6px] p-1.5 border border-gray-200 dark:border-gray-700">
                              {['All', 'Ebill', 'Email', 'Print'].map((channel) => (
                                <button
                                  key={channel}
                                  onClick={() => {
                                    setLocalChannel(channel);
                                    setLocalStatus('All');
                                  }}
                                  className={`flex-1 text-xs py-1.5 rounded-[4px] font-medium transition-all duration-200 ${
                                    localChannel === channel
                                      ? 'bg-white dark:bg-[#2a2a2a] text-brand-dark dark:text-white shadow-sm'
                                      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                                  }`}
                                >
                                  {channel === 'All' ? 'All' : channel}
                                </button>
                              ))}
                            </div>
                          </div>

                          {localChannel !== 'All' && (
                            <div className="space-y-1.5">
                              <label className="block text-[10px] font-bold text-gray-400">Status</label>
                              <select 
                                value={localStatus}
                                onChange={(e) => setLocalStatus(e.target.value)}
                                className="w-full text-xs p-2 border border-gray-200 dark:border-gray-700 rounded-[6px] bg-white dark:bg-[#1A1A1A] text-[#161616] dark:text-white h-10 outline-none focus:border-brand-medium transition-colors"
                              >
                                {localChannel === 'Ebill' && (
                                  <>
                                    <option value="All">All Statuses</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="PENDING">Pending</option>
                                    <option value="FAILED">Failed</option>
                                    <option value="REJECTED">Rejected</option>
                                  </>
                                )}
                                {localChannel === 'Email' && (
                                  <>
                                    <option value="All">All Statuses</option>
                                    <option value="DELIVERED">Delivered</option>
                                    <option value="BOUNCED">Bounced</option>
                                    <option value="PENDING">Pending</option>
                                  </>
                                )}
                                {localChannel === 'Print' && (
                                  <>
                                    <option value="All">All Statuses</option>
                                    <option value="PRINTED">Printed</option>
                                    <option value="MAILED">Mailed</option>
                                    <option value="RETURNED">Returned</option>
                                    <option value="FAILED">Failed</option>
                                  </>
                                )}
                              </select>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <button 
                        onClick={() => {
                          if (onFilterChange?.setChannelFilters) {
                            onFilterChange.setChannelFilters({ enabled: ['Ebill', 'Email', 'Print'], statusByChannel: { Ebill: 'All', Email: 'All', Print: 'All' } });
                          }
                          setIsFilterOpen(false);
                        }}
                        className="flex-1 border border-gray-300 dark:border-gray-600 py-3 text-[11px] font-bold hover:bg-gray-100 dark:hover:bg-[#353535] text-gray-600 dark:text-white rounded-[6px]"
                      >
                        Reset
                      </button>
                      <button 
                        onClick={handleApplyFilters}
                        className="flex-[2] bg-brand-dark text-white py-3 text-[11px] font-bold hover:bg-brand-medium transition-colors rounded-[6px]"
                      >
                        {t('update')}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Graph Area */}
      <div className="p-8 lg:p-12 min-h-[500px] flex lg:items-center xl:justify-center relative overflow-x-auto custom-scrollbar">
        <div className="relative w-full py-24 flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-6 lg:min-w-[1100px] max-w-[1600px] mx-auto">
          
          {/* Column 1: Inbound Sources */}
          <div className="flex flex-col gap-4 flex-shrink-0 z-10 justify-center h-auto lg:h-[480px]">
            <SourceNode 
                label="SFTP upload" 
                totalValue={sftpMetrics.total} 
                effectiveValue={sftpMetrics.effective}
                icon={<Archive size={16} />} 
                breakdown={[
                  { label: 'PDF', value: Math.floor((inboundSftpVal + errSftp) * 0.6).toLocaleString().replace(/,/g, '.') },
                  { label: 'XML', value: Math.ceil((inboundSftpVal + errSftp) * 0.4).toLocaleString().replace(/,/g, '.') }
                ]}
                errorValue={errSftp.toLocaleString().replace(/,/g, '.')}
                tooltip="Secure File Transfer Protocol. Files uploaded directly to our secure servers for batch processing. Commonly used for large volume automated transfers."
            />
            <SourceNode 
                label="Email gateway" 
                totalValue={emailMetrics.total} 
                effectiveValue={emailMetrics.effective}
                icon={<Mail size={16} />} 
                breakdown={[
                  { label: 'PDF', value: Math.floor((inboundEmailVal + errEmail) * 0.8).toLocaleString().replace(/,/g, '.') },
                  { label: 'XML', value: Math.ceil((inboundEmailVal + errEmail) * 0.2).toLocaleString().replace(/,/g, '.') }
                ]}
                errorValue={errEmail.toLocaleString().replace(/,/g, '.')}
                tooltip="Automated ingestion from monitored email inboxes. Extracts attachments (PDF, XML, etc.) from incoming messages for processing."
            />
            <SourceNode 
                label="API interface" 
                totalValue={apiMetrics.total} 
                effectiveValue={apiMetrics.effective}
                icon={<Zap size={16} />} 
                breakdown={[
                  { label: 'JSON/XML', value: apiMetrics.total }
                ]}
                errorValue={errApi.toLocaleString().replace(/,/g, '.')}
                tooltip="Real-time, programmatically submitted documents via REST API. Provides synchronous feedback and immediate ingestion."
            />
          </div>

          {/* Lines: Sources -> Total Files */}
          <div className="hidden lg:block flex-1 h-[480px] relative -mx-2">
            <svg className="w-full h-full absolute inset-0 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
              {/* Converging lines from left 3 nodes to middle center */}
              <path d="M 0 11 C 50 11, 50 50, 100 50" fill="none" stroke="#717C26" strokeWidth="0.2" className="opacity-40" />
              <path d="M 0 53 C 50 53, 50 50, 100 50" fill="none" stroke="#717C26" strokeWidth="0.2" className="opacity-40" />
              <path d="M 0 92 C 50 92, 50 50, 100 50" fill="none" stroke="#717C26" strokeWidth="0.2" className="opacity-40" />
            </svg>
          </div>

          {/* Column 2: Total Files (Middle) - Now Split */}
          <div className="flex-shrink-0 z-10 relative my-8 lg:my-0">
            <InboundNode 
              incomingValue={ingestionVal} 
              incomingErrorValue={(errSftp + errEmail + errApi).toLocaleString().replace(/,/g, '.')}
              inProgressValue={(Math.floor(totalNum * 0.05) + 3).toLocaleString().replace(/,/g, '.')}
              outgoingValue={outgoingTotal}
              outgoingErrorValue={totalOutgoingErrors > 0 ? totalOutgoingErrors.toLocaleString().replace(/,/g, '.') : undefined}
              outgoingFallbackValue={totalOutgoingFallbacks > 0 ? totalOutgoingFallbacks.toLocaleString().replace(/,/g, '.') : undefined}
              incomingErrorRate="0.4%"
              outgoingErrorRate={outgoingErrorRate}
              tooltip="Core Processing Engine. Validates, transforms, and prepares documents for routing. Shows current volume being processed."
            />
          </div>

          {/* Lines: Total Files -> Outbound */}
          <div className="hidden lg:block flex-1 h-[480px] relative -mx-2">
             <svg className="w-full h-full absolute inset-0 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                {/* Diverging lines from middle (Y=50) to right 3 nodes */}
                <path d="M 0 50 C 50 50, 50 22, 100 22" fill="none" stroke="#717C26" strokeWidth="0.2" className="opacity-40" />
                <path d="M 0 50 C 50 50, 50 50, 100 50" fill="none" stroke="#717C26" strokeWidth="0.2" className="opacity-40" />
                <path d="M 0 50 C 50 50, 50 78, 100 78" fill="none" stroke="#717C26" strokeWidth="0.2" className="opacity-40" />
             </svg>
          </div>

          {/* Column 3: Outbound Insights with Split Metrics */}
          <div className="flex flex-col gap-4 flex-shrink-0 z-10 h-auto lg:h-[480px] justify-center">
            {nodesWithMetrics.map((node: any, i) => {
               const reverseNodesMap: Record<string, string> = {
                 'Ebill network': 'Ebill',
                 'Digital email': 'Email',
                 'Physical print': 'Print'
               };
               const chan = reverseNodesMap[node.label];
               // We use 'any' to bypass strict TS check since we removed filters.status
               const chanStatus = ((filters as any)?.channelFilters?.statusByChannel?.[chan]) || 'All';
               return (
                <OutboundNode 
                  key={i} 
                  label={node.label} 
                  icon={
                    node.label === 'Ebill network' ? <Globe size={16} /> :
                    node.label === 'Digital email' ? <Mail size={16} /> :
                    <Printer size={16} />
                  }
                  totalValue={node.totalValue}
                  effectiveValue={node.effectiveValue}
                  effectiveLabel={chanStatus !== 'All' ? chanStatus : 'Effective'}
                  statusColor={node.color}
                  fallbackValue={node.fallbackValue}
                  errorValue={node.errorValue}
                  tooltip={
                    node.label === 'Ebill network' ? 'Electronic Billing Network. Delivers structured data directly to recipient accounting systems with high delivery assurance.' :
                    node.label === 'Digital email' ? 'Standard Outbound Email. Delivers invoices and documents as PDF attachments to recipient email addresses.' :
                    'Traditional Print and Mail. Documents are routed to print centers for physical delivery via postal services.'
                  }
                />
               )
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlowDiagram;
