
import React, { useState, useRef, useEffect } from 'react';
import { ChannelType, Period } from '../types';
import { ChannelIcon, ChevronDown, Check, Plus, TrendingUp, Mail, Printer, Shuffle, RefreshCw, Filter } from '../components/Icons';
import FlowDiagram from '../components/FlowDiagram';

// Import external data modules
import { PageSkeleton } from '../components/UI';
import { usageData } from '../data/usage';
import { topologyData } from '../data/topology';

const ChannelBadge: React.FC<{ type: ChannelType }> = ({ type }) => {
  const baseClasses = "w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 shadow-sm";
  switch (type) {
    case ChannelType.EBILL: return <div className={`${baseClasses} bg-brand-medium`}><span className="text-[10px] font-bold text-white italic">eBill</span></div>;
    case ChannelType.EMAIL: return <div className={`${baseClasses} bg-white border border-gray-100`}><Mail size={16} className="text-brand-dark" /></div>;
    case ChannelType.PRINT: return <div className={`${baseClasses} bg-white border border-gray-100`}><Printer size={16} className="text-brand-dark" /></div>;
    default: return <div className={baseClasses}><ChannelIcon type={type} className="w-5 h-5" /></div>;
  }
};

const ConnectivityTile: React.FC<{ type: ChannelType; isActive?: boolean }> = ({ type, isActive }) => (
  <div className={`flex items-center px-5 py-3 rounded-xl border transition-all duration-300 shadow-sm flex-grow sm:flex-initial min-w-[160px] ${
    isActive ? 'bg-white border-brand-medium/20 ring-1 ring-brand-medium/5' : 'bg-white/40 border-transparent opacity-30 grayscale hover:grayscale-0 hover:opacity-100 hover:bg-white'
  }`}>
    <ChannelBadge type={type} />
    <span className="text-base font-bold text-brand-dark tracking-tight mx-4 leading-none">{type}</span>
    {isActive ? (
      <div className="ml-auto w-5 h-5 bg-brand-medium rounded-full flex items-center justify-center shadow-sm">
        <Check size={12} className="text-white" strokeWidth={4} />
      </div>
    ) : (
      <div className="ml-auto w-5 h-5 flex items-center justify-center opacity-30"><Plus size={18} className="text-brand-medium" /></div>
    )}
  </div>
);

