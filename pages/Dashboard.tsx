
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Period } from '../types';
import { 
  Check, 
  TrendingUp, 
  Activity,
  X,
  Building,
  Search,
  ChevronDown
} from '../components/Icons';
import FlowDiagram from '../components/FlowDiagram';
import { Card, Button, PageHeader, Table, Thead, Tbody, Tr, Th, Td, TableSkeleton } from '../components/UI';
import { useTranslation } from '../contexts/LanguageContext';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
} from 'recharts';

import { transactionData } from '../data/transactions';
import { usageData } from '../data/usage';
import { topologyData } from '../data/topology';
import { companiesData } from '../data/companies';

type ChartPeriod = 'Week' | 'Month' | 'Year';

const SearchableDropdown: React.FC<{
  value: string;
  options: string[];
  onSelect: (val: string) => void;
  className?: string;
  placeholder?: string;
}> = ({ value, options, onSelect, className, placeholder }) => {
  const { t } = useTranslation();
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
    if (isOpen) {
        setTimeout(() => searchInputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const filteredOptions = options.filter(opt => 
    opt.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between border px-3 h-8 text-[10px] font-bold cursor-pointer bg-white dark:bg-[#262626] rounded-md transition-all ${
          isOpen 
            ? 'border-[#474D22] ring-1 ring-[#474D22]/20' 
            : 'border-gray-200 hover:border-gray-300 dark:border-[#333]'
        } text-[#161616] dark:text-white min-w-[200px] shadow-sm`}
      >
        <span className="truncate mr-2">{value || placeholder}</span>
        <ChevronDown size={14} className={`text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </div>
      
      {isOpen && (
        <div className="absolute top-full left-0 bg-white dark:bg-[#262626] shadow-xl z-[100] border border-gray-200 dark:border-[#333] mt-1 rounded-md overflow-hidden min-w-[200px]">
            <div className="p-2 border-b border-gray-100 dark:border-[#333]">
                <div className="flex items-center bg-gray-50 dark:bg-[#1A1A1A] rounded-[4px] px-2 h-7 border border-transparent focus-within:border-brand-medium transition-colors">
                    <Search size={12} className="text-gray-400 mr-2" />
                    <input
                        ref={searchInputRef}
                        type="text"
                        className="bg-transparent border-none outline-none text-[10px] w-full text-[#161616] dark:text-white placeholder-gray-400 font-bold"
                        placeholder="SEARCH..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onClick={(e) => e.stopPropagation()} 
                    />
                </div>
            </div>
          <div className="max-h-48 overflow-y-auto custom-scrollbar">
            {filteredOptions.length > 0 ? (
                filteredOptions.map((option) => (
                <div
                    key={option}
                    onClick={() => {
                        onSelect(option);
                        setIsOpen(false);
                        setSearchTerm('');
                    }}
                    className={`px-3 py-2 text-[10px] font-bold cursor-pointer hover:bg-gray-50 dark:hover:bg-[#353535] ${
                        value === option 
                        ? 'bg-[#F4F4F4] dark:bg-[#353535] text-[#474D22] dark:text-white' 
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                >
                    {option}
                </div>
                ))
            ) : (
                <div className="px-3 py-2 text-[10px] text-gray-400 italic">{t('no_matches')}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// --- Digital Transformation Chart Component ---

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-[#161616] bg-opacity-95 border border-[#333] rounded overflow-hidden shadow-lg p-3 min-w-[140px]">
        <div className="text-white text-[11px] font-bold text-center mb-2">{label}</div>
        <div className="text-red-400 text-[10px] font-bold mb-2">Adoption: {data.adoptionRate.toFixed(1)}%</div>
        <div className="flex flex-col gap-1.5 pl-1">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2" style={{ backgroundColor: '#A5B4FC' }}></div>
            <span className="text-gray-300 text-[9px]">Print: {data.print}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2" style={{ backgroundColor: '#38BDF8' }}></div>
            <span className="text-gray-300 text-[9px]">Ebill: {data.ebill}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2" style={{ backgroundColor: '#67E8F9' }}></div>
            <span className="text-gray-300 text-[9px]">Email: {data.email}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const DigitalTransformationChart: React.FC = () => {
  const [period, setPeriod] = useState<ChartPeriod>('Month');
  const [selectedCompany, setSelectedCompany] = useState<string>('All');
  const { t } = useTranslation();

  // Mock Data Generator for "Transformation Story"
  const chartData = useMemo(() => {
    const dataPoints = period === 'Week' ? 7 : period === 'Month' ? 30 : 12;
    const labels = period === 'Week' 
      ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] 
      : period === 'Year' 
        ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        : Array.from({length: 30}, (_, i) => `Day ${i + 1}`);

    return labels.map((label, i) => {
      const progress = i / (dataPoints - 1);
      
      // Generate varying total volume
      const totalVolume = Math.floor(1000 + Math.random() * 600 + Math.sin(i * 0.8) * 300);
      
      // Calculate Digital Share
      // Starts around 40% and grows to ~90%, with some random fluctuation per bar
      const baseTrend = 0.4 + (0.5 * (progress * progress)); // Accelerating adoption
      const randomFluctuation = (Math.random() * 0.15) - 0.075; // +/- 7.5% noise
      let digitalShare = baseTrend + randomFluctuation;
      digitalShare = Math.max(0.2, Math.min(0.98, digitalShare)); // Clamp

      // Calculate concrete values
      const digitalTotal = Math.floor(totalVolume * digitalShare);
      const print = totalVolume - digitalTotal;
      
      // Split digital between Ebill and Email
      const ebill = Math.floor(digitalTotal * 0.7);
      const email = digitalTotal - ebill;
      
      // Calculate exact adoption rate based on these specific bars
      const adoptionRate = (digitalTotal / totalVolume) * 100;

      return { label, print, ebill, email, total: totalVolume, adoptionRate };
    });
  }, [period]);

  // Colors
  const colors = {
    ebill: '#38BDF8', // Light Sky Blue
    email: '#67E8F9', // Light Cyan
    print: '#A5B4FC', // Light Indigo
    line: '#E5A8A0'   // Dull Muted Salmon/Coral
  };

  const companyOptions = useMemo(() => ['All', ...companiesData.map(c => c.name)], []);

  return (
    <div className="p-6 h-full flex flex-col justify-between bg-white dark:bg-[#161616] text-[#161616] dark:text-white rounded-[6px] relative transition-colors duration-300">
      
      {/* Header Controls */}
      <div className="flex items-center justify-between mb-2 z-10 relative">
        <div className="flex flex-col gap-1">
           <h3 className="text-lg font-bold tracking-tight">{t('digital_transformation_journey')}</h3>
           <p className="text-[10px] text-gray-500 font-bold">Physical vs. digital volume & adoption rate</p>
        </div>
        
        <div className="flex items-center gap-4">
            <SearchableDropdown 
                value={selectedCompany} 
                options={companyOptions} 
                onSelect={setSelectedCompany} 
                placeholder="Select Company"
            />
            <div className="flex bg-gray-100 dark:bg-white/5 p-1 rounded-lg">
                {(['Week', 'Month', 'Year'] as ChartPeriod[]).map((p) => (
                <button
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={`capitalize px-3 py-1 text-[10px] font-bold rounded-md transition-all ${
                    period === p 
                        ? 'bg-[#474D22] text-white shadow-sm' 
                        : 'text-gray-500 hover:text-[#161616] dark:hover:text-white'
                    }`}
                >
                    {t(p.toLowerCase() as any)}
                </button>
                ))}
            </div>
        </div>
      </div>
      
      {/* Chart Area */}
      <div className="relative w-full flex-1 min-h-[220px] select-none mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#333" />
            <XAxis 
              dataKey="label" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fontWeight: 'bold', fill: '#9CA3AF' }}
              dy={10}
              interval={period === 'Month' ? 3 : 0}
            />
            <YAxis 
              yAxisId="left"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: '#9CA3AF', fontFamily: 'monospace' }}
              tickFormatter={(val) => val >= 1000 ? (val/1000).toFixed(1) + 'k' : val}
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: '#F87171', opacity: 0.6, fontFamily: 'monospace' }}
              tickFormatter={(val) => `${val}%`}
              domain={[0, 100]}
            />
            <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: 'transparent' }} />
            
            <Bar yAxisId="left" dataKey="ebill" stackId="a" fill={colors.ebill} barSize={20} />
            <Bar yAxisId="left" dataKey="email" stackId="a" fill={colors.email} barSize={20} />
            <Bar yAxisId="left" dataKey="print" stackId="a" fill={colors.print} barSize={20} radius={[2, 2, 0, 0]} />
            
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="adoptionRate" 
              stroke={colors.line} 
              strokeWidth={3} 
              dot={{ r: 0 }} 
              activeDot={{ r: 4, fill: '#fff', stroke: colors.line, strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-6 mt-2 pt-2 border-t border-gray-200 dark:border-[#333] relative z-10">
         {[
            { label: 'Ebill', color: colors.ebill },
            { label: 'Email', color: colors.email },
            { label: 'Print (legacy)', color: colors.print },
            { label: 'Adoption %', color: colors.line, isLine: true }
         ].map((item, i) => (
             <div key={i} className="flex items-center gap-2">
                {item.isLine ? (
                    <div className="w-4 h-0.5 relative flex items-center justify-center" style={{ backgroundColor: item.color }}>
                        <div className="w-1.5 h-1.5" style={{ backgroundColor: item.color }}></div>
                    </div>
                ) : (
                    <div className="w-3 h-3 rounded-[1px]" style={{ backgroundColor: item.color }}></div>
                )}
                <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{item.label}</span>
             </div>
         ))}
      </div>
    </div>
  );
};

const DashboardSkeleton = () => {
  return (
    <div className="p-6 max-w-[1920px] mx-auto space-y-6">
      <div className="flex flex-col gap-3 mb-8 animate-pulse">
        <div className="h-8 bg-gray-200 dark:bg-[#1A1A1A] rounded-[4px] w-64"></div>
        <div className="h-4 bg-gray-200 dark:bg-[#1A1A1A] rounded-[4px] w-32"></div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch animate-pulse">
        <div className="xl:col-span-9 flex flex-col">
          <div className="h-[350px] bg-white dark:bg-[#161616] border border-gray-100 dark:border-[#333] rounded-[6px] shadow-sm flex flex-col">
             <div className="h-[60px] border-b border-gray-100 dark:border-[#333] flex items-center px-6 justify-between">
                <div className="h-5 bg-gray-100 dark:bg-[#1A1A1A] rounded-[4px] w-32"></div>
                <div className="flex gap-2">
                   {[...Array(6)].map((_, i) => (
                     <div key={i} className="h-8 w-12 bg-white dark:bg-[#161616] border border-gray-100 dark:border-[#333] rounded-[4px]"></div>
                   ))}
                </div>
             </div>
             <div className="flex-1 p-6 flex flex-col justify-end gap-2">
                <div className="flex items-end justify-between h-full gap-2 w-full px-2">
                   {[...Array(30)].map((_, i) => (
                      <div key={i} className="w-full bg-gray-100 dark:bg-[#222] rounded-t-[2px]" style={{ height: `${20 + Math.random() * 80}%` }}></div>
                   ))}
                </div>
             </div>
          </div>
        </div>
        <div className="xl:col-span-3 flex flex-col">
          <div className="h-[350px] bg-white dark:bg-[#161616] border border-gray-100 dark:border-[#333] rounded-[6px] shadow-sm p-6 flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-[#333] pb-4">
               <div className="h-5 bg-gray-100 dark:bg-[#1A1A1A] rounded-[4px] w-32"></div>
               <div className="h-5 w-5 bg-gray-100 dark:bg-[#1A1A1A] rounded-full"></div>
            </div>
            <div className="flex-1 flex flex-col justify-around gap-4">
               {[...Array(3)].map((_, i) => (
                 <div key={i} className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                       <div className="h-3 bg-gray-100 dark:bg-[#222] rounded w-20"></div>
                       <div className="h-3 bg-gray-100 dark:bg-[#222] rounded w-8"></div>
                    </div>
                    <div className="h-1.5 w-full bg-gray-50 dark:bg-[#1A1A1A] rounded-full overflow-hidden">
                       <div className="h-full bg-gray-200 dark:bg-[#333] rounded-full" style={{ width: `${40 + Math.random() * 40}%` }}></div>
                    </div>
                 </div>
               ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 animate-pulse">
        <div className="h-[520px] bg-white dark:bg-[#161616] border border-gray-100 dark:border-[#333] rounded-[6px] shadow-sm flex flex-col relative overflow-hidden">
             {/* Flow Diagram header skeleton */}
             <div className="h-[60px] border-b border-gray-100 dark:border-[#333] flex items-center px-6">
                <div className="h-5 bg-gray-100 dark:bg-[#1A1A1A] rounded-[4px] w-48"></div>
                <div className="ml-auto flex gap-4">
                  <div className="h-8 w-32 bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#333] rounded-[4px]"></div>
                  <div className="h-8 w-32 bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#333] rounded-[4px]"></div>
                  <div className="h-8 w-24 bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#333] rounded-[4px]"></div>
                </div>
             </div>
             {/* Flow nodes skeleton */}
             <div className="flex-1 p-10 flex items-center justify-between px-[5%] relative">
                 {/* Left Column */}
                 <div className="flex flex-col gap-6 w-[260px] relative z-10">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="flex flex-col gap-4 p-5 rounded-[8px] border border-gray-100 dark:border-[#333] bg-white dark:bg-[#1A1A1A] shadow-sm">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded bg-gray-100 dark:bg-[#2A2A2A]"></div>
                           <div className="h-3 w-24 bg-gray-200 dark:bg-[#333] rounded"></div>
                        </div>
                        <div className="flex justify-between items-end mt-2">
                           <div className="flex flex-col gap-1.5">
                              <div className="h-2 w-16 bg-gray-100 dark:bg-[#222] rounded"></div>
                              <div className="h-6 w-20 bg-gray-200 dark:bg-[#333] rounded"></div>
                           </div>
                           <div className="flex flex-col gap-1.5 items-end">
                              <div className="h-2 w-16 bg-gray-100 dark:bg-[#222] rounded"></div>
                              <div className="h-6 w-20 bg-gray-200 dark:bg-[#333] rounded"></div>
                           </div>
                        </div>
                      </div>
                    ))}
                 </div>
                 
                 {/* Center lines */}
                 <div className="absolute left-[260px] right-[260px] top-0 bottom-0 flex flex-col justify-around py-24 px-8 opacity-40 z-0">
                     <div className="h-[1px] w-full bg-gray-200 dark:bg-[#333]"></div>
                     <div className="h-[1px] w-full bg-gray-200 dark:bg-[#333]"></div>
                     <div className="h-[1px] w-full bg-gray-200 dark:bg-[#333]"></div>
                 </div>

                 {/* Center Node */}
                 <div className="flex flex-col gap-4 p-6 rounded-[8px] border border-gray-100 dark:border-[#333] bg-white dark:bg-[#1A1A1A] shadow-sm w-[320px] relative z-10">
                    <div className="flex items-center gap-3 border-b border-gray-100 dark:border-[#333] pb-6 mb-2">
                         <div className="flex-1 flex flex-col gap-2">
                            <div className="h-3 w-20 bg-gray-200 dark:bg-[#333] rounded"></div>
                            <div className="h-8 w-24 bg-gray-300 dark:bg-[#444] rounded"></div>
                         </div>
                         <div className="h-10 w-[1px] bg-gray-100 dark:bg-[#333] mx-2"></div>
                         <div className="flex-1 flex flex-col gap-2 items-end">
                            <div className="h-3 w-20 bg-gray-100 dark:bg-[#2A2A2A] rounded"></div>
                            <div className="h-8 w-24 bg-gray-200 dark:bg-[#333] rounded"></div>
                         </div>
                    </div>
                    <div className="flex justify-center mt-2">
                        <div className="h-5 w-32 bg-gray-100 dark:bg-[#222] rounded-full"></div>
                    </div>
                 </div>

                 {/* Right Column */}
                 <div className="flex flex-col gap-6 w-[300px] relative z-10">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="flex flex-col gap-4 p-5 rounded-[8px] border border-gray-100 dark:border-[#333] bg-white dark:bg-[#1A1A1A] shadow-sm">
                        <div className="flex justify-between items-center">
                           <div className="h-3 w-24 bg-gray-200 dark:bg-[#333] rounded"></div>
                           <div className="w-2 h-2 rounded-full bg-gray-200 dark:bg-[#444]"></div>
                        </div>
                        <div className="flex justify-between items-end mt-2">
                           <div className="flex flex-col gap-1.5">
                              <div className="h-2 w-12 bg-gray-100 dark:bg-[#222] rounded"></div>
                              <div className="h-6 w-16 bg-gray-300 dark:bg-[#444] rounded"></div>
                           </div>
                           <div className="flex flex-col gap-1.5">
                              <div className="h-2 w-12 bg-gray-100 dark:bg-[#222] rounded"></div>
                              <div className="h-6 w-16 bg-gray-200 dark:bg-[#333] rounded"></div>
                           </div>
                           <div className="flex flex-col gap-1.5 items-end">
                              <div className="h-2 w-16 bg-gray-100 dark:bg-[#222] rounded"></div>
                              <div className="h-6 w-16 bg-gray-300 dark:bg-[#444] rounded"></div>
                           </div>
                        </div>
                      </div>
                    ))}
                 </div>
             </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 animate-pulse">
        <div className="bg-white dark:bg-[#161616] border border-gray-100 dark:border-[#333] rounded-[6px] shadow-sm flex flex-col overflow-hidden">
             {/* Using the same precise structure as TableSkeleton but inline to ensure styling */}
              <div className="h-16 px-6 border-b border-gray-100 dark:border-[#333] flex items-center justify-between">
                <div className="h-5 bg-gray-100 dark:bg-[#1A1A1A] rounded-[4px] w-48"></div>
                <div className="h-8 w-24 bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#333] rounded-full"></div>
             </div>
             <TableSkeleton />
        </div>
      </div>
    </div>
  );
};

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState<Period | 'Custom'>('Day');
  const [company, setCompany] = useState('OctoSuite Enterprise');
  const [channelFilters, setChannelFilters] = useState<{ enabled: string[], statusByChannel: Record<string, string> }>({
    enabled: ['Ebill', 'Email', 'Print'],
    statusByChannel: {
      Ebill: 'All',
      Email: 'All',
      Print: 'All'
    }
  });
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [showWelcome, setShowWelcome] = useState(false);
  const [companySearchTerm, setCompanySearchTerm] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    // Simulate loading time for clean skeleton presentation
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('new') === 'true') {
      setShowWelcome(true);
    }
  }, [location]);

  // --- Chart Logic ---

  const filteredTransactions = useMemo(() => {
    return transactionData.transactions.filter(t => {
      // Must be an enabled channel
      if (!channelFilters.enabled.includes(t.channel)) return false;
      const chanStatus = channelFilters.statusByChannel[t.channel] || 'All';
      const matchesStatus = chanStatus === 'All' || t.status === chanStatus;
      // Force 'Send' direction for Debtors only view
      const matchesDirection = t.direction === 'Send';
      return matchesStatus && matchesDirection;
    });
  }, [channelFilters]);

  const reactiveTopology = useMemo(() => {
    const nodes = [...topologyData.nodes];
    return nodes.map((node) => {
      const baseVal = parseFloat(node.value.replace('.', ''));
      const ledgerMultiplier = 1.0;
      const filterRatio = filteredTransactions.length / transactionData.transactions.length;
      const finalVal = Math.max(1, Math.floor(baseVal * ledgerMultiplier * (filterRatio + 0.3)));
      return { ...node, value: finalVal.toLocaleString().replace(',', '.') };
    });
  }, [channelFilters, filteredTransactions]);

  const primaryIngestionValue = useMemo(() => {
    const sum = reactiveTopology.reduce((acc, node) => {
      const numericVal = parseFloat(node.value.replace(/\./g, ''));
      return acc + numericVal;
    }, 0);
    return sum.toLocaleString().replace(',', '.');
  }, [reactiveTopology]);

  // Generate mock stats for top companies
  const companyStats = useMemo(() => {
    return companiesData.map(c => ({
        ...c,
        transactions: Math.floor(Math.random() * 10000) + 2000,
        volume: Math.floor(Math.random() * 5000000) + 100000,
        activeChannels: c.channels.filter(ch => ch.status === 'Active').length
    })).sort((a, b) => b.transactions - a.transactions);
  }, []);

  const displayCompanyStats = useMemo(() => {
    if (!companySearchTerm) return companyStats;
    const lowerSearch = companySearchTerm.toLowerCase();
    return companyStats.filter(c => 
      c.name.toLowerCase().includes(lowerSearch) || 
      c.sector.toLowerCase().includes(lowerSearch)
    );
  }, [companyStats, companySearchTerm]);

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="p-6 max-w-[1920px] mx-auto space-y-6">
      
      {showWelcome && (
        <div className="animate-in slide-in-from-top-4 duration-500 mb-6">
          <Card className="p-6 bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800 flex items-center justify-between shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-green-600 flex items-center justify-center text-white shadow-md">
                 <Check size={24} strokeWidth={3} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-green-800 dark:text-green-300">{t('successfully_completed_onboarding')}</h3>
                <p className="text-sm text-green-700 dark:text-green-400 font-medium">Your multichannel gateway is live and configured for {company}.</p>
              </div>
            </div>
            <button onClick={() => setShowWelcome(false)} className="text-green-700 dark:text-green-400 hover:scale-110 transition-transform">
               <X size={20} />
            </button>
          </Card>
        </div>
      )}

      <PageHeader 
        title={t('gateway_dashboard')} 
        breadcrumbs={[{ label: t('main') }, { label: t('dashboard') }]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch tour-step-kpis">
        {/* Main Gateway Visualization Card - Replaced with Digital Transformation Chart */}
        <div className="xl:col-span-9 flex flex-col">
          <Card overflowHidden className="flex flex-col flex-grow bg-white dark:bg-[#161616] p-0 border-t-4 border-t-[#474D22] min-h-[350px]">
             <DigitalTransformationChart />
          </Card>
        </div>

        {/* Right Column: Network Insights */}
        <div className="xl:col-span-3 flex flex-col">
          <Card overflowHidden className="p-0 flex flex-col h-full bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#393939]">
            <div className="p-6 border-b border-gray-200 dark:border-[#333]">
              <div className="flex justify-between items-center">
                 <h3 className="text-lg font-bold text-[#161616] dark:text-white">{t('network_insights')}</h3>
                 <div className="p-2 bg-gray-100 dark:bg-white/10 rounded-full">
                    <Activity size={18} className="text-[#474D22] dark:text-white" />
                 </div>
              </div>
            </div>
            
            <div className="p-6 flex flex-col space-y-6 flex-grow">
                 {/* Total Companies */}
                 <div className="flex items-center justify-between group cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 p-2 rounded-lg transition-colors -mx-2">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-brand-light dark:bg-[#262626] flex items-center justify-center text-brand-dark dark:text-white border border-gray-200 dark:border-[#333]">
                            <Building size={18} />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{t('total_companies_title')}</p>
                            <p className="text-2xl font-bold text-[#161616] dark:text-white mt-0.5">{companiesData.length}</p>
                        </div>
                    </div>
                    <div className="text-green-600 dark:text-green-400 text-xs font-bold flex items-center gap-1 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full border border-green-100 dark:border-green-900/30">
                        <TrendingUp size={12} /> +2
                    </div>
                 </div>

                 {/* Total Transactions */}
                 <div className="flex items-center justify-between group cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 p-2 rounded-lg transition-colors -mx-2">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-brand-light dark:bg-[#262626] flex items-center justify-center text-brand-dark dark:text-white border border-gray-200 dark:border-[#333]">
                            <TrendingUp size={18} />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{t('transactions')}</p>
                            <p className="text-2xl font-bold text-[#161616] dark:text-white mt-0.5">{usageData.txe.used.toLocaleString()}</p>
                        </div>
                    </div>
                 </div>

                 {/* Active Gateways */}
                 <div className="flex items-center justify-between group cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 p-2 rounded-lg transition-colors -mx-2">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-brand-light dark:bg-[#262626] flex items-center justify-center text-brand-dark dark:text-white border border-gray-200 dark:border-[#333]">
                            <Check size={18} />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{t('active_gateways')}</p>
                            <p className="text-2xl font-bold text-[#161616] dark:text-white mt-0.5">
                                {topologyData.connectivity.filter(c => c.isActive).length}
                            </p>
                        </div>
                    </div>
                 </div>
            </div>
          </Card>
        </div>
      </div>

      <div className="mt-6 tour-step-flow">
        <FlowDiagram 
          period={selectedPeriod} 
          onPeriodChange={setSelectedPeriod} 
          customNodes={reactiveTopology} 
          customIngestionValue={primaryIngestionValue}
          filters={{ company, view: 'debitor', channelFilters, dateRange }}
          onFilterChange={{
            setCompany,
            setView: () => {}, // No-op
            setChannelFilters,
            setDateRange
          }}
        />
      </div>

      {/* Top Companies Table */}
      <div className="mt-6">
        <Card className="overflow-hidden border-t-4 border-t-brand-medium p-0">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616] flex justify-between items-center">
                <h3 className="font-bold text-brand-dark dark:text-white text-sm">{t('company_transaction_overview')}</h3>
                <div className="flex items-center gap-4">
                  <div className="relative group w-64 hidden sm:block">
                     <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-medium transition-colors" />
                     <input 
                       type="text" 
                       placeholder={t('search_companies')} 
                       value={companySearchTerm}
                       onChange={(e) => setCompanySearchTerm(e.target.value)}
                       className="h-9 pl-9 pr-4 bg-[#F5F7FA] dark:bg-[#2A2A2A] border border-transparent focus:border-brand-medium focus:bg-white dark:focus:bg-[#1F1F1F] rounded-sm text-xs w-full outline-none transition-all"
                     />
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => navigate('/companies')}>{t('view_all')}</Button>
                </div>
            </div>
            <Table>
                <Thead>
                    <Tr isHeader>
                        <Th className="align-top py-3">{t('company')}</Th>
                        <Th className="align-top py-3">{t('sector')}</Th>
                        <Th className="text-right align-top py-3">{t('transactions')}</Th>
                        <Th className="text-right align-top py-3">{t('volume')}</Th>
                        <Th className="text-center align-top py-3">{t('active_channels')}</Th>
                        <Th className="text-right align-top py-3">{t('status')}</Th>
                    </Tr>
                </Thead>
                <Tbody>
                    {displayCompanyStats.length > 0 ? displayCompanyStats.map((company) => (
                        <Tr key={company.id} onClick={() => navigate(`/companies/${company.id}`)} className="cursor-pointer hover:bg-gray-50 dark:hover:bg-[#1A1A1A]">
                            <Td>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-brand-light dark:bg-[#262626] border border-gray-200 dark:border-[#333] flex items-center justify-center text-xs font-bold text-brand-dark dark:text-white">
                                        {company.logo}
                                    </div>
                                    <span className="font-bold text-brand-dark dark:text-white text-sm">{company.name}</span>
                                </div>
                            </Td>
                            <Td className="text-gray-600 dark:text-gray-300 text-xs">{company.sector}</Td>
                            <Td className="text-right font-mono text-brand-dark dark:text-white">{company.transactions.toLocaleString()}</Td>
                            <Td className="text-right font-mono text-gray-600 dark:text-gray-300">CHF {company.volume.toLocaleString()}</Td>
                            <Td className="text-center">
                                <span className="inline-flex items-center justify-center bg-gray-100 dark:bg-[#262626] text-gray-600 dark:text-gray-300 rounded-full px-2 py-0.5 text-xs font-bold border border-gray-200 dark:border-gray-800">
                                    {company.activeChannels}
                                </span>
                            </Td>
                            <Td className="text-right">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-black border ${
                                    company.status === 'Active' 
                                    ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/30' 
                                    : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-[#262626] dark:text-gray-400 dark:border-[#333]'
                                }`}>
                                    {company.status}
                                </span>
                            </Td>
                        </Tr>
                    )) : (
                        <Tr>
                            <Td colSpan={6}>
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <Search size={24} className="text-gray-300 dark:text-gray-600 mb-3" />
                                    <p className="text-sm text-gray-500 max-w-[300px]">
                                        We couldn't find any companies matching your search.
                                    </p>
                                </div>
                            </Td>
                        </Tr>
                    )}
                </Tbody>
            </Table>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
