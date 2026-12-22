/**
 * Maps the admin's mock data (src/data) to the data shapes the library components expect.
 * Once the backend is connected, most library components load their own data and these
 * mappings are only needed where the admin still passes data in through props.
 */
import { companiesData, companyUsersData, Company } from '../data/companies';
import { usersData, User } from '../data/users';
import { invoiceData } from '../data/invoices';

const splitName = (name: string) => {
  const [firstName = '', ...rest] = name.trim().split(/\s+/);
  return { firstName, lastName: rest.join(' ') };
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

/** Default entity (company) the admin works on until a real session provides one. */
// TODO(backend): take the entity id from the logged-in user (`fk_mdm_entity_id`).
export const DEFAULT_ENTITY_ID = companiesData[0]?.id ?? '';

/** Admin session user -> library AuthProvider user. */
export const toLibraryAuthUser = (user: { name: string; email: string } | null) => {
  if (!user) return null as any;
  const { firstName, lastName } = splitName(user.name);
  return {
    id: 'admin-user',
    companyId: DEFAULT_ENTITY_ID,
    fk_mdm_entity_id: DEFAULT_ENTITY_ID,
    email: user.email,
    firstName,
    lastName,
    role: 'Administrator',
    role_name: 'Administrator',
    avatarInitials: initialsOf(user.name),
  };
};

/** Admin Company -> library OrganisationList `CompanyItem`. */
export const toCompanyItem = (company: Company) => ({
  id: company.id,
  name: company.name,
  customerName1: company.name,
  taxNumber: company.uid,
  uid: company.uid,
  streetName: company.address,
  streetPostalCode: company.zip,
  city: company.city,
  country: company.country,
  location: `${company.city}, ${company.country}`,
  email: company.contactEmail,
  contactEmail: company.contactEmail,
  website: company.website,
  sector: company.sector,
  initials: company.logo,
  status: company.status,
  raw: company,
});

export const companyItems = () => companiesData.map(toCompanyItem);

export const companyOptions = () => companiesData.map((c) => ({ id: c.id, name: c.name }));

/** Admin organisation User -> library DirectoryUserList `DirectoryUser`. */
export const toDirectoryUser = (user: User, companyId = DEFAULT_ENTITY_ID) => {
  const company = companiesData.find((c) => c.id === companyId);
  return {
    id: user.id,
    name: user.name,
    ...splitName(user.name),
    email: user.email,
    avatarInitials: user.avatarInitials,
    companyId,
    companyName: company?.name ?? '',
    companyLogo: company?.logo ?? '',
    role: user.role,
    groups: user.authorizedChannels.map(String),
    status: user.status,
  };
};

export const directoryUsers = () => usersData.map((u) => toDirectoryUser(u));

/** Company users (CompanyDetail) -> library `DirectoryUser`. */
export const companyDirectoryUsers = (companyId: string) =>
  companyUsersData
    .filter((u) => u.companyId === companyId)
    .map((u) => {
      const company = companiesData.find((c) => c.id === u.companyId);
      return {
        id: u.id,
        name: u.name,
        ...splitName(u.name),
        email: u.email,
        avatarInitials: initialsOf(u.name),
        companyId: u.companyId,
        companyName: company?.name ?? '',
        companyLogo: company?.logo ?? '',
        role: u.role,
        groups: [],
        status: 'Active',
        lastActive: u.lastLogin,
      };
    });

/** Admin User -> library UserDetailPage `CompanyUser`. */
export const toCompanyUser = (user: User) => ({
  id: user.id,
  ...splitName(user.name),
  email: user.email,
  role: user.role,
  status: user.status,
  avatarInitials: user.avatarInitials,
  authorizedChannels: user.authorizedChannels.map(String),
  companyId: DEFAULT_ENTITY_ID,
});

/** Admin invoices -> library UserDetailPage `Invoice`. */
export const userInvoices = (userId: string) =>
  invoiceData
    .filter((inv: any) => inv.assignedTo === userId)
    .map((inv: any) => ({
      id: inv.id,
      number: inv.number,
      date: inv.date,
      customer: inv.customer,
      net: Number(inv.net),
      channel: String(inv.channel),
      status: inv.status,
    }));

/** Admin session user -> library ProfilePage `ProfileUser`. */
export const toProfileUser = (user: { name: string; email: string } | null) =>
  user
    ? {
        id: 'admin-user',
        fk_mdm_entity_id: DEFAULT_ENTITY_ID,
        ...splitName(user.name),
        email: user.email,
        role: 'Administrator',
        role_name: 'Administrator',
        avatarInitials: initialsOf(user.name),
      }
    : null;
