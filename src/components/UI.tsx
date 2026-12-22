
import React, { useState, useRef, useEffect } from 'react';
import { RADII, TRANSITIONS, SHADOWS } from '../constants/theme';
import { ChevronDown, Check, ChevronRight, ArrowLeft, Info } from './Icons';
import { getWcDesignSystem } from '../wc/core';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'white' | 'dark' | 'glass';
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  overflowHidden?: boolean;
}

const LocalCard: React.FC<CardProps> = ({ 
  children, 
  className = '', 
  variant = 'white', 
  onClick,
  overflowHidden = false
}) => {
  const variants = {
    // Updated dark mode to #111111 for surface with subtle #262626 border
    white: `bg-white border border-gray-200 dark:bg-[#111111] dark:border-[#262626] ${SHADOWS.md}`,
    dark: `bg-[#111111] text-white border border-[#262626] ${SHADOWS.md}`,
    glass: 'bg-white/90 backdrop-blur-md border border-gray-200',
  };

  return (
    <div 
      onClick={onClick}
      className={`${RADII.standard} ${variants[variant]} ${className} ${overflowHidden ? 'overflow-hidden' : ''} ${onClick ? 'cursor-pointer hover:border-brand-dark/30 dark:hover:border-brand-medium hover:-translate-y-0.5 transition-transform duration-300' : ''}`}
    >
      {children}
    </div>
  );
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

const LocalButton: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md',
  className = '',
  ...props 
}) => {
  const base = `font-semibold ${TRANSITIONS} flex items-center justify-center whitespace-nowrap active:scale-[0.98] ${RADII.element}`;
  
  const variants = {
    primary: 'bg-[#474D22] text-white hover:bg-[#3A3F1C] border border-transparent',
    secondary: 'bg-[#393939] text-white hover:bg-[#4c4c4c]',
    outline: 'bg-transparent border border-[#474D22] text-[#474D22] hover:bg-[#474D22]/5 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-[#262626] dark:hover:border-gray-400',
    ghost: 'bg-transparent text-[#474D22] hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-[#262626] dark:hover:border-gray-400 dark:hover:text-white',
  };

  const sizes = {
    sm: 'px-4 h-8 text-xs',
    md: 'px-5 h-10 text-sm', 
    lg: 'px-8 h-12 text-base', 
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
};

const LocalToggle: React.FC<{ 
  label: string; 
  enabled: boolean; 
  onChange: (v: boolean) => void;
  className?: string;
  labelClassName?: string;
}> = ({ label, enabled, onChange, className = '', labelClassName = '' }) => (
  <div className={`flex items-center gap-3 ${className}`}>
    <button 
      onClick={() => onChange(!enabled)}
      className={`relative w-11 h-6 transition-colors duration-300 focus:outline-none rounded-full ${enabled ? 'bg-[#474D22]' : 'bg-gray-200 dark:bg-[#333333]'}`}
    >
      <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 ${enabled ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
    {label && <span className={`text-xs font-bold text-gray-700 dark:text-gray-300 ${labelClassName}`}>{label}</span>}
  </div>
);

export const Radio: React.FC<{ 
  label: string; 
  checked: boolean; 
  onClick: () => void; 
  icon?: React.ReactNode;
}> = ({ label, checked, onClick, icon }) => (
  <button 
    onClick={onClick}
    className="flex items-center gap-2 group focus:outline-none"
  >
    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${checked ? 'border-[#474D22]' : 'border-gray-300 dark:border-[#444] group-hover:border-gray-400'}`}>
      {checked && <div className="w-2.5 h-2.5 rounded-full bg-[#474D22]" />}
    </div>
    <span className={`text-sm font-medium flex items-center gap-2 ${checked ? 'text-[#474D22] dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
      {label}
      {icon}
    </span>
  </button>
);

const LocalSelectionCard: React.FC<{
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}> = ({ selected, onClick, children, className = '' }) => (
  <div
    onClick={onClick}
    className={`cursor-pointer border-2 ${RADII.standard} px-6 py-4 flex items-center gap-4 transition-all duration-200 min-w-[200px] justify-center ${
      selected
        ? 'border-[#474D22] bg-white dark:bg-[#1A1A1A] text-[#474D22] dark:text-white shadow-none'
        : 'border-gray-200 dark:border-[#262626] bg-white dark:bg-[#111111] text-gray-500 hover:border-gray-300 dark:hover:border-[#333]'
    } ${className}`}
  >
    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
      selected ? 'border-[#474D22]' : 'border-gray-300 dark:border-[#444]'
    }`}>
      {selected && <div className="w-2.5 h-2.5 rounded-full bg-[#474D22]" />}
    </div>
    <span className="text-xs font-bold">{children}</span>
  </div>
);

interface CustomSelectProps {
  label: string;
  value: string;
  options: string[];
  onSelect: (val: string) => void;
  placeholder?: string;
  className?: string;
}

const LocalCustomSelect: React.FC<CustomSelectProps> = ({ label, value, options, onSelect, placeholder, className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`relative flex flex-col gap-1.5 ${className}`} ref={containerRef}>
      <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">{label}</label>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between bg-white dark:bg-[#161616] border px-4 h-11 text-sm cursor-pointer transition-all ${RADII.element} ${
          isOpen ? 'border-[#474D22] ring-2 ring-[#474D22]/10' : 'border-gray-200 hover:border-gray-300 dark:border-[#333] dark:hover:border-[#444]'
        }`}
      >
        <span className="truncate text-[#161616] dark:text-gray-200 font-medium">{value || placeholder}</span>
        <ChevronDown size={16} className={`text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && (
        <div className={`absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#161616] z-[100] border border-gray-100 dark:border-[#333] ${RADII.element} overflow-hidden p-1 shadow-lg`}>
          <div className="max-h-60 overflow-y-auto custom-scrollbar">
            {options.map((option) => (
              <div
                key={option}
                onClick={() => {
                  onSelect(option);
                  setIsOpen(false);
                }}
                className={`px-3 py-2.5 flex items-center text-sm font-medium cursor-pointer rounded-md transition-colors ${value === option ? 'bg-brand-light/50 dark:bg-[#262626] text-[#474D22] dark:text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626]'}`}
              >
                {option}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const LocalSelect: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }> = ({ label, ...props }) => (
  <div className="space-y-1.5 flex-1">
    {label && <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">{label}</label>}
    <div className="relative">
      <select 
        {...props}
        className={`w-full bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#333] ${RADII.element} px-4 h-11 text-sm font-medium text-[#161616] dark:text-gray-200 focus:outline-none focus:border-[#474D22] focus:ring-2 focus:ring-[#474D22]/10 transition-all appearance-none cursor-pointer ${props.className || ''}`}
      >
        {props.children}
      </select>
      <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
    </div>
  </div>
);

interface BreadcrumbItem {
  label: string;
  active?: boolean;
}

interface PageHeaderProps {
  title: string;
  breadcrumbs: BreadcrumbItem[];
  actions?: React.ReactNode;
  onBack?: () => void;
}

const LocalPageHeader: React.FC<PageHeaderProps> = ({ title, breadcrumbs, actions, onBack }) => (
  <div className="flex flex-col gap-1.5 mb-4 pb-1">
    <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500 dark:text-gray-400">
      {breadcrumbs.map((crumb, idx) => (
        <React.Fragment key={crumb.label}>
          <span className={idx === breadcrumbs.length - 1 ? 'text-[#474D22] dark:text-white' : 'hover:text-[#161616] dark:hover:text-gray-300 cursor-pointer transition-colors'}>
            {crumb.label}
          </span>
          {idx < breadcrumbs.length - 1 && (
            <ChevronRight size={10} className="text-gray-300 dark:text-gray-600" />
          )}
        </React.Fragment>
      ))}
    </div>
    
    <div className="flex items-center justify-between mt-1">
      <div className="flex items-center gap-4">
        {onBack && (
          <button 
            onClick={onBack}
            className="w-10 h-10 flex items-center justify-center text-[#474D22] dark:text-white bg-white dark:bg-[#111111] border border-gray-200 dark:border-[#262626] hover:border-gray-300 dark:hover:border-[#444] rounded-full transition-all"
            title="Go Back"
          >
            <ArrowLeft size={20} strokeWidth={2.5} />
          </button>
        )}
        <h1 className="text-3xl font-light text-[#161616] dark:text-white tracking-tight">
          {title}
        </h1>
      </div>
      {actions && <div className="flex items-center gap-3">{actions}</div>}
    </div>
  </div>
);

const LocalTable: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`overflow-x-auto w-full min-h-[400px]`}>
    <table className={`w-full text-left border-collapse ${className}`}>
      {children}
    </table>
  </div>
);

const LocalThead: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <thead className={`bg-[#F9FAFB] dark:bg-[#161616] border-b border-gray-200 dark:border-[#262626] ${className}`}>
    {children}
  </thead>
);

const LocalTbody: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <tbody className={`divide-y divide-gray-100 dark:divide-[#1A1A1A] ${className}`}>
    {children}
  </tbody>
);

const LocalTr: React.FC<{ children: React.ReactNode; className?: string; isHeader?: boolean; onClick?: React.MouseEventHandler<HTMLTableRowElement> }> = ({ children, className = '', isHeader = false, onClick }) => (
  <tr 
    onClick={onClick}
    className={`${!isHeader ? 'hover:bg-gray-50 dark:hover:bg-[#1A1A1A] transition-colors duration-150' : ''} ${onClick ? 'cursor-pointer' : ''} ${className}`}
  >
    {children}
  </tr>
);

const LocalTh: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <th className={`px-6 py-3 h-auto min-h-[48px] align-middle text-[10px] font-bold text-gray-500 dark:text-gray-400 whitespace-nowrap ${className}`}>
    {children}
  </th>
);

const LocalTd: React.FC<React.TdHTMLAttributes<HTMLTableDataCellElement>> = ({ children, className = '', ...props }) => (
  <td className={`px-6 py-4 h-auto text-sm font-medium text-[#161616] dark:text-gray-300 ${className}`} {...props}>
    {children}
  </td>
);

export const Badge: React.FC<{ children: React.ReactNode; className?: string; color?: string }> = ({ 
  children, 
  className = '',
  color
}) => (
  <div 
    className={`px-2.5 py-1 flex items-center justify-center shrink-0 text-[10px] font-bold ${RADII.tiny} ${className}`}
    style={color ? { backgroundColor: color, color: '#fff' } : {}}
  >
    {children}
  </div>
);

const LocalInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input 
    {...props}
    className={`w-full bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#333] ${RADII.element} px-4 h-11 text-sm font-medium text-[#161616] dark:text-gray-200 focus:outline-none focus:border-[#474D22] focus:ring-2 focus:ring-[#474D22]/10 placeholder:text-gray-400 dark:placeholder:text-gray-600 transition-all ${props.className || ''}`}
  />
);

const LocalModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;
}> = ({ isOpen, onClose, title, children, footer, maxWidth = 'max-w-md' }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className={`bg-white dark:bg-[#111111] border border-gray-200 dark:border-[#262626] rounded-lg shadow-xl w-full ${maxWidth} flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-[#262626]">
          <h2 className="text-lg font-bold text-[#161616] dark:text-white">{title}</h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
        <div className="p-6 overflow-y-auto custom-scrollbar">
          {children}
        </div>
        {footer && (
          <div className="px-6 py-4 border-t border-gray-100 dark:border-[#262626] bg-gray-50 dark:bg-[#161616] rounded-b-lg flex justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export const TableSkeleton = () => (
  <Table>
    <Thead>
      <Tr isHeader>
         <Th className="w-[10%]"><div className="h-4 bg-gray-200 dark:bg-[#2A2A2A] rounded-[4px] w-full max-w-[80px]"></div></Th>
         <Th className="w-[20%]"><div className="h-4 bg-gray-200 dark:bg-[#2A2A2A] rounded-[4px] w-full max-w-[120px]"></div></Th>
         <Th className="w-[20%]"><div className="h-4 bg-gray-200 dark:bg-[#2A2A2A] rounded-[4px] w-full max-w-[100px]"></div></Th>
         <Th className="w-[20%]"><div className="h-4 bg-gray-200 dark:bg-[#2A2A2A] rounded-[4px] w-full max-w-[140px]"></div></Th>
         <Th className="w-[15%]"><div className="h-4 bg-gray-200 dark:bg-[#2A2A2A] rounded-[4px] w-full max-w-[80px]"></div></Th>
         <Th className="w-[15%]"><div className="h-4 bg-gray-200 dark:bg-[#2A2A2A] rounded-[4px] w-full max-w-[60px] ml-auto"></div></Th>
      </Tr>
    </Thead>
    <Tbody>
      {[...Array(5)].map((_, i) => (
        <Tr key={i} className="animate-pulse">
           <Td>
              <div className="flex items-center gap-3 w-[100%]">
                <div className="h-6 w-6 bg-gray-100 dark:bg-[#222] rounded flex-shrink-0"></div>
                <div className="h-4 bg-gray-100 dark:bg-[#222] rounded-[4px] w-full max-w-[60px]"></div>
              </div>
           </Td>
           <Td><div className="h-4 bg-gray-100 dark:bg-[#222] rounded-[4px] w-[80%]"></div></Td>
           <Td><div className="h-4 bg-gray-100 dark:bg-[#222] rounded-[4px] w-[60%]"></div></Td>
           <Td><div className="h-4 bg-gray-100 dark:bg-[#222] rounded-[4px] w-[70%]"></div></Td>
           <Td><div className="h-6 bg-gray-100 dark:bg-[#222] rounded-full w-full max-w-[80px]"></div></Td>
           <Td><div className="h-6 bg-gray-100 dark:bg-[#222] rounded-[4px] w-[40px] ml-auto"></div></Td>
        </Tr>
      ))}
    </Tbody>
  </Table>
);

export const PageSkeleton = () => (
  <div className="p-6 max-w-[1920px] mx-auto space-y-6">
    <div className="flex flex-col gap-3 mb-8 animate-pulse">
      <div className="h-8 bg-gray-200 dark:bg-[#1A1A1A] rounded-[4px] w-64"></div>
      <div className="h-4 bg-gray-200 dark:bg-[#1A1A1A] rounded-[4px] w-32"></div>
    </div>
    
    <div className="flex items-center gap-4 mb-6 animate-pulse">
       <div className="h-10 bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#333] rounded-[6px] w-[300px]"></div>
       <div className="h-10 bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#333] rounded-[6px] w-[180px]"></div>
       <div className="h-10 bg-white dark:bg-[#161616] border border-gray-200 dark:border-[#333] rounded-[6px] w-[220px] ml-auto"></div>
    </div>

    <div className="bg-white dark:bg-[#161616] border border-gray-100 dark:border-[#333] rounded-[6px] shadow-sm flex flex-col mt-6 overflow-hidden">
        <TableSkeleton />
    </div>
  </div>
);

const LocalInfoTooltip = ({ text }: { text: string }) => {
  return (
    <div className="relative group inline-flex items-center ml-1.5 cursor-help">
      <Info size={12} className="text-brand-medium hover:text-brand-dark transition-colors" />
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[200px] md:max-w-[250px] bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#333] p-3 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 z-[100] scale-95 group-hover:scale-100 origin-bottom">
        <p className="text-[10px] text-gray-600 dark:text-gray-300 font-medium whitespace-pre-wrap">{text}</p>
        <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-white dark:bg-[#1A1A1A] border-b border-r border-gray-200 dark:border-[#333] rotate-45 -mt-[5px]"></div>
      </div>
    </div>
  );
};

/* ===========================================================================
 * Design-system adapters
 *
 * Every export keeps its props, but when the shared web component library is
 * loaded the look comes from its design system (web_component_library/design-system),
 * the same components the library's own screens use. When the library is offline the
 * Local* versions above are rendered instead, so the admin keeps working on its own.
 *
 * The choice is made once at startup (see src/wc/core.ts), so it never flips while
 * the app runs. For new code you can use the design system directly:
 *   const DS = getWcDesignSystem();  // DS.Button, DS.DataTable, DS.Tabs …
 * ========================================================================= */

const cnx = (...parts: unknown[]): string => {
  const DS = getWcDesignSystem();
  return DS?.cn ? DS.cn(...parts) : parts.filter(Boolean).join(' ');
};

export const Card: React.FC<CardProps> = (props) => {
  const DS = getWcDesignSystem();
  if (!DS) return <LocalCard {...props} />;
  const { children, className = '', variant = 'white', onClick, overflowHidden = false } = props;
  const variants = {
    white: '',
    dark: 'bg-[#111111] text-white border-[#262626]',
    glass: 'bg-white/90 backdrop-blur-md',
  };
  return (
    <DS.Card
      padding="none"
      interactive={!!onClick}
      onClick={onClick}
      className={cnx(variants[variant], overflowHidden && 'overflow-hidden', className)}
    >
      {children}
    </DS.Card>
  );
};

export const Button: React.FC<ButtonProps> = ({ type, ...props }) => {
  const DS = getWcDesignSystem();
  if (!DS) return <LocalButton type={type} {...props} />;
  // The admin's buttons had no default type, i.e. the browser default "submit". Keep that.
  return <DS.Button type={type ?? 'submit'} {...props} />;
};

type ToggleProps = React.ComponentProps<typeof LocalToggle>;

export const Toggle: React.FC<ToggleProps> = (props) => {
  const DS = getWcDesignSystem();
  if (!DS) return <LocalToggle {...props} />;
  const { label, enabled, onChange, className = '', labelClassName = '' } = props;
  return (
    <div className={cnx('flex items-center gap-3', className)}>
      <DS.Switch checked={enabled} onCheckedChange={onChange} legacyButtonRole aria-label={label || undefined} />
      {label && (
        <span className={cnx('text-xs font-bold text-gray-700 dark:text-gray-300', labelClassName)}>{label}</span>
      )}
    </div>
  );
};

type SelectionCardProps = React.ComponentProps<typeof LocalSelectionCard>;

export const SelectionCard: React.FC<SelectionCardProps> = (props) => {
  const DS = getWcDesignSystem();
  if (!DS) return <LocalSelectionCard {...props} />;
  const { selected, onClick, children, className = '' } = props;
  return (
    <DS.SelectionCard
      selected={selected}
      onClick={onClick}
      indicator="radio"
      layout="inline"
      className={cnx('min-w-[200px] justify-center', className)}
    >
      <span className="text-xs font-bold">{children}</span>
    </DS.SelectionCard>
  );
};

export const CustomSelect: React.FC<CustomSelectProps> = (props) => {
  const DS = getWcDesignSystem();
  if (!DS) return <LocalCustomSelect {...props} />;
  const { label, value, options, onSelect, placeholder, className = '' } = props;
  return (
    <DS.Combobox
      label={label}
      value={value}
      options={options || []}
      onChange={onSelect}
      placeholder={placeholder}
      className={className}
    />
  );
};

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string };

export const Select: React.FC<SelectProps> = (props) => {
  const DS = getWcDesignSystem();
  if (!DS) return <LocalSelect {...props} />;
  const { label, size: _size, ...rest } = props;
  return <DS.Select label={label} containerClassName="flex-1" {...rest} />;
};

export const PageHeader: React.FC<PageHeaderProps> = (props) => {
  const DS = getWcDesignSystem();
  if (!DS) return <LocalPageHeader {...props} />;
  const { title, breadcrumbs, actions, onBack } = props;
  return (
    <DS.PageHeader
      className="mb-4"
      title={title}
      actions={actions}
      onBack={onBack}
      backLabel="Go Back"
      breadcrumbs={breadcrumbs.map((c) => ({ label: c.label }))}
    />
  );
};

type TablePartProps = { children: React.ReactNode; className?: string };

export const Table: React.FC<TablePartProps> = (props) => {
  const DS = getWcDesignSystem();
  if (!DS) return <LocalTable {...props} />;
  // min-h keeps the old page height while rows load (and room for row menus).
  return <DS.Table containerClassName="min-h-[400px]" className={props.className}>{props.children}</DS.Table>;
};

export const Thead: React.FC<TablePartProps> = (props) => {
  const DS = getWcDesignSystem();
  return DS ? <DS.Thead className={props.className}>{props.children}</DS.Thead> : <LocalThead {...props} />;
};

export const Tbody: React.FC<TablePartProps> = (props) => {
  const DS = getWcDesignSystem();
  return DS ? <DS.Tbody className={props.className}>{props.children}</DS.Tbody> : <LocalTbody {...props} />;
};

export const Tr: React.FC<TablePartProps & { isHeader?: boolean; onClick?: React.MouseEventHandler<HTMLTableRowElement> }> = (
  props,
) => {
  const DS = getWcDesignSystem();
  if (!DS) return <LocalTr {...props} />;
  const { children, className = '', isHeader = false, onClick } = props;
  return (
    <DS.Tr
      onClick={onClick}
      interactive={!!onClick}
      className={cnx(isHeader && 'hover:bg-transparent dark:hover:bg-transparent', className)}
    >
      {children}
    </DS.Tr>
  );
};

export const Th: React.FC<TablePartProps> = (props) => {
  const DS = getWcDesignSystem();
  return DS ? <DS.Th className={props.className}>{props.children}</DS.Th> : <LocalTh {...props} />;
};

export const Td: React.FC<React.TdHTMLAttributes<HTMLTableDataCellElement>> = (props) => {
  const DS = getWcDesignSystem();
  return DS ? <DS.Td {...props} /> : <LocalTd {...props} />;
};

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => {
  const DS = getWcDesignSystem();
  if (!DS) return <LocalInput {...props} />;
  const { size: _size, ...rest } = props;
  return <DS.Input containerClassName="w-full" {...rest} />;
};

type ModalProps = React.ComponentProps<typeof LocalModal>;

export const Modal: React.FC<ModalProps> = (props) => {
  const DS = getWcDesignSystem();
  if (!DS) return <LocalModal {...props} />;
  const { isOpen, onClose, title, children, footer, maxWidth = 'max-w-md' } = props;
  return (
    <DS.Modal
      open={isOpen}
      onClose={onClose}
      title={title}
      footer={footer}
      portal={false}
      className={maxWidth}
      bodyClassName="p-6"
    >
      {children}
    </DS.Modal>
  );
};

export const InfoTooltip = ({ text }: { text: string }) => {
  const DS = getWcDesignSystem();
  return DS ? <DS.InfoTooltip content={text} /> : <LocalInfoTooltip text={text} />;
};
