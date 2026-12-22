import React, { ReactNode, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../components/UI';
import { ConfirmModal } from '../../components/ConfirmModal';
import { Wc, WcComponentName } from '../library';
import { useUnsavedChanges } from '../hooks';

/** Page frame for library screens: the admin's header and spacing around a library component. */
export const LibraryPage: React.FC<{
  title: string;
  breadcrumbs: string[];
  onBack?: () => void;
  actions?: ReactNode;
  children: ReactNode;
}> = ({ title, breadcrumbs, onBack, actions, children }) => (
  <div className="p-6 space-y-6 max-w-[1920px] mx-auto animate-in fade-in duration-500">
    <PageHeader title={title} breadcrumbs={breadcrumbs.map((label) => ({ label }))} onBack={onBack} actions={actions} />
    {children}
  </div>
);

/** Shown while a library component loads. */
export const WcLoading: React.FC = () => (
  <div className="flex items-center justify-center py-16 text-xs font-bold text-gray-400">Loading…</div>
);

/** Shown when a library component throws, typically because its backend API is not reachable. */
export const WcFailed: React.FC<{ name: WcComponentName }> = ({ name }) => (
  <div className="rounded-[6px] border border-amber-200 bg-amber-50 px-6 py-5 text-sm text-amber-800 dark:border-amber-900/40 dark:bg-amber-900/10 dark:text-amber-300">
    <p className="font-bold">{name} could not be displayed.</p>
    <p className="mt-1 text-xs">
      This component comes from the shared web component library and usually needs its backend API.
      Check the browser console and <code>VITE_API_URL</code> in <code>.env</code>.
    </p>
  </div>
);

/** A library component inside a page, with loading and error states. */
export const LibrarySlot: React.FC<{ name: WcComponentName; [prop: string]: any }> = ({ name, ...props }) => (
  <Wc name={name} fallback={<WcLoading />} errorFallback={<WcFailed name={name} />} {...props} />
);

/**
 * Navigation for library configuration forms: Cancel / Finish go back to `backTo`,
 * and leaving with unsaved changes asks for confirmation (library UnsavedChangesModal).
 */
export const useConfigNavigation = (backTo: string) => {
  const navigate = useNavigate();
  const [isDirty, setIsDirty] = useState(false);
  const unsaved = useUnsavedChanges(isDirty);

  // Back returns to the page the user came from (organization or company channels tab);
  // opened directly (no earlier page in this tab), it goes to `backTo`.
  const goBack = () =>
    unsaved.requestLeave(() => {
      const hasHistory = (window.history.state?.idx ?? 0) > 0;
      if (hasHistory) navigate(-1);
      else navigate(backTo);
    });

  const unsavedModal = (
    <Wc
      name="UnsavedChangesModal"
      open={unsaved.showModal}
      onCancel={unsaved.handleCancel}
      onConfirm={unsaved.handleConfirm}
      fallback={
        <ConfirmModal
          isOpen={unsaved.showModal}
          onClose={unsaved.handleCancel}
          onConfirm={unsaved.handleConfirm}
          title="Unsaved changes"
          message="You have unsaved changes. Leave this page anyway?"
          confirmText="Leave"
        />
      }
    />
  );

  return {
    goBack,
    unsavedModal,
    formProps: {
      onCancel: goBack,
      onFinish: () => navigate(backTo),
      onDirtyChange: setIsDirty,
    },
  };
};
