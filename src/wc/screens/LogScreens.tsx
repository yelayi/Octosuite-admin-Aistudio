/**
 * Log screens rendered by the shared web component library.
 *
 * TODO(backend): both read Loki logs through services/grafanaApi and company names from /cdm.
 */
import React from 'react';
import { isWcLibraryAvailable } from '../core';
import { LibraryPage, LibrarySlot } from './LibraryPage';
import LocalLogs from '../../pages/Logs';
import LocalSettingsLogs from '../../pages/settings/SettingsLogs';

/** Transaction processing logs (document intake, conversion, delivery). */
export const LogsScreen: React.FC = () => {
  if (!isWcLibraryAvailable()) return <LocalLogs />;
  return (
    <LibraryPage title="Transaction logs" breadcrumbs={['Main', 'Logs']}>
      <LibrarySlot name="Logs" isAdmin />
    </LibraryPage>
  );
};

/** System audit events (user changes, channel credential updates, automation changes). */
export const SettingsLogsScreen: React.FC = () => {
  if (!isWcLibraryAvailable()) return <LocalSettingsLogs />;
  return (
    <LibraryPage title="Settings logs" breadcrumbs={['Settings', 'Logs']}>
      <LibrarySlot name="SettingsLogs" isAdmin />
    </LibraryPage>
  );
};
