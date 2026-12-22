import React, { Component, ComponentType, ErrorInfo, ReactNode, Suspense, lazy } from 'react';
import { getWcCore, isWcLibraryAvailable } from './core';

/**
 * Renders a component from the shared OctoSuite web component library
 * (Module Federation remote `web_component_library`, see vite.config.ts).
 *
 *   <Wc name="InvoiceTable" isAdmin onInvoiceSelect={...} fallback={<LocalTable />} />
 *
 * - `name` is a library export (see WcComponentName below).
 * - All other props go straight to the library component.
 * - `fallback` is shown while the component loads, when the library is offline,
 *   and when the library component throws (for example because no backend answers).
 */

// Components exposed as their own federated module (vite.config.ts `exposes` in the library).
// The import paths must stay literal strings so the federation plugin can rewrite them.
const moduleLoaders = {
  Topbar: () => import('web_component_library/Topbar'),
  Icons: () => import('web_component_library/Icons'),
  FlowDiagram: () => import('web_component_library/FlowDiagram'),
  Logs: () => import('web_component_library/Logs'),
  SettingsLogs: () => import('web_component_library/SettingsLogs'),
  DocumentPreview: () => import('web_component_library/DocumentPreview'),
  EBillConfiguration: () => import('web_component_library/EBillConfiguration'),
  EdiConfiguration: () => import('web_component_library/EdiConfiguration'),
  EmailConfiguration: () => import('web_component_library/EmailConfiguration'),
  PrintConfiguration: () => import('web_component_library/PrintConfiguration'),
  SftpConfiguration: () => import('web_component_library/SftpConfiguration'),
  EmailInboundConfiguration: () => import('web_component_library/EmailInboundConfiguration'),
  ProcessConfiguration: () => import('web_component_library/ProcessConfiguration'),
  ApiConfiguration: () => import('web_component_library/ApiConfiguration'),
  InvoiceTable: () => import('web_component_library/InvoiceTable'),
  DigitalTransformationChart: () => import('web_component_library/DigitalTransformationChart'),
  DesignSystemShowcase: () => import('web_component_library/DesignSystemShowcase'),
} satisfies Record<string, () => Promise<any>>;

// Components available from the library's `core` entry (preloaded at startup, see core.ts).
const coreComponents = [
  'Pagination',
  'DateRangeFilter',
  'EmptyTableState',
  'UnsavedChangesModal',
  'OrganisationList',
  'DirectoryUserList',
  'CreateCompanyModal',
  'AddUserModal',
  'UserForm',
  'ProfilePage',
  'UserDetailPage',
  'DebitDirectTab',
] as const;

export type WcComponentName = keyof typeof moduleLoaders | (typeof coreComponents)[number];

const lazyCache = new Map<string, ComponentType<any>>();

const notExported = (name: string): ComponentType<any> => () => {
  throw new Error(`[wc-library] "${name}" is not exported by the library core`);
};

function resolveComponent(name: WcComponentName): ComponentType<any> {
  const cached = lazyCache.get(name);
  if (cached) return cached;

  let resolved: ComponentType<any>;
  if (name in moduleLoaders) {
    const load = moduleLoaders[name as keyof typeof moduleLoaders];
    resolved = lazy(async () => {
      const mod: any = await load();
      const Component = mod?.[name] ?? mod?.default?.[name] ?? mod?.default;
      if (!Component) throw new Error(`[wc-library] "${name}" not found in its module`);
      return { default: Component };
    });
  } else {
    const core = getWcCore();
    resolved = core?.[name] ?? notExported(name);
  }
  lazyCache.set(name, resolved);
  return resolved;
}

interface BoundaryProps {
  name: string;
  fallback: ReactNode;
  children: ReactNode;
}

class WcErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn(`[wc-library] ${this.props.name} failed, showing local fallback.`, error, info.componentStack);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export interface WcProps {
  name: WcComponentName;
  /** Shown while loading, and when the library is offline or the component throws. */
  fallback?: ReactNode;
  /** Shown instead of `fallback` when the library component throws. */
  errorFallback?: ReactNode;
  [prop: string]: any;
}

export const Wc: React.FC<WcProps> = ({ name, fallback = null, errorFallback, ...props }) => {
  // The library was unreachable at startup (see core.ts): use the fallback without retrying.
  if (!isWcLibraryAvailable()) return <>{fallback}</>;
  const Component = resolveComponent(name);
  return (
    <WcErrorBoundary name={name} fallback={errorFallback ?? fallback}>
      <Suspense fallback={fallback}>
        <Component {...props} />
      </Suspense>
    </WcErrorBoundary>
  );
};
