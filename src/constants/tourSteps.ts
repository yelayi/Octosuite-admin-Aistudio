import React from 'react';
import { TourStep } from '../contexts/TourContext';

export interface ExtendedTourStep extends TourStep {
  // We don't necessarily need to extend it here if we define nextTour properties alongside steps
}

export const DASHBOARD_TOUR_STEPS: TourStep[] = [
  {
    target: '.tour-step-sidebar',
    title: 'Navigation Menu',
    content: 'Navigate through different sections of the platform including Settings, Dashboards, and Document processing logs.',
    placement: 'right'
  },
  {
    target: '.tour-step-search',
    title: 'Global Search',
    content: 'Quickly find documents, invoices, settings, and users across your entire organization.',
    placement: 'bottom'
  },
  {
    target: '.tour-step-kpis',
    title: 'Dashboard Metrics',
    content: 'Monitor your document processing health, throughput numbers, and error rates at a glance.',
    placement: 'bottom'
  },
  {
    target: '.tour-step-flow',
    title: 'Processing Flow',
    content: 'Visualize how documents enter the system, get processed by the core engine, and successfully route to endpoints.',
    placement: 'top'
  }
];

export const COMPANIES_TOUR_STEPS: TourStep[] = [
  {
    target: '.tour-step-company-filters',
    title: 'Company Filters',
    content: 'Quickly filter companies by their status. Switch between active and onboarding tenants.',
    placement: 'bottom'
  },
  {
    target: '.tour-step-company-search',
    title: 'Search Companies',
    content: 'Filter the list by company name or identifier seamlessly.',
    placement: 'left'
  },
  {
    target: '.tour-step-company-add',
    title: 'Add Company',
    content: 'Click here to onboard a new tenant or add a new company profile to the platform.',
    placement: 'bottom'
  },
  {
    target: '.tour-step-company-table',
    title: 'Company Directory',
    content: 'Click on any company to manage settings, users, or integration profiles.',
    placement: 'top'
  }
];

export const COMPANY_DETAIL_TOUR_STEPS: TourStep[] = [
  {
    target: '.tour-step-company-header',
    title: 'Company Profile',
    content: 'This is the company profile view. At the top, you can see the tenant and their current status.',
    placement: 'bottom'
  },
  {
    target: '.tour-step-company-overview-stats',
    title: 'Key Metrics',
    content: 'Quickly see total invoice volumes processed, active endpoints, and user count for this tenant.',
    placement: 'left'
  },
  {
    target: '.tour-step-company-tab-USERS',
    title: 'Users Management',
    content: 'Navigate here to view, add, or remove users associated with this company.',
    placement: 'bottom',
    clickTargetOnNext: true
  },
  {
    target: '.tour-step-company-users',
    title: 'Users List',
    content: 'Manage role assignments and view user activity details directly from this panel.',
    placement: 'top'
  },
  {
    target: '.tour-step-company-tab-PROCESS_CONFIGURATION',
    title: 'Process Automation',
    content: 'Navigate here to manage inbound and outbound document mappings, translation rules, and automation behaviors.',
    placement: 'bottom',
    clickTargetOnNext: true
  },
  {
    target: '.tour-step-company-tab-CHANNELS',
    title: 'Channel Configuration',
    content: 'Set up delivery endpoints like eBill or email, and configure how documents are routed for this tenant.',
    placement: 'bottom',
    clickTargetOnNext: true
  },
  {
    target: '.tour-step-company-tab-LOGS',
    title: 'Transaction Logs',
    content: 'Drill down into deep transaction logs to troubleshoot individual documents and trace specific routing failures.',
    placement: 'bottom',
    clickTargetOnNext: true
  }
];

export const INVOICE_TOUR_STEPS: TourStep[] = [
  {
    target: '.tour-step-invoice-tabs',
    title: 'Status Views',
    content: 'Easily toggle between different statuses, like Failed, Processed, or Awaiting, perfectly matched to the documents you are tracking.',
    placement: 'bottom'
  },
  {
    target: '.tour-step-invoice-search',
    title: 'Deep Search',
    content: 'Search by ID number, exact amount, or recipient details to quickly find any record.',
    placement: 'left'
  },
  {
    target: '.tour-step-invoice-open',
    title: 'Document Details',
    content: 'Clicking any unique identifier opens the complete document details view instantly. Let\'s look inside.',
    placement: 'right',
    clickTargetOnNext: true
  },
  {
    target: '.tour-step-doc-preview-container',
    title: 'Complete Visibility',
    content: 'Review the actual document rendering visually alongside the processing details and metadata.',
    placement: 'left'
  },
  {
    target: '.tour-step-doc-preview-audit',
    title: 'Audit Trail',
    content: 'Every system transition and error is explicitly logged here. Instantly trace what happened and why it failed.',
    placement: 'left'
  },
  {
    target: '.tour-step-doc-preview-actions',
    title: 'Immediate Actions',
    content: 'Download, print, or seamlessly resend the document immediately after investigating any issues.',
    placement: 'bottom'
  }
];

