import React, { useState } from 'react';
import { Period } from '../types';
import { RefreshCw, TrendingUp, Info, ArrowRight, Zap, Globe, Upload, Check } from '../components/Icons';
import FlowDiagram from '../components/FlowDiagram';

// Import external data modules
import { useTranslation } from '../contexts/LanguageContext';
import { insightsData } from '../data/insights';
import { PageSkeleton } from '../components/UI';

const PeriodSelector: React.FC<{ active: Period; onChange: (p: Period) => void }> = ({ active, onChange }) => {
  const periods: Period[] = ['1h', '4h', 'Day', 'Week', 'Month', 'Year'];
  return (
    <div className="flex bg-brand-light p-1.5 rounded-[10px] shadow-inner border border-brand-light/20">
      {periods.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          className={`px-6 py-2 rounded-[8px] text-sm font-bold transition-all ${
            active === p 
              ? 'bg-brand-dark text-white shadow-md' 
              : 'text-brand-medium hover:text-brand-dark'
          }`}
        >
          {p}
        </button>
      ))}
    </div>
  );
};

const AggregatedFlow: React.FC<{ period: Period }> = ({ period }) => {
  const { t } = useTranslation();
  const multiplier = period === '1h' ? 1 : period === 'Day' ? 12 : period === 'Month' ? 300 : 3600;
  const val = (n: number) => Math.floor(n * multiplier).toLocaleString();

  return (
    <div className="bg-brand-white rounded-[10px] border border-brand-light p-12 shadow-sm relative overflow-hidden h-[550px] flex items-center justify-center">
      <div className="absolute top-8 left-10 flex items-center space-x-3">
         <div className="w-3 h-3 rounded-full bg-brand-bright animate-pulse"></div>
         <span className="text-xs font-black text-brand-medium opacity-60">{t('distribution_engine_analysis') || 'Distribution Engine Analysis'}</span>
      </div>
      <div className="relative w-full max-w-6xl flex items-center gap-10">
        <div className="flex-shrink-0 z-10">
           <div className="bg-[#474D22] p-7 rounded-xl shadow-xl text-center text-white min-w-[210px]">
              <Upload className="mx-auto mb-4 text-brand-bright" size={24} />
              <p className="text-[10px] font-black text-brand-bright/90 mb-1.5">Primary Ingestion</p>
              <p className="text-3xl font-black tracking-tight">{val(4520)}</p>
           </div>
        </div>
        <div className="flex-1 h-[400px] relative">
          <svg viewBox="0 0 500 400" className="w-full h-full">
            <path d="M 0 200 C 150 200, 250 140, 500 140" fill="none" stroke="#474D22" strokeWidth="32" className="opacity-40" />
            <circle r="5" fill="#474D22">
              <animateMotion dur="3s" repeatCount="indefinite" path="M 0 200 C 150 200, 250 140, 500 140" />
            </circle>
          </svg>
        </div>
      </div>
    </div>
  );
};

const DashboardIII: React.FC = () => {
  const { t } = useTranslation();
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('Day');
  const multiplier = selectedPeriod === 'Day' ? 12 : 1;
  const val = (n: number) => Math.floor(n * multiplier).toLocaleString();
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="p-12 max-w-[1800px] mx-auto space-y-12 animate-in fade-in duration-1000">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8 border-b border-brand-light pb-10">
        <div>
          <h1 className="text-5xl font-extrabold text-brand-dark tracking-tighter">{t('topology_analysis') || 'Topology Analysis'}</h1>
          <p className="text-brand-medium text-lg mt-3 font-medium opacity-80">Network flow samples across temporal dimensions.</p>
        </div>
        <PeriodSelector active={selectedPeriod} onChange={setSelectedPeriod} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="lg:col-span-2 space-y-6">
           <AggregatedFlow period={selectedPeriod} />
        </div>

        <div className="space-y-6">
           <FlowDiagram />
        </div>

        <div className="space-y-6">
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 h-full">
              {insightsData.metrics.map((metric) => (
                <div key={metric.id} className="bg-brand-white border border-brand-light p-8 rounded-xl shadow-sm flex flex-col justify-between group hover:border-brand-bright transition-all">
                   <div>
                      <div className="w-14 h-14 bg-brand-light rounded-xl flex items-center justify-center mb-6">
                        {metric.id === 'latency' ? <TrendingUp size={28} /> : <Globe size={28} />}
                      </div>
                      <p className="text-xs font-bold text-brand-medium mb-2">{metric.label}</p>
                      <p className="text-4xl font-black text-brand-dark">{metric.value}</p>
                   </div>
                   <div className="mt-8 pt-6 border-t border-brand-light text-[11px] font-bold text-brand-medium/50 flex justify-between">
                      <span>{metric.target || metric.locations?.join(' • ')}</span>
                      {metric.status && <span className="text-brand-bright font-black">{metric.status}</span>}
                   </div>
                </div>
              ))}

              <div className="sm:col-span-2 bg-brand-dark text-white p-10 rounded-xl shadow-xl relative overflow-hidden group">
                 <p className="text-xs font-black text-brand-bright mb-4">{insightsData.ecosystem.label}</p>
                 <h5 className="text-4xl font-black tracking-tight">{val(insightsData.ecosystem.baseValue)} Docs</h5>
                 <p className="text-sm font-medium text-white/50 mt-3">Global network integrity at {insightsData.ecosystem.integrity}</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardIII;