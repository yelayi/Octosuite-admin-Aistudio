/**
 * Channel configuration screens rendered by the shared web component library.
 *
 * Each screen falls back to the admin's original page when the library is offline.
 * TODO(backend) notes list the API calls each library component makes; they go to
 * VITE_API_URL (see .env.example).
 */
import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { isWcLibraryAvailable } from '../core';
import { DEFAULT_ENTITY_ID } from '../adapters';
import { companiesData } from '../../data/companies';
import { ediConnectionData } from '../../data/ediConnections';
import { LibraryPage, LibrarySlot, useConfigNavigation } from './LibraryPage';

import LocalEBillConfiguration from '../../pages/settings/EBillConfiguration';
import LocalEmailConfiguration from '../../pages/settings/EmailConfiguration';
import LocalPrintConfiguration from '../../pages/settings/PrintConfiguration';
import LocalSftpConfiguration from '../../pages/settings/SftpConfiguration';
import LocalEmailInboundConfiguration from '../../pages/settings/EmailInboundConfiguration';
import LocalApiInboundConfiguration from '../../pages/settings/ApiInboundConfiguration';
import LocalEdiConfiguration from '../../pages/settings/EdiConfiguration';
import LocalUploadProcess from '../../pages/UploadProcess';

/** Where a channel screen's back button goes when there is no previous page (e.g. opened from a link). */
const CHANNELS_PATH = '/settings/organization?tab=CHANNELS';

/**
 * The entity (company) a configuration belongs to. Pages can be opened with
 * ?company=<id or name>, as the Companies page does; otherwise the default entity is used.
 */
const useEntityId = (): string => {
  const [params] = useSearchParams();
  const company = params.get('company');
  if (!company) return DEFAULT_ENTITY_ID;
  return companiesData.find((c) => c.id === company || c.name === company)?.id ?? company;
};

/** Optional numeric id from the query string, e.g. ?service=12. */
const useNumberParam = (key: string): number | undefined => {
  const [params] = useSearchParams();
  const value = params.get(key);
  return value !== null && !Number.isNaN(Number(value)) ? Number(value) : undefined;
};

// ─── Outbound channels ────────────────────────────────────────────────────────

/** TODO(backend): EBillConfiguration loads/saves biller data via services/ebillApi (eBill service). */
export const EBillScreen: React.FC = () => {
  const entityId = useEntityId();
  const serviceId = useNumberParam('service');
  const [params] = useSearchParams();
  const { goBack, unsavedModal, formProps } = useConfigNavigation(CHANNELS_PATH);
  if (!isWcLibraryAvailable()) return <LocalEBillConfiguration />;

  return (
    <LibraryPage title="eBill configuration" breadcrumbs={['Settings', 'Channel settings', 'eBill']} onBack={goBack}>
      <LibrarySlot
        name="EBillConfiguration"
        isAdmin
        entityId={entityId}
        // TODO(backend): the eBill service id (mdm_service_id) of this company's eBill channel.
        mdm_service_id={serviceId ?? 0}
        readOnly={params.get('readOnly') === 'true'}
        {...formProps}
      />
      {unsavedModal}
    </LibraryPage>
  );
};

/** TODO(backend): EmailConfiguration loads/saves SMTP settings via services/emailApi. */
export const EmailScreen: React.FC = () => {
  const entityId = useEntityId();
  const [params] = useSearchParams();
  const { goBack, unsavedModal, formProps } = useConfigNavigation(CHANNELS_PATH);
  if (!isWcLibraryAvailable()) return <LocalEmailConfiguration />;

  return (
    <LibraryPage title="eMail configuration" breadcrumbs={['Settings', 'Channel settings', 'eMail']} onBack={goBack}>
      <LibrarySlot
        name="EmailConfiguration"
        entityId={entityId}
        serviceId={params.get('service') ?? undefined}
        {...formProps}
      />
      {unsavedModal}
    </LibraryPage>
  );
};

/** TODO(backend): PrintConfiguration loads templates via services/printApi and settings endpoints. */
export const PrintScreen: React.FC = () => {
  const entityId = useEntityId();
  const serviceId = useNumberParam('service');
  const { goBack, unsavedModal, formProps } = useConfigNavigation(CHANNELS_PATH);
  if (!isWcLibraryAvailable()) return <LocalPrintConfiguration />;

  return (
    <LibraryPage title="Print configuration" breadcrumbs={['Settings', 'Channel settings', 'Print']} onBack={goBack}>
      <LibrarySlot
        name="PrintConfiguration"
        isAdmin
        mdm_entity_id={entityId}
        mdm_service_id={serviceId}
        // TODO(backend): admin print templates; the component loads them itself when this is null.
        adminTemplateData={null}
        {...formProps}
      />
      {unsavedModal}
    </LibraryPage>
  );
};