export const LOGS_TOUR_STEPS: TourStep[] = [
  {
    target: '.tour-step-logs-overview',
    title: 'Logs Overview',
    content: 'Get a deep dive into every transaction and action taken across your documents and channels.',
    placement: 'bottom'
  },
  {
    target: '.tour-step-logs-filters',
    title: 'Advanced Filtering',
    content: 'Filter logs specifically by timestamp, document number, action, and channel to troubleshoot faster.',
    placement: 'bottom'
  },
  {
    target: '.tour-step-logs-table',
    title: 'Transaction Details',
    content: 'Review the detailed activity logs, including failure reasons and processing timestamps.',
    placement: 'top'
  }
];

export const SETTINGS_TOUR_STEPS: TourStep[] = [
  {
    target: '.tour-step-org-tabs',
    title: 'Organization Settings',
    content: 'Manage overall organization settings using these tabs.',
    placement: 'bottom'
  },
  {
    target: '.tour-step-org-tab-USERS',
    title: 'User Management',
    content: 'Manage the users and assign their access permissions.',
    placement: 'bottom',
    clickTargetOnNext: true
  },
  {
    target: '.tour-step-org-tab-CHANNELS',
    title: 'Channel Rules',
    content: 'Configure inbound and outbound channel setups and priorities map.',
    placement: 'bottom',
    clickTargetOnNext: true
  },
  {
    target: '.tour-step-org-tab-ACTIVITY',
    title: 'System Activity',
    content: 'Get an overview of active sessions and recent system actions at the org level.',
    placement: 'bottom'
  }
];

export const TOUR_SEQUENCE = [
  { id: 'dashboard', path: '/dashboard', steps: DASHBOARD_TOUR_STEPS, title: 'Dashboard Tour' },
  { id: 'invoices', path: '/debtors/invoice', steps: INVOICE_TOUR_STEPS, title: 'Invoices Tour' },
  { id: 'logs', path: '/logs', steps: LOGS_TOUR_STEPS, title: 'Logs Tour' },
  { id: 'companies', path: '/companies', steps: COMPANIES_TOUR_STEPS, title: 'Companies Listing Tour' },
  { id: 'company_detail', path: '/companies/c1', steps: COMPANY_DETAIL_TOUR_STEPS, title: 'Company Details Tour' },
  { id: 'settings', path: '/settings/organization', steps: SETTINGS_TOUR_STEPS, title: 'Settings Tour' }
];

export const getTourStepsForPath = (pathname: string): TourStep[] => {
  if (pathname === '/' || pathname === '/dashboard') return DASHBOARD_TOUR_STEPS;
  if (pathname.includes('/companies/')) return COMPANY_DETAIL_TOUR_STEPS;
  if (pathname.includes('/companies')) return COMPANIES_TOUR_STEPS;
  if (pathname.includes('/invoice') || pathname.includes('/orders')) return INVOICE_TOUR_STEPS;
  if (pathname.includes('/logs')) return LOGS_TOUR_STEPS;
  if (pathname.includes('/settings')) return SETTINGS_TOUR_STEPS;
  return DASHBOARD_TOUR_STEPS; // Default fallback
};

export const getNextTourInSequence = (pathname: string) => {
  let currentIndex = -1;
  if (pathname === '/' || pathname === '/dashboard') currentIndex = 0;
  else if (pathname.includes('/invoice') || pathname.includes('/orders')) currentIndex = 1;
  else if (pathname.includes('/logs')) currentIndex = 2;
  else if (pathname.includes('/companies/')) currentIndex = 4;
  else if (pathname.includes('/companies')) currentIndex = 3;
  else if (pathname.includes('/settings')) currentIndex = 5;
  
  if (currentIndex !== -1 && currentIndex < TOUR_SEQUENCE.length - 1) {
    return TOUR_SEQUENCE[currentIndex + 1];
  }
  return null;
};