const Dropdown: React.FC<{ label: string; value: string; options: string[]; onSelect: (val: string) => void; className?: string; }> = ({ label, value, options, onSelect, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => { if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setIsOpen(false); };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  return (
    <div className={`flex flex-col gap-1.5 flex-1 min-w-[200px] relative ${className}`} ref={dropdownRef}>
      <label className="text-[10px] font-black text-brand-dark ml-1 opacity-60">{label}</label>
      <div onClick={() => setIsOpen(!isOpen)} className={`flex items-center justify-between border rounded-xl px-4 py-2 text-sm font-bold text-brand-dark transition-all cursor-pointer ${isOpen ? 'bg-white border-brand-medium shadow-md' : 'border-gray-200 bg-gray-50/50 hover:bg-white'}`}>
        <span className="truncate">{value}</span>
        <ChevronDown size={14} className={`text-brand-medium ml-2 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </div>
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="max-h-60 overflow-y-auto custom-scrollbar py-1">
            {options.map((option) => (
              <div key={option} onClick={() => { onSelect(option); setIsOpen(false); }} className={`px-4 py-2 text-sm font-semibold cursor-pointer transition-colors flex items-center justify-between ${value === option ? 'bg-brand-light text-brand-dark' : 'text-brand-medium hover:bg-gray-50'}`}>
                {option}
                {value === option && <Check size={12} className="text-brand-medium" />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const DashboardII: React.FC = () => {
  const [view, setView] = useState<'debitor' | 'creditor'>('debitor');
  const usagePercent = (usageData.txe.used / usageData.txe.total) * 100;
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) return <PageSkeleton />;
  
  return (
    <div className="p-6 lg:p-10 max-w-[1800px] mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-stretch">
        <div className="xl:col-span-9">
          <div className="bg-white border border-brand-light/60 rounded-[10px] p-10 h-full relative overflow-hidden shadow-sm flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-80 h-80 bg-brand-light/20 rounded-full -mr-40 -mt-40 blur-3xl pointer-events-none"></div>
            <div className="relative z-10">
              <p className="text-[10px] font-black text-brand-medium/60 mb-4">DASHBOARD</p>
              <div className="flex items-start gap-6 mb-10">
                <div className="w-14 h-14 bg-brand-light/30 rounded-[10px] shadow-sm flex items-center justify-center border border-brand-light shrink-0">
                   <Shuffle className="text-brand-dark" size={28} />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-brand-dark tracking-tighter">Multichannel Gateway</h2>
                  <p className="text-base font-medium text-brand-medium/70 mt-1">Optimize distribution paths for peak efficiency and maximum reach.</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-4 items-center">
                 {topologyData.connectivity.map((conn) => (
                    <ConnectivityTile key={conn.type} type={conn.type as ChannelType} isActive={conn.isActive} />
                 ))}
              </div>
            </div>
          </div>
        </div>

        <div className="xl:col-span-3 bg-brand-dark rounded-[10px] p-8 text-white shadow-xl flex flex-col relative overflow-hidden">
          <div className="relative z-10 mb-8">
            <div className="flex justify-between items-center mb-6">
               <h3 className="text-xl font-black tracking-tight">TXE-Usage</h3>
               <div className="w-8 h-8 bg-brand-medium/20 rounded-lg flex items-center justify-center border border-white/10"><TrendingUp size={16} className="text-brand-medium" /></div>
            </div>
            <div className="space-y-4">
               <div>
                  <p className="text-[9px] font-black text-white/40 mb-2">USED / AVAILABLE</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-brand-light">{usageData.txe.used.toLocaleString()}</span>
                    <span className="text-sm opacity-30 font-bold">/ {usageData.txe.total.toLocaleString()}</span>
                  </div>
               </div>
               <div className="h-2 w-full bg-black/30 rounded-full overflow-hidden border border-white/5">
                  <div className="h-full bg-brand-medium rounded-full transition-all duration-1000" style={{ width: `${usagePercent}%` }} />
               </div>
            </div>
          </div>
          <div className="relative z-10 flex flex-col gap-2 mt-auto">
             <button className="w-full bg-white text-brand-dark text-[10px] font-black py-4 rounded-xl shadow-md hover:bg-brand-light transition-all active:scale-95">UPGRADE PLAN</button>
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-[10px] p-8 shadow-sm">
        <div className="flex flex-wrap items-end gap-x-8 gap-y-6">
          <Dropdown label="COMPANY" value="OctoSuite Enterprise" options={['OctoSuite Enterprise']} onSelect={()=>{}} className="flex-[1.5]" />
          <div className="flex flex-col gap-1.5 min-w-[200px]">
            <label className="text-[10px] font-black text-brand-dark ml-1 opacity-60">LEDGER view</label>
            <div className="flex p-1 bg-brand-light/50 rounded-xl border border-brand-light/30 shadow-inner h-[44px]">
              {(['debitor', 'creditor'] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} className={`flex-1 px-4 rounded-lg text-[10px] font-black transition-all ${view === v ? 'bg-brand-dark text-white shadow-sm' : 'text-brand-medium/40 hover:text-brand-medium'}`}>{v}</button>
              ))}
            </div>
          </div>
          <Dropdown label="PROCESS" value="All" options={['All']} onSelect={()=>{}} />
          <div className="shrink-0">
            <button className="group bg-brand-dark text-white px-8 py-3 rounded-xl text-[10px] font-black shadow-lg hover:bg-brand-medium transition-all h-[44px] flex items-center">
              <RefreshCw size={14} className="mr-3" />SYNC VIEW
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-3 ml-2">
           <div className="w-2 h-2 rounded-full bg-brand-medium"></div>
           <h3 className="text-[10px] font-black text-brand-dark opacity-60">TOPOLOGY MONITORING</h3>
        </div>
        
        <div className="bg-white/60 backdrop-blur-sm rounded-[10px] p-10 border border-gray-100 shadow-inner overflow-hidden">
           <div className={`relative w-full flex items-center gap-6 lg:gap-12 py-10 transition-all duration-500 ${view === 'creditor' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className="flex-shrink-0 z-10 ml-4 relative flex items-center">
                 <div className="bg-brand-dark p-8 rounded-xl shadow-2xl text-center text-white min-w-[220px] border border-white/10">
                    <p className="text-[11px] font-black text-brand-light/60 mb-2 mt-4">Data received</p>
                    <p className="text-4xl font-black tracking-tighter">9.996 <span className="text-[10px] font-bold opacity-30">FILES</span></p>
                    <div className="mt-8 flex items-center justify-center space-x-2 bg-brand-medium/10 py-2.5 px-4 rounded-full border border-brand-medium/20">
                       <Check size={12} className="text-brand-medium" />
                       <span className="text-[9px] font-black text-brand-medium">Processed</span>
                    </div>
                 </div>
              </div>
              
              <div className={`flex-1 h-[300px] relative pointer-events-none opacity-40 transition-transform duration-700 ${view === 'creditor' ? 'scale-x-[-1]' : 'scale-x-[1]'}`}>
                <svg viewBox="0 0 500 400" className="w-full h-full" preserveAspectRatio="none">
                  <path d="M 0 200 C 150 200, 300 45, 500 45" fill="none" stroke="#8B9635" strokeWidth="20" className="opacity-10" />
                  <path d="M 0 200 C 150 200, 300 148, 500 148" fill="none" stroke="#8B9635" strokeWidth="36" className="opacity-30" />
                </svg>
              </div>

              <div className="flex flex-col gap-6 flex-shrink-0 z-10 mr-4">
                {topologyData.nodes.map((node, i) => (
                  <div key={i} className="bg-white border border-gray-100 px-6 py-4 rounded-xl shadow-sm min-w-[220px] flex flex-col justify-center relative group hover:border-brand-medium transition-all">
                    <p className="text-[9px] font-black text-brand-dark opacity-50 mb-1">{node.label}</p>
                    <p className="text-xl font-black text-brand-dark tracking-tight">{node.value}</p>
                  </div>
                ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardII;