/** TODO(backend): EdiConfiguration lists/creates connections via services/ediApi (or `apiUrl`). */
export const EdiScreen: React.FC = () => {
  const { goBack, unsavedModal, formProps } = useConfigNavigation(CHANNELS_PATH);
  if (!isWcLibraryAvailable()) return <LocalEdiConfiguration />;

  return (
    <LibraryPage title="EDI configuration" breadcrumbs={['Settings', 'Channel settings', 'EDI']} onBack={goBack}>
      <LibrarySlot
        name="EdiConfiguration"
        // Mock connections until the EDI API is connected.
        connections={ediConnectionData}
        onCancel={formProps.onCancel}
        onFinish={formProps.onFinish}
      />
      {unsavedModal}
    </LibraryPage>
  );
};

// ─── Inbound channels ─────────────────────────────────────────────────────────

/** TODO(backend): SftpConfiguration loads/saves channel settings via services/services (channel settings API). */
export const SftpScreen: React.FC = () => {
  const entityId = useEntityId();
  const channelId = useNumberParam('channel');
  const { goBack, unsavedModal, formProps } = useConfigNavigation(CHANNELS_PATH);
  if (!isWcLibraryAvailable()) return <LocalSftpConfiguration />;

  return (
    <LibraryPage title="SFTP configuration" breadcrumbs={['Settings', 'Inbound', 'SFTP']} onBack={goBack}>
      <LibrarySlot
        name="SftpConfiguration"
        entityId={entityId}
        mdm_channel_id={channelId}
        onCancel={formProps.onCancel}
        onSave={formProps.onFinish}
        onDirtyChange={formProps.onDirtyChange}
      />
      {unsavedModal}
    </LibraryPage>
  );
};

/** TODO(backend): EmailInboundConfiguration loads/saves channel settings via services/services. */
export const EmailInboundScreen: React.FC = () => {
  const entityId = useEntityId();
  const channelId = useNumberParam('channel');
  const { goBack, unsavedModal, formProps } = useConfigNavigation(CHANNELS_PATH);
  if (!isWcLibraryAvailable()) return <LocalEmailInboundConfiguration />;

  return (
    <LibraryPage title="Inbound eMail configuration" breadcrumbs={['Settings', 'Inbound', 'eMail']} onBack={goBack}>
      <LibrarySlot
        name="EmailInboundConfiguration"
        settings={{}}
        entityId={entityId}
        mdm_channel_id={channelId}
        onSave={formProps.onFinish}
        {...formProps}
      />
      {unsavedModal}
    </LibraryPage>
  );
};

/** ApiConfiguration makes no API calls yet: projects come from `initialProjects`. */
export const ApiScreen: React.FC = () => {
  const channelId = useNumberParam('channel');
  const { goBack, unsavedModal, formProps } = useConfigNavigation(CHANNELS_PATH);
  if (!isWcLibraryAvailable()) return <LocalApiInboundConfiguration />;

  return (
    <LibraryPage title="API configuration" breadcrumbs={['Settings', 'Inbound', 'API']} onBack={goBack}>
      <LibrarySlot
        name="ApiConfiguration"
        channelId={channelId}
        mdmChannelId={channelId}
        // TODO(backend): load the company's API projects and pass them here.
        initialProjects={undefined}
        onSave={formProps.onFinish}
        onCancel={formProps.onCancel}
        onFinish={formProps.onFinish}
      />
      {unsavedModal}
    </LibraryPage>
  );
};

// ─── Processing ───────────────────────────────────────────────────────────────

/** TODO(backend): ProcessConfiguration loads/saves via services/processConfig. */
export const ProcessScreen: React.FC = () => {
  const entityId = useEntityId();
  const { goBack, unsavedModal, formProps } = useConfigNavigation(CHANNELS_PATH);
  if (!isWcLibraryAvailable()) return <LocalUploadProcess />;

  return (
    <LibraryPage title="Process configuration" breadcrumbs={['Settings', 'Channel settings', 'Process']} onBack={goBack}>
      <LibrarySlot name="ProcessConfiguration" entityId={entityId} {...formProps} />
      {unsavedModal}
    </LibraryPage>
  );
};
