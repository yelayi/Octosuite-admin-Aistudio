import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { cn } from '../cn';
import { motion, type } from '../tokens';

export interface NavItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  /** Nested items. Up to two levels below the top level are styled. */
  children?: NavItem[];
  disabled?: boolean;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

export interface SidebarProps {
  sections: NavSection[];
  activeId: string;
  onSelect: (id: string) => void;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

const containsActive = (item: NavItem, activeId: string): boolean =>
  item.id === activeId || !!item.children?.some((c) => containsActive(c, activeId));

/**
 * Sidebar with nested groups.
 * Level 0: icon + label, h-10, active = grey fill + 3px olive left border (as in the admin Sidebar).
 * Level 1: indented label, active = olive text + dot.
 * Level 2: further indented, smaller text, guide line on the left.
 */
export const Sidebar: React.FC<SidebarProps> = ({ sections, activeId, onSelect, collapsed, onToggleCollapsed, header, footer, className }) => {
  const [open, setOpen] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    const walk = (items: NavItem[]) =>
      items.forEach((i) => {
        if (i.children) {
          initial[i.id] = containsActive(i, activeId);
          walk(i.children);
        }
      });
    sections.forEach((s) => walk(s.items));
    return initial;
  });

  // Open the groups that contain the active item whenever it changes (e.g. via scroll-spy or routing).
  useEffect(() => {
    const opened: Record<string, boolean> = {};
    const walk = (items: NavItem[]) =>
      items.forEach((i) => {
        if (i.children) {
          if (containsActive(i, activeId)) opened[i.id] = true;
          walk(i.children);
        }
      });
    sections.forEach((s) => walk(s.items));
    if (Object.keys(opened).length) setOpen((o) => ({ ...o, ...opened }));
  }, [activeId, sections]);

  const toggle = (id: string) => setOpen((o) => ({ ...o, [id]: !o[id] }));

  const renderItem = (item: NavItem, level: number): React.ReactNode => {
    const hasChildren = !!item.children?.length;
    const isOpen = !!open[item.id];
    const active = item.id === activeId;
    const branchActive = hasChildren && containsActive(item, activeId);

    const onClick = () => {
      if (hasChildren && !collapsed) toggle(item.id);
      else if (hasChildren && collapsed) onSelect(item.children![0].id);
      else onSelect(item.id);
    };

    if (level === 0) {
      const button = (
        <button
          type="button"
          disabled={item.disabled}
          onClick={onClick}
          aria-expanded={hasChildren ? isOpen : undefined}
          aria-current={active ? 'page' : undefined}
          title={collapsed ? item.label : undefined}
          className={cn(
            'w-full flex items-center h-10 border-l-[3px] disabled:opacity-40',
            motion.base,
            collapsed ? 'justify-center px-0' : 'justify-between pl-5 pr-4',
            active
              ? 'bg-gray-100 dark:bg-brand-text font-bold text-[#161616] dark:text-white border-brand-dark dark:border-brand-medium'
              : cn(
                  'border-transparent hover:bg-gray-50 dark:hover:bg-brand-hover-dark hover:text-[#161616] dark:hover:text-white',
                  branchActive ? 'text-[#161616] dark:text-white font-bold' : 'text-gray-600 dark:text-gray-400',
                ),
          )}
        >
          <span className="flex items-center min-w-0">
            {item.icon && (
              <span className={cn('shrink-0', !collapsed && 'mr-3', (active || branchActive) && 'text-brand-dark dark:text-white')}>{item.icon}</span>
            )}
            {!collapsed && <span className="text-sm font-medium truncate">{item.label}</span>}
          </span>
          {!collapsed && (
            <span className="flex items-center gap-2 shrink-0">
              {item.badge !== undefined && <NavBadge value={item.badge} />}
              {hasChildren && <ChevronDown size={14} className={cn('text-gray-400 transition-transform', isOpen && 'rotate-180')} />}
            </span>
          )}
        </button>
      );
      return (
        <li key={item.id}>
          {button}
          {hasChildren && isOpen && !collapsed && (
            <ul className="py-1 ds-menu-stagger">{item.children!.map((c) => renderItem(c, level + 1))}</ul>
          )}
        </li>
      );
    }

    // Nested levels
    return (
      <li key={item.id}>
        <button
          type="button"
          disabled={item.disabled}
          onClick={onClick}
          aria-expanded={hasChildren ? isOpen : undefined}
          aria-current={active ? 'page' : undefined}
          className={cn(
            'w-full flex items-center justify-between pr-4 transition-colors disabled:opacity-40',
            level === 1 ? 'h-9 pl-[52px] text-[13px]' : 'h-8 pl-[68px] text-xs',
            active
              ? 'text-brand-dark dark:text-brand-light-green font-bold'
              : branchActive
                ? 'text-[#161616] dark:text-white font-semibold'
                : 'text-gray-500 dark:text-gray-400 font-medium hover:text-[#161616] dark:hover:text-white hover:bg-gray-50 dark:hover:bg-brand-hover-dark',
          )}
        >
          <span className="relative flex items-center gap-2 min-w-0">
            <span
              className={cn(
                'absolute -left-4 w-1.5 h-1.5 rounded-full',
                active ? 'bg-brand-dark dark:bg-brand-light-green' : 'bg-transparent',
              )}
            />
            <span className="truncate">{item.label}</span>
          </span>
          <span className="flex items-center gap-2 shrink-0">
            {item.badge !== undefined && <NavBadge value={item.badge} />}
            {hasChildren && <ChevronDown size={12} className={cn('text-gray-400 transition-transform', isOpen && 'rotate-180')} />}
          </span>
        </button>
        {hasChildren && isOpen && (
          <ul className="relative before:absolute before:left-[56px] before:top-0 before:bottom-1 before:w-px before:bg-gray-200 dark:before:bg-brand-border-dark">
            {item.children!.map((c) => renderItem(c, level + 1))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-white dark:bg-brand-black border-r border-gray-200 dark:border-brand-border-dark text-[#161616] dark:text-gray-200 overflow-hidden flex-shrink-0',
        motion.base,
        collapsed ? 'w-[3.5rem]' : 'w-[17rem]',
        className,
      )}
    >
      {header && (
        <div className={cn('h-12 flex items-center border-b border-gray-200 dark:border-brand-border-dark', collapsed ? 'justify-center' : 'px-5')}>
          {header}
        </div>
      )}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar py-4 space-y-5">
        {sections.map((section, i) => (
          <div key={i}>
            {section.title && !collapsed && <p className={cn(type.overline, 'px-5 mb-2')}>{section.title}</p>}
            {section.title && collapsed && i > 0 && <div className="mx-3 mb-3 h-px bg-gray-200 dark:bg-brand-border-dark" />}
            <ul className="space-y-0.5">{section.items.map((item) => renderItem(item, 0))}</ul>
          </div>
        ))}
      </nav>
      {onToggleCollapsed && (
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="h-10 flex items-center justify-center gap-2 border-t border-gray-200 dark:border-brand-border-dark text-gray-500 hover:text-[#161616] dark:hover:text-white hover:bg-gray-50 dark:hover:bg-brand-hover-dark transition-colors"
        >
          {collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}
          {!collapsed && <span className="text-[10px] font-bold">Collapse</span>}
        </button>
      )}
      {footer && !collapsed && (
        <div className="h-12 border-t border-gray-200 dark:border-brand-border-dark flex items-center justify-center px-4">{footer}</div>
      )}
    </aside>
  );
};

const NavBadge: React.FC<{ value: string | number }> = ({ value }) => (
  <span className="px-1.5 min-w-[18px] h-[18px] inline-flex items-center justify-center rounded-full bg-brand-dark text-white dark:bg-brand-medium text-[10px] font-bold">
    {value}
  </span>
);
