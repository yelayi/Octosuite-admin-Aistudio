// ... existing imports ...
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  PageHeader,
  Card,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Button,
  Input,
  Toggle,
  Radio,
  CustomSelect,
  SelectionCard,
  Modal,
  PageSkeleton,
} from "../components/UI";
import {
  Building,
  MapPin,
  Mail,
  Globe,
  Shield,
  Check,
  AlertCircle,
  FileText,
  Users,
  Zap,
  Printer,
  ArrowUpRight,
  Send,
  Plus,
  Trash2,
  X,
  Save,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
} from "../components/Icons";
import { companiesData, companyUsersData } from "../data/companies";
import { invoiceData } from "../data/invoices";
import { usersData } from "../data/users";
import { BrandLogo } from "../components/BrandLogo";
import { ChooseEBillSetupModal } from "../components/ChooseEBillSetupModal";
import { BillerSearchModal } from "../components/BillerSearchModal";
import { ChannelType } from "../types";
import { Pagination } from "../components/Pagination";
import { DateRangeFilter } from "../components/DateRangeFilter";
import { DocumentPreview } from "../components/DocumentPreview";
import { useTranslation } from "../contexts/LanguageContext";
import { useToast } from "../contexts/ToastContext";
import { ConfirmModal } from "../components/ConfirmModal";
import { logsData, settingsLogsData } from "../data/logs";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Info,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

const CompanyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { success, error, showSuccessModal, showErrorModal } = useToast();
  const [activeTab, setActiveTab] = useState<
    | "OVERVIEW"
    | "INVOICES"
    | "USERS"
    | "CHANNELS"
    | "PROCESS_CONFIGURATION"
    | "LOGS"
    | "SYSTEM_LOGS"
  >("OVERVIEW");
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  // Local state for company data to allow toggling
  const [company, setCompany] = useState(
    companiesData.find((c) => c.id === id),
  );

  const [draggedChannel, setDraggedChannel] = useState<ChannelType | null>(
    null,
  );
  const [dragOverChannel, setDragOverChannel] = useState<ChannelType | null>(
    null,
  );
  const [pendingPriorityChange, setPendingPriorityChange] = useState<{
    dragged: ChannelType;
    targetIndex: number;
  } | null>(null);

  const [isChooseSetupModalOpen, setIsChooseSetupModalOpen] = useState(false);
  const [isBillerSearchOpen, setIsBillerSearchOpen] = useState(false);

  // Sync state when navigation changes
  useEffect(() => {
    setCompany(companiesData.find((c) => c.id === id));
  }, [id]);

  // State for Users List to handle Add/Delete updates locally
  const [usersList, setUsersList] = useState<any[]>([]);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "Viewer",
  });

  // Filters
  const [userFilters, setUserFilters] = useState({
    name: "",
    email: "",
    role: "All",
  });
  const [invoiceFilters, setInvoiceFilters] = useState<Record<string, string>>(
    {},
  );
  const [invoicePage, setInvoicePage] = useState(1);
  const itemsPerPage = 10;

  // Process Configuration State
  const [processConfig, setProcessConfig] = useState({
    communication: "SFTP",
    direction: "Send",
    documentType: "Invoice",
    cultures: "de-ch",
    name: "INVOICE-SAP02-SEND",
    formats: [
      {
        id: "1",
        documentFormat: "SAP02",
        encoding: "utf-8",
        includePdf: "System Creates",
      },
    ],
  });

  // Initialize users list when company loads or changes
  useEffect(() => {
    if (company) {
      setUsersList(companyUsersData.filter((u) => u.companyId === company.id));
    }
  }, [company?.id]);

  const toggleChannelStatus = (
    direction: "inbound" | "outbound",
    type: ChannelType,
  ) => {
    if (!company) return;

    const updatedCompany = { ...company };

    if (direction === "inbound" && updatedCompany.inboundChannels) {
      updatedCompany.inboundChannels = updatedCompany.inboundChannels.map(
        (c) =>
          c.type === type
            ? { ...c, status: c.status === "Active" ? "Inactive" : "Active" }
            : c,
      );
    } else if (direction === "outbound") {
      updatedCompany.channels = updatedCompany.channels.map((c) =>
        c.type === type
          ? { ...c, status: c.status === "Active" ? "Inactive" : "Active" }
          : c,
      );
    }
    setCompany(updatedCompany);
  };

  const toggleCompanyAutomation = () => {
    if (!company) return;
    setCompany({ ...company, automateProcess: !company.automateProcess });
  };

  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const statusDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target as Node)) {
        setIsStatusDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleCompanyStatus = () => {
    if (!company) return;
    const newStatus = company.status === "Active" ? "Inactive" : "Active";
    setCompany({ ...company, status: newStatus });
    setIsStatusModalOpen(false);
        success(`${t('company_marked_as')} ${newStatus}`);
  };

  const getDefaultPriority = (type: ChannelType) => {
    switch (type) {
      case ChannelType.EBILL:
        return 1;
      case ChannelType.EMAIL:
        return 2;
      case ChannelType.PRINT:
        return 3;
      default:
        return 99;
    }
  };

  const setChannelPriorityDirectly = (
    channelType: ChannelType,
    newPriorityLevel: number,
  ) => {
    if (!company) return;

    let updatedChannels = [...company.channels];

    // Ensure all have priority
    updatedChannels = updatedChannels.map((c) => ({
      ...c,
      priority: c.priority ?? getDefaultPriority(c.type),
    }));

    // Only consider outbound non-EDI channels for priority
    const outboundChannels = updatedChannels
      .filter((c) => c.type !== ChannelType.EDI)
      .sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99));

    const currentIndex = outboundChannels.findIndex(
      (c) => c.type === channelType,
    );
    if (currentIndex === -1) return;

    const targetIndex = newPriorityLevel - 1;
    if (currentIndex === targetIndex) return;

    const [movedChannel] = outboundChannels.splice(currentIndex, 1);
    outboundChannels.splice(targetIndex, 0, movedChannel);

    outboundChannels.forEach((c, idx) => {
      c.priority = idx + 1;
    });

    const finalChannels = updatedChannels.map((c) => {
      const found = outboundChannels.find((oc) => oc.type === c.type);
      return found ? { ...c, priority: found.priority } : c;
    });

    setCompany({ ...company, channels: finalChannels });
  };

  const handleDragStart = (e: React.DragEvent, channelType: ChannelType) => {
    setDraggedChannel(channelType);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", channelType);
    if (e.target instanceof HTMLElement) {
      e.target.style.opacity = "0.4";
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    setDraggedChannel(null);
    setDragOverChannel(null);
    if (e.target instanceof HTMLElement) {
      e.target.style.opacity = "1";
    }
  };

  const handleDragOver = (e: React.DragEvent, channelType: ChannelType) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";
    if (dragOverChannel !== channelType) {
      setDragOverChannel(channelType);
    }
  };

  const handleDrop = (e: React.DragEvent, targetChannelType: ChannelType) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedChannelType = (e.dataTransfer.getData("text/plain") ||
      draggedChannel) as ChannelType;
    if (
      droppedChannelType &&
      droppedChannelType !== targetChannelType &&
      company
    ) {
      const updatedChannels = [...company.channels].map((c) => ({
        ...c,
        priority: c.priority ?? getDefaultPriority(c.type),
      }));

      const outboundChannels = updatedChannels
        .filter((c) => c.type !== ChannelType.EDI)
        .sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99));

      const targetIndex = outboundChannels.findIndex(
        (ac) => ac.type === targetChannelType,
      );

      if (targetIndex !== -1) {
        setPendingPriorityChange({
          dragged: droppedChannelType,
          targetIndex: targetIndex + 1,
        });
      }
    }
    setDraggedChannel(null);
    setDragOverChannel(null);
  };

  const confirmPriorityChange = () => {
    if (pendingPriorityChange) {
      setChannelPriorityDirectly(
        pendingPriorityChange.dragged,
        pendingPriorityChange.targetIndex,
      );
      setPendingPriorityChange(null);
    }
  };

  const toggleChannelFallback = () => {
    if (!company) return;
    setCompany({
      ...company,
      automatedChannelFallback: !company.automatedChannelFallback,
    });
  };

  const toggleAvoidDuplicateFiles = () => {
    if (!company) return;
    setCompany({
      ...company,
      avoidDuplicateFiles: !company.avoidDuplicateFiles,
    });
  };

  // Filtered Users Logic
  const filteredUsers = useMemo(() => {
    return usersList.filter((user) => {
      const matchesName = user.name
        .toLowerCase()
        .includes(userFilters.name.toLowerCase());
      const matchesEmail = user.email
        .toLowerCase()
        .includes(userFilters.email.toLowerCase());
      const matchesRole =
        userFilters.role === "All" || user.role === userFilters.role;
      return matchesName && matchesEmail && matchesRole;
    });
  }, [usersList, userFilters]);

  // Filtered Invoices Logic
  const companyInvoices = useMemo(() => {
    if (!company) return [];
    // First filter by company
    const baseInvoices = invoiceData.filter(
      (inv) =>
        inv.customer.toLowerCase().includes(company.name.toLowerCase()) ||
        company.name.toLowerCase().includes(inv.customer.toLowerCase()),
    );

    // Then apply column filters
    return baseInvoices.filter((item) => {
      return Object.entries(invoiceFilters).every(([key, value]) => {
        if (!value) return true;

        // Special handling for assignedTo to filter by user name
        if (key === "assignedTo") {
          const user = usersData.find((u) => u.id === item.assignedTo);
          const userName = user ? user.name.toLowerCase() : "";
          return userName.includes(String(value).toLowerCase());
        }

        const itemValue = String(
          item[key as keyof typeof item] || "",
        ).toLowerCase();
        return itemValue.includes((value as string).toLowerCase());
      });
    });
  }, [company, invoiceFilters]);

  const handleInvoiceFilterChange = (key: string, value: string) => {
    setInvoiceFilters((prev) => ({ ...prev, [key]: value }));
    setInvoicePage(1);
  };

  const totalInvoicePages = Math.ceil(companyInvoices.length / itemsPerPage);
  const displayTotalInvoicePages = Math.max(totalInvoicePages, 2);
  const paginatedInvoices = companyInvoices.slice(
    (invoicePage - 1) * itemsPerPage,
    invoicePage * itemsPerPage,
  );

  // Transaction Logs State
  const [txLogFilters, setTxLogFilters] = useState<Record<string, string>>({});
  const [txLogPage, setTxLogPage] = useState(1);

  // System Logs State
  const [sysLogFilters, setSysLogFilters] = useState<Record<string, string>>(
    {},
  );
  const [sysLogPage, setSysLogPage] = useState(1);

  const txUniqueActions = useMemo(
    () => Array.from(new Set(logsData.map((log) => log.action))),
    [],
  );
  const txUniqueChannels = useMemo(
    () =>
      Array.from(new Set(logsData.map((log) => log.channel).filter(Boolean))),
    [],
  );

  const sysUniqueCategories = useMemo(
    () => Array.from(new Set(settingsLogsData.map((log) => log.category))),
    [],
  );
  const sysUniqueActions = useMemo(
    () => Array.from(new Set(settingsLogsData.map((log) => log.action))),
    [],
  );

  const uniqueStatuses = ["success", "error", "warning", "info"];

  // Filter Transaction logs locally to the selected company
  const companyTxLogs = useMemo(() => {
    if (!company) return [];
    // Just loosely matching the company either by customer or company field
    const baseLogs = logsData.filter(
      (log) =>
        log.customer.toLowerCase().includes(company.name.toLowerCase()) ||
        (log.company &&
          log.company.toLowerCase().includes(company.name.toLowerCase())),
    );

    return baseLogs.filter((log) => {
      return Object.entries(txLogFilters).every(([key, value]) => {
        if (!value) return true;

        if (key === "timestamp") {
          try {
            const range = JSON.parse(value);
            const logDate = new Date(log.timestamp).getTime();

            const fromDate = range.from ? new Date(range.from).getTime() : null;
            const toDate = range.to ? new Date(range.to).getTime() : null;

            if (fromDate && logDate < fromDate) return false;
            if (toDate && logDate > toDate) return false;
            return true;
          } catch (e) {
            const itemValue = String(
              log[key as keyof typeof log] || "",
            ).toLowerCase();
            return itemValue.includes(String(value).toLowerCase());
          }
        }

        if (key === "document") {
          return (
            log.documentNumber.toLowerCase().includes(value.toLowerCase()) ||
            log.documentType.toLowerCase().includes(value.toLowerCase())
          );
        }
        const itemValue = String(
          log[key as keyof typeof log] || "",
        ).toLowerCase();
        return itemValue.includes(String(value).toLowerCase());
      });
    });
  }, [company, txLogFilters]);

  const totalTxPages = Math.ceil(companyTxLogs.length / itemsPerPage);
  const displayTotalTxPages = Math.max(totalTxPages, 2);
  const paginatedTxLogs = companyTxLogs.slice(
    (txLogPage - 1) * itemsPerPage,
    txLogPage * itemsPerPage,
  );

  const handleTxLogFilterChange = (key: string, value: string) => {
    setTxLogFilters((prev) => ({ ...prev, [key]: value }));
    setTxLogPage(1);
  };

  // Filter System logs locally to the selected company
  const companySysLogs = useMemo(() => {
    if (!company) return [];
    const baseLogs = settingsLogsData.filter(
      (log) =>
        log.company &&
        log.company.toLowerCase().includes(company.name.toLowerCase()),
    );

    return baseLogs.filter((log) => {
      return Object.entries(sysLogFilters).every(([key, value]) => {
        if (!value) return true;

        if (key === "timestamp") {
          try {
            const range = JSON.parse(value);
            const logDate = new Date(log.timestamp).getTime();

            const fromDate = range.from ? new Date(range.from).getTime() : null;
            const toDate = range.to ? new Date(range.to).getTime() : null;

            if (fromDate && logDate < fromDate) return false;
            if (toDate && logDate > toDate) return false;
            return true;
          } catch (e) {
            const itemValue = String(
              log[key as keyof typeof log] || "",
            ).toLowerCase();
            return itemValue.includes(String(value).toLowerCase());
          }
        }

        const itemValue = String(
          log[key as keyof typeof log] || "",
        ).toLowerCase();
        return itemValue.includes(String(value).toLowerCase());
      });
    });
  }, [company, sysLogFilters]);

  const totalSysPages = Math.ceil(companySysLogs.length / itemsPerPage);
  const displayTotalSysPages = Math.max(totalSysPages, 2);
  const paginatedSysLogs = companySysLogs.slice(
    (sysLogPage - 1) * itemsPerPage,
    sysLogPage * itemsPerPage,
  );

  const handleSysLogFilterChange = (key: string, value: string) => {
    setSysLogFilters((prev) => ({ ...prev, [key]: value }));
    setSysLogPage(1);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 size={16} className="text-green-500" />;
      case "error":
        return <AlertCircle size={16} className="text-red-500" />;
      case "warning":
        return <AlertTriangle size={16} className="text-yellow-500" />;
      case "info":
        return <Info size={16} className="text-blue-500" />;
      default:
        return <Activity size={16} className="text-gray-500" />;
    }
  };

  const getLogStatusBadge = (status: string) => {
    switch (status) {
      case "success":
        return (
          <span className="px-2 py-1 rounded text-[10px] font-bold bg-green-50 text-green-700 border border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
            Success
          </span>
        );
      case "error":
        return (
          <span className="px-2 py-1 rounded text-[10px] font-bold bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800">
            Error
          </span>
        );
      case "warning":
        return (
          <span className="px-2 py-1 rounded text-[10px] font-bold bg-yellow-50 text-yellow-700 border border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800">
            Warning
          </span>
        );
      case "info":
        return (
          <span className="px-2 py-1 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800">
            Info
          </span>
        );
      default:
        return (
          <span className="px-2 py-1 rounded text-[10px] font-bold bg-gray-50 text-gray-700 border border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700">
            {status}
          </span>
        );
    }
  };

  const getUserDetails = (userId: string) => {
    return usersData.find((u) => u.id === userId);
  };

  const handleConfigureChannel = (
    type: ChannelType,
    direction: "inbound" | "outbound",
  ) => {
    if (type === ChannelType.EBILL) {
      setIsChooseSetupModalOpen(true);
      return;
    }
    let path = "";

    if (direction === "inbound") {
      if (type === ChannelType.EMAIL) path = "/settings/inbound/email";
      else if (type === ChannelType.SFTP) path = "/settings/inbound/sftp";
      else if (type === ChannelType.API) path = "/settings/inbound/api";
    } else {
      const outboundMap: Record<string, string> = {
        [ChannelType.EBILL]: "/settings/channels/ebill",
        [ChannelType.EDI]: "/settings/channels/edi",
        [ChannelType.EMAIL]: "/settings/channels/email",
        [ChannelType.PRINT]: "/settings/channels/print",
      };
      path = outboundMap[type];
    }

    if (path) {
      navigate(`${path}?companyId=${company?.id}`);
    }
  };

  if (!company) {
    return <div className="p-10">{t("company_not_found")}</div>;
  }

  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const [formatToDelete, setFormatToDelete] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  // Handlers for User Management
  const handleAddUser = () => {
    if (!newUser.name || !newUser.email) return;

    const u = {
      id: `new_${Date.now()}`,
      companyId: company.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      lastLogin: "-",
      avatarInitials: newUser.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase(),
    };

    setUsersList([...usersList, u]);
    setIsAddingUser(false);
    setNewUser({ name: "", email: "", role: "Viewer" });
    success("User added successfully!");
  };

  const confirmDeleteUser = () => {
    if (userToDelete) {
      setUsersList(usersList.filter((u) => u.id !== userToDelete));
      setUserToDelete(null);
      showSuccessModal("User Removed", "User removed successfully.");
    }
  };

  const confirmDeleteFormat = () => {
    if (formatToDelete) {
      setProcessConfig({
        ...processConfig,
        formats: processConfig.formats.filter((f) => f.id !== formatToDelete),
      });
      setFormatToDelete(null);
      showSuccessModal("Format Deleted", "Format deleted successfully.");
    }
  };

  const formatSwissCurrency = (val: number) => {
    return (
      new Intl.NumberFormat("de-CH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(val) + " CHF"
    );
  };

  if (selectedInvoice) {
    return (
      <DocumentPreview
        type="INVOICE"
        document={selectedInvoice}
        onBack={() => setSelectedInvoice(null)}
      />
    );
  }

  if (isLoading) return <PageSkeleton />;

  const renderOverview = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-in fade-in duration-300">
      <Card className="p-8 space-y-6 tour-step-company-overview">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-brand-light dark:bg-[#262626] border border-gray-200 dark:border-[#333] flex items-center justify-center text-xl font-bold text-brand-dark dark:text-white shadow-sm">
            {company.logo}
          </div>
          <div>
            <h2 className="text-lg font-bold text-brand-dark dark:text-white">
              {company.name}
            </h2>
            <p className="text-xs text-gray-500 font-medium">
              {company.sector}
            </p>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-[#333]">
          <div className="flex items-center gap-3 text-sm">
            <Shield size={16} className="text-brand-medium" />
            <span className="text-gray-600 dark:text-gray-300 font-mono">
              {company.uid}
            </span>
          </div>
          {company.gln && (
            <div className="flex items-center gap-3 text-sm">
              <span className="w-4 flex justify-center text-[10px] font-bold text-brand-medium">
                GLN
              </span>
              <span className="text-gray-600 dark:text-gray-300 font-mono">
                {company.gln}
              </span>
            </div>
          )}
          <div className="flex items-center gap-3 text-sm">
            <Globe size={16} className="text-brand-medium" />
            <a
              href={`https://${company.website}`}
              target="_blank"
              rel="noreferrer"
              className="text-brand-dark dark:text-white hover:underline"
            >
              {company.website || "-"}
            </a>
          </div>
        </div>
      </Card>

      <Card className="p-8 space-y-6">
        <h3 className="text-xs font-bold text-brand-dark dark:text-white mb-4 flex items-center gap-2">
          <MapPin size={16} /> {t("location_contact")}
        </h3>
        <div className="space-y-1">
          <p className="text-sm text-gray-700 dark:text-gray-200">
            {company.address}
          </p>
          <p className="text-sm text-gray-700 dark:text-gray-200">
            {company.zip} {company.city}
          </p>
          <p className="text-sm text-gray-700 dark:text-gray-200">
            {company.country}
          </p>
        </div>
        {/* <div className="pt-4 mt-4 border-t border-gray-100 dark:border-[#333]">
          <p className="text-xs font-bold text-gray-400 mb-1">
            {t("primary_contact")}
          </p>
          <div className="flex items-center gap-2">
            <Mail size={14} className="text-brand-medium" />
            <span className="text-sm font-medium text-brand-dark dark:text-white">
              {company.contactEmail}
            </span>
          </div>
        </div> */}
      </Card>

      <Card className="p-8 flex flex-col justify-between tour-step-company-overview-stats">
        <div>
          <h3 className="text-xs font-bold text-brand-dark dark:text-white mb-6">
            {t("key_metrics")}
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 dark:bg-[#1A1A1A] rounded-[6px] border border-gray-100 dark:border-[#333]">
              <p className="text-[10px] text-gray-400 font-bold">
                {t("total_invoices")}
              </p>
              <p className="text-2xl font-bold text-brand-dark dark:text-white mt-1">
                {companyInvoices.length}
              </p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-[#1A1A1A] rounded-[6px] border border-gray-100 dark:border-[#333]">
              <p className="text-[10px] text-gray-400 font-bold">
                {t("users")}
              </p>
              {/* Use usersList.length to reflect live updates */}
              <p className="text-2xl font-bold text-brand-dark dark:text-white mt-1">
                {usersList.length}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-6">
          <div className="text-[10px] font-bold text-gray-400 mb-2">
            {t("active_channels")}
          </div>
          <div className="flex gap-2">
            {company.channels
              .filter(
                (c) => c.status === "Active" && c.type !== ChannelType.EDI,
              )
              .map((c) => (
                <div
                  key={c.type}
                  className="w-8 h-8 rounded-full border border-gray-200 dark:border-[#333] flex items-center justify-center bg-white dark:bg-[#262626]"
                  title={c.type}
                >
                  <BrandLogo type={c.type} size={20} />
                </div>
              ))}
          </div>
        </div>
      </Card>
    </div>
  );

  const renderInvoices = () => (
    <Card className="overflow-hidden border-t-4 border-t-brand-medium p-0 animate-in fade-in duration-300">
      <Table>
        <Thead>
          <Tr isHeader>
            <Th>
              <div className="flex flex-col gap-1.5 pb-1">
                <span className="text-[10px] font-bold text-gray-500">
                  {t("doc_number")}
                </span>
                <input
                  className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                  placeholder={t("filter_placeholder")}
                  onChange={(e) =>
                    handleInvoiceFilterChange("number", e.target.value)
                  }
                />
              </div>
            </Th>
            <Th>
              <div className="flex flex-col gap-1.5 pb-1">
                <span className="text-[10px] font-bold text-gray-500">
                  {t("company")}
                </span>
                <input
                  className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                  placeholder={t("filter_placeholder")}
                  onChange={(e) =>
                    handleInvoiceFilterChange("customer", e.target.value)
                  }
                />
              </div>
            </Th>
            {/* Assignee Column - Replaced 'Customer' label */}
            <Th>
              <div className="flex flex-col gap-1.5 pb-1">
                <span className="text-[10px] font-bold text-gray-500">
                  {t("assignee")}
                </span>
                <input
                  className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                  placeholder={t("filter_placeholder")}
                  onChange={(e) =>
                    handleInvoiceFilterChange("assignedTo", e.target.value)
                  }
                />
              </div>
            </Th>
            <Th>
              <div className="flex flex-col gap-1.5 pb-1">
                <span className="text-[10px] font-bold text-gray-500">
                  {t("date")}
                </span>
                <input
                  className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                  placeholder="DD.MM.YYYY"
                  onChange={(e) =>
                    handleInvoiceFilterChange("date", e.target.value)
                  }
                />
              </div>
            </Th>
            <Th>
              <div className="flex flex-col gap-1.5 pb-1">
                <span className="text-[10px] font-bold text-gray-500">
                  {t("amount")}
                </span>
                <input
                  className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                  placeholder={t("filter_placeholder")}
                  onChange={(e) =>
                    handleInvoiceFilterChange("net", e.target.value)
                  }
                />
              </div>
            </Th>
            <Th>
              <div className="flex flex-col gap-1.5 pb-1">
                <span className="text-[10px] font-bold text-gray-500">
                  {t("channel")}
                </span>
                <select
                  className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                  onChange={(e) =>
                    handleInvoiceFilterChange("channel", e.target.value)
                  }
                >
                  <option value="">{t("all")}</option>
                  {Object.values(ChannelType)
                    .filter(
                      (c) =>
                        ![
                          ChannelType.EDI,
                          ChannelType.EPOST,
                          ChannelType.SFTP,
                          ChannelType.API,
                        ].includes(c),
                    )
                    .map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                </select>
              </div>
            </Th>
            <Th>
              <div className="flex flex-col gap-1.5 pb-1">
                <span className="text-[10px] font-bold text-gray-500">
                  {t("status")}
                </span>
                <select
                  className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                  onChange={(e) =>
                    handleInvoiceFilterChange("status", e.target.value)
                  }
                >
                  <option value="">{t("all")}</option>
                  <option value="completed">{t("status_completed")}</option>
                  <option value="failed">{t("status_failed")}</option>
                  <option value="draft">{t("status_draft")}</option>
                  <option value="rejected">{t("status_rejected")}</option>
                </select>
              </div>
            </Th>
            <Th className="text-right align-bottom pb-3">{t("actions")}</Th>
          </Tr>
        </Thead>
        <Tbody>
          {paginatedInvoices.length > 0 ? (
            paginatedInvoices.map((inv) => {
              const assignedUser = inv.assignedTo
                ? getUserDetails(inv.assignedTo)
                : null;
              return (
                <Tr
                  key={inv.id}
                  onClick={() => setSelectedInvoice(inv)}
                  className="cursor-pointer hover:bg-gray-50 dark:hover:bg-[#1A1A1A] transition-colors"
                >
                  <Td className="font-bold text-brand-dark dark:text-white">
                    {inv.number}
                  </Td>

                  {/* Customer Column */}
                  <Td className="text-sm font-medium text-[#161616] dark:text-white">
                    {inv.customer}
                  </Td>

                  {/* Assignee Column showing assigned User */}
                  <Td>
                    {assignedUser ? (
                      <span className="text-sm font-medium text-[#161616] dark:text-white">
                        {assignedUser.name}
                      </span>
                    ) : (
                      <span className="text-sm text-gray-400 italic">
                        {t("unassigned")}
                      </span>
                    )}
                  </Td>

                  <Td className="text-gray-500 dark:text-gray-400 text-xs">
                    {inv.date}
                  </Td>
                  <Td className="font-medium">
                    {formatSwissCurrency(inv.net)}
                  </Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      <BrandLogo type={inv.channel} size={18} />
                      <span className="text-[9px] font-bold text-gray-500">
                        {inv.channel}
                      </span>
                    </div>
                  </Td>
                  <Td>
                    {inv.status === "completed" ? (
                      <span className="text-green-600 text-[10px] font-bold flex items-center gap-1">
                        <Check size={10} strokeWidth={4} /> {t("sent")}
                      </span>
                    ) : inv.status === "failed" || inv.status === "rejected" ? (
                      <span className="text-red-600 text-[10px] font-bold flex items-center gap-1">
                        <AlertCircle size={10} strokeWidth={4} /> {t("failed")}
                      </span>
                    ) : (
                      <span className="text-gray-400 text-[10px] font-bold">
                        {t("draft")}
                      </span>
                    )}
                  </Td>
                  <Td className="text-right">
                    <button
                      className="text-brand-medium hover:text-brand-dark transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedInvoice(inv);
                      }}
                    >
                      <ArrowUpRight size={16} />
                    </button>
                  </Td>
                </Tr>
              );
            })
          ) : (
            <Tr>
              <Td
                colSpan={8}
                className="text-center py-16 bg-[#f4f4f4]/50 dark:bg-[#161616]"
              >
                <div className="flex flex-col items-center justify-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-[#262626] flex items-center justify-center text-gray-400">
                    <Search size={24} />
                  </div>
                  <div className="text-sm font-bold text-gray-600 dark:text-gray-300">
                    No records found
                  </div>
                  <div className="text-xs text-gray-500 max-w-sm text-center">
                    We couldn't find any invoices matching your current filters
                    or page selection. Try adjusting your search criteria.
                  </div>
                </div>
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>

      <div className="px-6 py-4 border-t border-gray-200 dark:border-[#393939] flex items-center justify-between gap-2 bg-gray-50/50 dark:bg-[#161616]">
        <div className="text-[10px] font-bold text-gray-400">
          Showing{" "}
          {paginatedInvoices.length > 0
            ? (invoicePage - 1) * itemsPerPage + 1
            : 0}{" "}
          to {Math.min(invoicePage * itemsPerPage, companyInvoices.length)} of{" "}
          {companyInvoices.length} entries
        </div>
        <Pagination
          currentPage={invoicePage}
          totalPages={displayTotalInvoicePages}
          onPageChange={setInvoicePage}
        />
      </div>
    </Card>
  );

  const renderUsers = () => (
    <Card className="overflow-hidden p-0 animate-in fade-in duration-300 border-t-4 border-t-brand-medium tour-step-company-users">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616] flex justify-between items-center">
        <h3 className="font-bold text-brand-dark dark:text-white text-sm">
          {t("associated_users")}
        </h3>
        <Button
          size="sm"
          onClick={() => setIsAddingUser(true)}
          className="gap-2"
          disabled={isAddingUser}
        >
          <Plus size={14} /> {t("add_user")}
        </Button>
      </div>
      <Table>
        <Thead>
          <Tr isHeader>
            <Th>
              <div className="flex flex-col gap-1.5 pb-1">
                <span className="text-[10px] font-bold text-gray-500">
                  {t("user")}
                </span>
                <input
                  className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                  placeholder={t("filter_placeholder")}
                  value={userFilters.name}
                  onChange={(e) =>
                    setUserFilters({ ...userFilters, name: e.target.value })
                  }
                />
              </div>
            </Th>
            <Th>
              <div className="flex flex-col gap-1.5 pb-1">
                <span className="text-[10px] font-bold text-gray-500">
                  {t("email_address")}
                </span>
                <input
                  className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                  placeholder={t("filter_placeholder")}
                  value={userFilters.email}
                  onChange={(e) =>
                    setUserFilters({ ...userFilters, email: e.target.value })
                  }
                />
              </div>
            </Th>
            <Th>
              <div className="flex flex-col gap-1.5 pb-1">
                <span className="text-[10px] font-bold text-gray-500">
                  {t("role")}
                </span>
                <select
                  className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                  value={userFilters.role}
                  onChange={(e) =>
                    setUserFilters({ ...userFilters, role: e.target.value })
                  }
                >
                  <option value="All">{t("all")}</option>
                  <option value="Admin">{t("role_admin")}</option>
                  <option value="Accountant">{t("role_accountant")}</option>
                  <option value="Viewer">{t("role_viewer")}</option>
                </select>
              </div>
            </Th>
            <Th>
              <span className="text-[10px] font-bold text-gray-500">
                {t("last_login")}
              </span>
            </Th>
            <Th className="text-right">{t("actions")}</Th>
          </Tr>
        </Thead>
        <Tbody>
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
              <Tr key={user.id}>
                <Td>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand-light dark:bg-[#262626] flex items-center justify-center text-xs font-bold text-brand-dark dark:text-white">
                      {user.name
                        ? user.name
                            .split(" ")
                            .map((n: string) => n[0])
                            .join("")
                        : "U"}
                    </div>
                    <span className="font-bold text-brand-dark dark:text-white">
                      {user.name}
                    </span>
                  </div>
                </Td>
                <Td className="text-gray-500 dark:text-gray-400">
                  {user.email}
                </Td>
                <Td>
                  <span className="px-2 py-0.5 bg-gray-100 dark:bg-[#262626] rounded text-[10px] font-bold text-gray-600 dark:text-gray-300">
                    {user.role}
                  </span>
                </Td>
                <Td className="text-gray-500 dark:text-gray-400 text-xs font-mono">
                  {user.lastLogin}
                </Td>
                <Td className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => navigate(`/settings/users/${user.id}`)}
                      className="text-brand-medium hover:text-brand-dark transition-colors"
                      title="View Details"
                    >
                      <ArrowUpRight size={16} />
                    </button>
                    <button
                      onClick={() => setUserToDelete(user.id)}
                      className="text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete User"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </Td>
              </Tr>
            ))
          ) : (
            <Tr>
              <Td
                colSpan={5}
                className="text-center py-12 text-gray-400 font-bold text-xs"
              >
                {t("no_users_found")}
              </Td>
            </Tr>
          )}
        </Tbody>
      </Table>

      <Modal
        isOpen={isAddingUser}
        onClose={() => setIsAddingUser(false)}
        title={t("add_user")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsAddingUser(false)}>
              {t("cancel")}
            </Button>
            <Button
              className="bg-brand-medium hover:bg-brand-dark text-white border-transparent"
              onClick={handleAddUser}
            >
              Add User
            </Button>
          </>
        }
      >
        <div className="space-y-4 py-4">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">
              {t("full_name")}
            </label>
            <Input
              placeholder={t("full_name")}
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">
              {t("email_address")}
            </label>
            <Input
              placeholder={t("email_address")}
              value={newUser.email}
              onChange={(e) =>
                setNewUser({ ...newUser, email: e.target.value })
              }
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">
              Role
            </label>
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              className="h-10 w-full bg-white dark:bg-[#111111] border border-gray-200 dark:border-[#333] rounded-lg text-sm px-3 outline-none focus:border-brand-medium"
            >
              <option value="Admin">{t("role_admin")}</option>
              <option value="Accountant">{t("role_accountant")}</option>
              <option value="Viewer">{t("role_viewer")}</option>
            </select>
          </div>
        </div>
      </Modal>
    </Card>
  );

  const renderChannels = () => (
    <div className="grid grid-cols-1 gap-12 animate-in fade-in duration-300">
      {/* Inbound Section */}
      {company.inboundChannels && company.inboundChannels.length > 0 && (
        <div>
          <h4 className="text-xs font-bold text-gray-500 mb-6 flex items-center gap-2">
            {t("inbound_channels")}{" "}
            <div className="h-px flex-1 bg-gray-200 dark:bg-[#333]"></div>
          </h4>
          <div className="flex flex-col gap-2">
            {company.inboundChannels.map((channel, i) => (
              <div
                key={i}
                className="flex rounded-lg overflow-hidden border border-gray-200 dark:border-[#333] opacity-100 transition-all duration-200"
              >
                <div className="w-16 bg-gray-100 dark:bg-[#1a1a1a] flex items-center justify-center shrink-0 border-r border-gray-200 dark:border-[#333]">
                  <div className="flex items-center justify-center w-10 h-10 rounded overflow-hidden">
                    <BrandLogo type={channel.type} size={40} />
                  </div>
                </div>
                <div className="flex-1 bg-white dark:bg-[#111111] p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div>
                      <h4 className="font-bold text-brand-dark dark:text-white text-base leading-none mb-1">
                        {channel.type}
                      </h4>
                      <p
                        className={`text-[10px] font-black ${
                          channel.status === "Active"
                            ? "text-brand-medium text-opacity-80"
                            : channel.status === "Pending"
                              ? "text-yellow-600"
                              : "text-gray-400"
                        }`}
                      >
                        {channel.status}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Toggle
                      label=""
                      enabled={channel.status === "Active"}
                      onChange={() =>
                        toggleChannelStatus("inbound", channel.type)
                      }
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-[10px] h-8 px-4"
                      onClick={() =>
                        handleConfigureChannel(channel.type, "inbound")
                      }
                    >
                      Configure
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Outbound Section */}
      <div>
        <h4 className="text-xs font-bold text-brand-medium flex items-center gap-2 mb-6">
          {t("outbound_channels")}{" "}
          <div className="h-px w-16 bg-brand-light dark:bg-[#333] ml-2"></div>
        </h4>

        <Card className="mb-6 border border-gray-200 dark:border-[#333] divide-y divide-gray-200 dark:divide-[#333] tour-step-company-channels">
          {/* Global Automation Toggle */}
          <div className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-brand-light dark:bg-[#262626] flex items-center justify-center text-brand-dark dark:text-white">
                <Zap size={16} />
              </div>
              <div>
                <h4 className="font-bold text-brand-dark dark:text-white text-sm">
                  {t("automate_process")}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {t("automate_process_desc")}
                </p>
              </div>
            </div>
            <Toggle
              label={company.automateProcess ? t("active") : t("inactive")}
              enabled={!!company.automateProcess}
              onChange={toggleCompanyAutomation}
            />
          </div>

          {/* Automated Channel Fallback Toggle */}
          <div className="p-4 items-center justify-between hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors hidden">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-[#4ade80]/10 dark:bg-[#4ade80]/20 flex items-center justify-center text-[#16a34a] dark:text-[#4ade80]">
                <RefreshCw size={16} />
              </div>
              <div>
                <h4 className="font-bold text-brand-dark dark:text-white text-sm">
                  AUTOMATED CHANNEL FALLBACK
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 max-w-xl">
                  When enabled, if there is an issue with any channel, the
                  system will automatically check the next channel based on the
                  defined priority until a successful channel is found.
                </p>
              </div>
            </div>
            <Toggle
              label={company.automatedChannelFallback ? "ACTIVE" : "INACTIVE"}
              enabled={!!company.automatedChannelFallback}
              onChange={toggleChannelFallback}
              labelClassName="!text-[#16a34a] dark:!text-[#4ade80] font-bold text-xs"
            />
          </div>

          {/* Avoid Duplicate Files Toggle */}
          <div className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-[#3b82f6]/10 dark:bg-[#3b82f6]/20 flex items-center justify-center text-[#2563eb] dark:text-[#3b82f6]">
                <FileText size={16} />
              </div>
              <div>
                <h4 className="font-bold text-brand-dark dark:text-white text-sm">
                  AVOID DUPLICATE FILES
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 max-w-xl">
                  When enabled, the system will check for duplicate files before
                  processing outbound transactions to prevent sending the same
                  document multiple times.
                </p>
              </div>
            </div>
            <Toggle
              label={company.avoidDuplicateFiles ? "ACTIVE" : "INACTIVE"}
              enabled={!!company.avoidDuplicateFiles}
              onChange={toggleAvoidDuplicateFiles}
              labelClassName="!text-[#2563eb] dark:!text-[#3b82f6] font-bold text-xs"
            />
          </div>
        </Card>

        <div className="relative flex items-center gap-2 mb-3">
          <h4 className="text-[10px] font-bold text-gray-500 m-0">
            CHANNEL FALLBACK ORDER
          </h4>
          <div className="group relative flex items-center justify-center text-gray-400 hover:text-brand-dark dark:hover:text-white cursor-help">
            <Info size={14} />
            <div className="absolute top-1/2 left-full -translate-y-1/2 ml-2 w-64 p-3 bg-gray-900 border border-gray-700 text-white text-xs rounded shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20 pointer-events-none">
              <strong className="block mb-1 text-[11px] text-gray-300">
                How Channel Priority Works
              </strong>
              <p className="text-gray-400 leading-relaxed max-w-sm">
                Channels are processed from top (highest priority) to bottom. If
                a transaction fails or the channel is inactive, the system will
                automatically fall back to the next available channel in the
                list.
                <br />
                <br />
                <b>{t('drag_and_drop_reorder')}</b>
                list.
              </p>
              <div className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-3 h-3 bg-gray-900 border-l border-b border-gray-700 rotate-45"></div>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {company.channels
            .filter((c) => c.type !== ChannelType.EDI)
            .map((c) => ({
              ...c,
              priority: c.priority ?? getDefaultPriority(c.type),
            }))
            .sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99))
            .map((channel, index, arr) => (
              <div
                key={channel.type}
                draggable={true}
                onDragStart={(e) => handleDragStart(e, channel.type)}
                onDragEnd={handleDragEnd}
                onDragEnter={(e) => {
                  e.preventDefault();
                }}
                onDragOver={(e) => handleDragOver(e, channel.type)}
                onDrop={(e) => handleDrop(e, channel.type)}
                className={`flex rounded-lg overflow-hidden border transition-all duration-200 cursor-grab active:cursor-grabbing opacity-100 ${
                  dragOverChannel === channel.type
                    ? "border-dashed scale-[1.02] bg-brand-medium/5 border-brand-medium"
                    : "border-gray-200 dark:border-[#333]"
                }`}
              >
                <div className="w-10 bg-gray-100 dark:bg-[#1a1a1a] flex flex-col items-center justify-center gap-1 shrink-0 border-r border-gray-200 dark:border-[#333] pointer-events-none">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 15 15"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="text-gray-400 w-4 h-4"
                  >
                    <path
                      d="M5.5 4.625C6.12132 4.625 6.625 4.12132 6.625 3.5C6.625 2.87868 6.12132 2.375 5.5 2.375C4.87868 2.375 4.375 2.87868 4.375 3.5C4.375 4.12132 4.87868 4.625 5.5 4.625ZM9.5 4.625C10.1213 4.625 10.625 4.12132 10.625 3.5C10.625 2.87868 10.1213 2.375 9.5 2.375C8.87868 2.375 8.375 2.87868 8.375 3.5C8.375 4.12132 8.87868 4.625 9.5 4.625ZM10.625 7.5C10.625 8.12132 10.1213 8.625 9.5 8.625C8.87868 8.625 8.375 8.12132 8.375 7.5C8.375 6.87868 8.87868 6.375 9.5 6.375C10.1213 6.375 10.625 6.87868 10.625 7.5ZM5.5 8.625C6.12132 8.625 6.625 8.12132 6.625 7.5C6.625 6.87868 6.12132 6.375 5.5 6.375C4.87868 6.375 4.375 6.87868 4.375 7.5C4.375 8.12132 4.87868 8.625 5.5 8.625ZM10.625 11.5C10.625 12.1213 10.1213 12.625 9.5 12.625C8.87868 12.625 8.375 12.1213 8.375 11.5C8.375 10.8786 8.87868 10.375 9.5 10.375C10.1213 10.375 10.625 10.8786 10.625 11.5ZM5.5 12.625C6.12132 12.625 6.625 12.1213 6.625 11.5C6.625 10.8786 6.12132 10.375 5.5 10.375C4.87868 10.375 4.375 10.8786 4.375 11.5C4.375 12.1213 4.87868 12.625 5.5 12.625Z"
                      fill="currentColor"
                      fillRule="evenodd"
                      clipRule="evenodd"
                    ></path>
                  </svg>
                  <span className="text-[10px] text-gray-500 font-bold">
                    {index + 1}
                  </span>
                </div>
                <div className="flex-1 bg-white dark:bg-[#111111] p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4 pointer-events-none">
                    <div className="flex items-center justify-center w-10 h-10 rounded overflow-hidden">
                      <BrandLogo type={channel.type} size={40} />
                    </div>
                    <div>
                      <h4 className="font-bold text-brand-dark dark:text-white text-base leading-none mb-1">
                        {channel.type}
                      </h4>
                      <p
                        className={`text-[10px] font-black ${
                          channel.status === "Active"
                            ? "text-brand-medium text-opacity-80"
                            : channel.status === "Pending"
                              ? "text-yellow-600"
                              : "text-gray-400"
                        }`}
                      >
                        {channel.status}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Toggle
                      label=""
                      enabled={channel.status === "Active"}
                      onChange={() =>
                        toggleChannelStatus("outbound", channel.type)
                      }
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-[10px] h-8 px-4"
                      onClick={() =>
                        handleConfigureChannel(channel.type, "outbound")
                      }
                    >
                      Configure
                    </Button>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );

  const renderProcessConfiguration = () => (
    <div className="animate-in fade-in duration-500">
      <Card className="p-8 bg-[#0A0A0A] border-[#262626] tour-step-company-process">
        <div className="space-y-8">
          {/* Direction */}
          <div>
            <label className="text-sm font-bold text-white flex items-center gap-1 mb-3">
              Direction <span className="text-red-500">*</span>{" "}
              <AlertCircle size={14} className="text-[#C4F033]" />
            </label>
            <div className="flex items-center gap-6">
              <button
                onClick={() =>
                  setProcessConfig({ ...processConfig, direction: "Send" })
                }
                className="flex items-center gap-2 group focus:outline-none"
              >
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${processConfig.direction === "Send" ? "border-[#C4F033]" : "border-[#444] group-hover:border-gray-400"}`}
                >
                  {processConfig.direction === "Send" && (
                    <div className="w-2.5 h-2.5 rounded-full bg-[#C4F033]" />
                  )}
                </div>
                <span
                  className={`text-sm font-bold ${processConfig.direction === "Send" ? "text-white" : "text-gray-500"}`}
                >
                  Send
                </span>
              </button>
              <button
                onClick={() =>
                  setProcessConfig({ ...processConfig, direction: "Receive" })
                }
                className="flex items-center gap-2 group focus:outline-none"
              >
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${processConfig.direction === "Receive" ? "border-[#C4F033]" : "border-[#444] group-hover:border-gray-400"}`}
                >
                  {processConfig.direction === "Receive" && (
                    <div className="w-2.5 h-2.5 rounded-full bg-[#C4F033]" />
                  )}
                </div>
                <span
                  className={`text-sm font-bold ${processConfig.direction === "Receive" ? "text-white" : "text-gray-500"}`}
                >
                  Receive
                </span>
              </button>
            </div>
          </div>

          {/* Document-Type */}
          <div>
            <label className="text-sm font-bold text-white flex items-center gap-1 mb-3">
              Document-type <span className="text-red-500">*</span>{" "}
              <AlertCircle size={14} className="text-[#C4F033]" />
            </label>
            <div className="flex items-center bg-[#111111] rounded-md p-1 w-fit border border-[#262626]">
              {["Invoice", "Delivery Notes", "Order"].map((type) => (
                <button
                  key={type}
                  onClick={() =>
                    setProcessConfig({ ...processConfig, documentType: type })
                  }
                  className={`px-6 py-2 text-sm font-medium rounded-md transition-colors ${
                    processConfig.documentType === type
                      ? "bg-[#262626] text-white"
                      : "text-gray-500 hover:text-gray-300"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <hr className="border-[#262626]" />

          {/* Document Formats Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">{t('document_formats')}</h3>
              <Button
                variant="primary"
                className="flex items-center gap-2"
                onClick={() => {
                  const newId = String(Date.now());
                  setProcessConfig({
                    ...processConfig,
                    formats: [
                      ...processConfig.formats,
                      {
                        id: newId,
                        documentFormat: "SAP02",
                        encoding: "utf-8",
                        includePdf: "System Creates",
                      },
                    ],
                  });
                }}
              >
                <Plus size={16} /> Add Format
              </Button>
            </div>

            <div className="space-y-6">
              {processConfig.formats.map((format, index) => (
                <div
                  key={format.id}
                  className="border border-[#262626] rounded-xl p-6 bg-[#111111] relative"
                >
                  {processConfig.formats.length > 1 && (
                    <button
                      onClick={() => setFormatToDelete(format.id)}
                      className="absolute top-4 right-4 text-gray-500 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="text-sm font-bold text-white flex items-center gap-1 mb-2">
                        Format {index + 1}{" "}
                        <span className="text-red-500">*</span>{" "}
                        <AlertCircle size={14} className="text-[#C4F033]" />
                      </label>
                      <CustomSelect
                        label=""
                        value={format.documentFormat}
                        options={["SAP02", "XML", "JSON", "PDF"]}
                        onSelect={(val) => {
                          const newFormats = [...processConfig.formats];
                          newFormats[index].documentFormat = val;
                          setProcessConfig({
                            ...processConfig,
                            formats: newFormats,
                          });
                        }}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-bold text-white flex items-center gap-1 mb-2">
                        Encoding <span className="text-red-500">*</span>{" "}
                        <AlertCircle size={14} className="text-[#C4F033]" />
                      </label>
                      <CustomSelect
                        label=""
                        value={format.encoding}
                        options={["utf-8", "iso-8859-1", "ascii"]}
                        onSelect={(val) => {
                          const newFormats = [...processConfig.formats];
                          newFormats[index].encoding = val;
                          setProcessConfig({
                            ...processConfig,
                            formats: newFormats,
                          });
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-bold text-white flex items-center gap-1 mb-3">
                      PDF handling <span className="text-red-500">*</span>{" "}
                      <AlertCircle size={14} className="text-[#C4F033]" />
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div
                        className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                          format.includePdf === "System Creates"
                            ? "border-[#C4F033] bg-[#1A1A1A]"
                            : "border-[#262626] bg-[#111111] hover:border-[#333]"
                        }`}
                        onClick={() => {
                          const newFormats = [...processConfig.formats];
                          newFormats[index].includePdf = "System Creates";
                          setProcessConfig({
                            ...processConfig,
                            formats: newFormats,
                          });
                        }}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <FileText
                            size={16}
                            className={
                              format.includePdf === "System Creates"
                                ? "text-[#C4F033]"
                                : "text-gray-400"
                            }
                          />
                          <span className="text-sm font-bold text-white">
                            System Creates
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">
                          System automatically generates PDF from the data.
                        </p>
                      </div>

                      <div
                        className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                          format.includePdf === "Customer (Normal)"
                            ? "border-[#C4F033] bg-[#1A1A1A]"
                            : "border-[#262626] bg-[#111111] hover:border-[#333]"
                        }`}
                        onClick={() => {
                          const newFormats = [...processConfig.formats];
                          newFormats[index].includePdf = "Customer (Normal)";
                          setProcessConfig({
                            ...processConfig,
                            formats: newFormats,
                          });
                        }}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <FileText
                            size={16}
                            className={
                              format.includePdf === "Customer (Normal)"
                                ? "text-[#C4F033]"
                                : "text-gray-400"
                            }
                          />
                          <span className="text-sm font-bold text-white">
                            Customer (Normal)
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">
                          Customer provides PDF as a separate attachment.
                        </p>
                      </div>

                      <div
                        className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                          format.includePdf === "Customer (Embedded)"
                            ? "border-[#C4F033] bg-[#1A1A1A]"
                            : "border-[#262626] bg-[#111111] hover:border-[#333]"
                        }`}
                        onClick={() => {
                          const newFormats = [...processConfig.formats];
                          newFormats[index].includePdf = "Customer (Embedded)";
                          setProcessConfig({
                            ...processConfig,
                            formats: newFormats,
                          });
                        }}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <FileText
                            size={16}
                            className={
                              format.includePdf === "Customer (Embedded)"
                                ? "text-[#C4F033]"
                                : "text-gray-400"
                            }
                          />
                          <span className="text-sm font-bold text-white">
                            Customer (Embedded)
                          </span>
                        </div>
                        <p className="text-xs text-gray-500">
                          PDF is embedded directly within the data payload.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6">
            <Button variant="outline" onClick={() => {}}>
              {t("cancel")}
            </Button>
            <Button variant="primary" onClick={() => {}}>
              {t("save")}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );

  const renderTxLogs = () => (
    <Card className="p-0 overflow-hidden border-t-4 border-t-brand-medium animate-in fade-in duration-300 tour-step-company-logs">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616]">
        <h3 className="font-bold text-brand-dark dark:text-white text-sm">
          Transaction Logs
        </h3>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <Thead>
            <Tr isHeader>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1 relative">
                  <span className="text-[10px] font-bold text-gray-500">
                    Timestamp
                  </span>
                  <DateRangeFilter
                    onFilterChange={(value) =>
                      handleTxLogFilterChange("timestamp", value)
                    }
                    className="bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 text-gray-600 dark:text-gray-300"
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">
                    Document
                  </span>
                  <input
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) =>
                      handleTxLogFilterChange("document", e.target.value)
                    }
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">
                    Customer
                  </span>
                  <input
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) =>
                      handleTxLogFilterChange("customer", e.target.value)
                    }
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">
                    Action
                  </span>
                  <select
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                    onChange={(e) =>
                      handleTxLogFilterChange("action", e.target.value)
                    }
                  >
                    <option value="">All</option>
                    {txUniqueActions.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">
                    Channel
                  </span>
                  <select
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                    onChange={(e) =>
                      handleTxLogFilterChange("channel", e.target.value)
                    }
                  >
                    <option value="">All</option>
                    {txUniqueChannels.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">
                    Status
                  </span>
                  <select
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                    onChange={(e) =>
                      handleTxLogFilterChange("status", e.target.value)
                    }
                  >
                    <option value="">All</option>
                    {uniqueStatuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">
                    Details
                  </span>
                  <input
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) =>
                      handleTxLogFilterChange("details", e.target.value)
                    }
                  />
                </div>
              </Th>
            </Tr>
          </Thead>
          <Tbody>
            {paginatedTxLogs.length > 0 ? (
              paginatedTxLogs.map((log) => (
                <Tr
                  key={log.id}
                  className="hover:bg-gray-50 dark:hover:bg-[#111111] transition-colors"
                >
                  <Td className="whitespace-nowrap text-xs text-gray-500">
                    {log.timestamp}
                  </Td>
                  <Td>
                    <div>
                      <div className="font-medium">{log.documentNumber}</div>
                      <div className="text-xs text-gray-500">
                        {log.documentType}
                      </div>
                    </div>
                  </Td>
                  <Td className="font-medium">{log.customer}</Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(log.status)}
                      <span className="font-medium">{log.action}</span>
                    </div>
                  </Td>
                  <Td>
                    {log.channel ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                        {log.channel}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </Td>
                  <Td>{getLogStatusBadge(log.status)}</Td>
                  <Td
                    className="text-gray-600 dark:text-gray-400 max-w-md truncate"
                    title={log.details}
                  >
                    {log.details}
                  </Td>
                </Tr>
              ))
            ) : (
              <Tr>
                <Td colSpan={7} className="text-center py-8 text-gray-500">
                  No logs found matching your filters.
                </Td>
              </Tr>
            )}
          </Tbody>
        </Table>

        <div className="px-6 py-4 border-t border-gray-200 dark:border-[#393939] flex items-center justify-between gap-2 bg-gray-50/50 dark:bg-[#161616]">
          <div className="text-[10px] font-bold text-gray-400">
            Showing{" "}
            {paginatedTxLogs.length > 0
              ? (txLogPage - 1) * itemsPerPage + 1
              : 0}{" "}
            to {Math.min(txLogPage * itemsPerPage, companyTxLogs.length)} of{" "}
            {companyTxLogs.length} entries
          </div>
          <Pagination
            currentPage={txLogPage}
            totalPages={displayTotalTxPages}
            onPageChange={setTxLogPage}
          />
        </div>
      </div>
    </Card>
  );

  const renderSysLogs = () => (
    <Card className="p-0 overflow-hidden border-t-4 border-t-brand-medium animate-in fade-in duration-300">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616]">
        <h3 className="font-bold text-brand-dark dark:text-white text-sm">
          System Logs
        </h3>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <Thead>
            <Tr isHeader>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1 relative">
                  <span className="text-[10px] font-bold text-gray-500">
                    Timestamp
                  </span>
                  <DateRangeFilter
                    onFilterChange={(value) =>
                      handleSysLogFilterChange("timestamp", value)
                    }
                    className="bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 text-gray-600 dark:text-gray-300"
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">
                    User
                  </span>
                  <input
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) =>
                      handleSysLogFilterChange("user", e.target.value)
                    }
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">
                    Category
                  </span>
                  <select
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                    onChange={(e) =>
                      handleSysLogFilterChange("category", e.target.value)
                    }
                  >
                    <option value="">All</option>
                    {sysUniqueCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">
                    Action
                  </span>
                  <select
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                    onChange={(e) =>
                      handleSysLogFilterChange("action", e.target.value)
                    }
                  >
                    <option value="">All</option>
                    {sysUniqueActions.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">
                    Status
                  </span>
                  <select
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                    onChange={(e) =>
                      handleSysLogFilterChange("status", e.target.value)
                    }
                  >
                    <option value="">All</option>
                    {uniqueStatuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">
                    Details
                  </span>
                  <input
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) =>
                      handleSysLogFilterChange("details", e.target.value)
                    }
                  />
                </div>
              </Th>
            </Tr>
          </Thead>
          <Tbody>
            {paginatedSysLogs.length > 0 ? (
              paginatedSysLogs.map((log) => (
                <Tr
                  key={log.id}
                  className="hover:bg-gray-50 dark:hover:bg-[#111111] transition-colors"
                >
                  <Td className="whitespace-nowrap text-xs text-gray-500">
                    {log.timestamp}
                  </Td>
                  <Td className="font-medium">{log.user}</Td>
                  <Td className="text-gray-600 dark:text-gray-400">
                    {log.category}
                  </Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(log.status)}
                      <span className="font-medium">{log.action}</span>
                    </div>
                  </Td>
                  <Td>{getLogStatusBadge(log.status)}</Td>
                  <Td
                    className="text-gray-600 dark:text-gray-400 max-w-md truncate"
                    title={log.details}
                  >
                    {log.details}
                  </Td>
                </Tr>
              ))
            ) : (
              <Tr>
                <Td colSpan={7} className="text-center py-8 text-gray-500">
                  No settings logs found matching your filters.
                </Td>
              </Tr>
            )}
          </Tbody>
        </Table>

        <div className="px-6 py-4 border-t border-gray-200 dark:border-[#393939] flex items-center justify-between gap-2 bg-gray-50/50 dark:bg-[#161616]">
          <div className="text-[10px] font-bold text-gray-400">
            Showing{" "}
            {paginatedSysLogs.length > 0
              ? (sysLogPage - 1) * itemsPerPage + 1
              : 0}{" "}
            to {Math.min(sysLogPage * itemsPerPage, companySysLogs.length)} of{" "}
            {companySysLogs.length} entries
          </div>
          <Pagination
            currentPage={sysLogPage}
            totalPages={displayTotalSysPages}
            onPageChange={setSysLogPage}
          />
        </div>
      </div>
    </Card>
  );

  return (
    <div className="p-6 space-y-8 max-w-[1920px] mx-auto animate-in fade-in duration-500">
      <div className="tour-step-company-header">
        <PageHeader
          title={company.name}
          breadcrumbs={[
            { label: t("main") },
            { label: t("companies") },
            { label: company.name },
          ]}
          onBack={() => navigate(-1)}
          actions={
            <div className="relative" ref={statusDropdownRef}>
              <button
                onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-[10px] font-black border shadow-sm transition-colors cursor-pointer ${
                  company.status === "Active"
                    ? "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/40"
                    : "bg-gray-100 text-gray-500 border-gray-200 dark:bg-[#161616] dark:text-gray-400 dark:border-[#333] hover:bg-gray-200 dark:hover:bg-[#222]"
                }`}
              >
                {company.status === "Active" ? t("active") : t("inactive")}
                <ChevronDown size={14} className={`transition-transform duration-200 ${isStatusDropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {isStatusDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-[#161616] border border-gray-100 dark:border-[#333] rounded-lg shadow-lg overflow-hidden z-[100] p-1">
                  <div className="flex flex-col">
                    <button 
                      onClick={() => {
                        setIsStatusDropdownOpen(false);
                        if(company.status !== "Active") setIsStatusModalOpen(true);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs font-bold rounded-md transition-colors flex items-center gap-2 ${
                        company.status === "Active" 
                          ? 'bg-brand-light/50 dark:bg-[#262626] text-[#474D22] dark:text-white' 
                          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626]'
                      }`}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${company.status === "Active" ? 'bg-[#474D22] dark:bg-green-400' : 'bg-transparent'}`} />
                      {t("active")}
                    </button>
                    <button 
                      onClick={() => {
                        setIsStatusDropdownOpen(false);
                        if(company.status !== "Inactive") setIsStatusModalOpen(true);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs font-bold rounded-md transition-colors flex items-center gap-2 ${
                        company.status === "Inactive" 
                          ? 'bg-brand-light/50 dark:bg-[#262626] text-[#474D22] dark:text-white' 
                          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#262626]'
                      }`}
                    >
                      <div className={`w-1.5 h-1.5 rounded-full ${company.status === "Inactive" ? 'bg-[#474D22] dark:bg-gray-400' : 'bg-transparent'}`} />
                      {t("inactive")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          }
        />
      </div>

      <div className="flex items-center gap-1 bg-[#F5F7FA] dark:bg-[#262626] p-1 rounded-md w-fit mb-6">
        {(
          [
            "OVERVIEW",
            "INVOICES",
            "USERS",
            "CHANNELS",
            "PROCESS_CONFIGURATION",
            "LOGS",
            "SYSTEM_LOGS",
          ] as const
        ).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`capitalize h-8 px-6 text-[10px] font-bold rounded-sm transition-all tour-step-company-tab-${tab} ${
              activeTab === tab
                ? "bg-white dark:bg-[#161616] text-brand-dark dark:text-white shadow-sm"
                : "text-gray-500 hover:text-brand-dark dark:hover:text-white"
            }`}
          >
            {tab.replace("_", " ").toLowerCase()}
          </button>
        ))}
      </div>

      <div>
        {activeTab === "OVERVIEW" && renderOverview()}
        {activeTab === "INVOICES" && renderInvoices()}
        {activeTab === "USERS" && renderUsers()}
        {activeTab === "CHANNELS" && renderChannels()}
        {activeTab === "PROCESS_CONFIGURATION" && renderProcessConfiguration()}
        {activeTab === "LOGS" && renderTxLogs()}
        {activeTab === "SYSTEM_LOGS" && renderSysLogs()}
      </div>

      <ConfirmModal
        isOpen={userToDelete !== null}
        onClose={() => setUserToDelete(null)}
        onConfirm={confirmDeleteUser}
        title="Remove User"
        message="Are you sure you want to remove this user from the company? This action cannot be undone."
        confirmText="Remove"
      />

      <ConfirmModal
        isOpen={formatToDelete !== null}
        onClose={() => setFormatToDelete(null)}
        onConfirm={confirmDeleteFormat}
        title="Delete Format"
        message="Are you sure you want to delete this process format?"
      />

      <ConfirmModal
        isOpen={pendingPriorityChange !== null}
        onClose={() => setPendingPriorityChange(null)}
        onConfirm={confirmPriorityChange}
        title={t("change_priority")}
        message="Are you sure you want to change the priority of this channel?"
        confirmText={t("confirm_change")}
        destructive={false}
      />

      <ConfirmModal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        onConfirm={toggleCompanyStatus}
        title={`${t("mark_as")} ${company.status === "Active" ? t("inactive") : t("active")}?`}
        message={t("are_you_sure_status").replace("{name}", company.name).replace("{status}", company.status === "Active" ? t("inactive") : t("active"))}
        confirmText={`${t("mark_as")} ${company.status === "Active" ? t("inactive") : t("active")}`}
        destructive={company.status === "Active"}
      />

      <ChooseEBillSetupModal
        isOpen={isChooseSetupModalOpen}
        onClose={() => setIsChooseSetupModalOpen(false)}
        onConfigureNew={() => {
          navigate(`/settings/channels/ebill?companyId=${company?.id}&new=true`);
        }}
        onConnectExisting={() => {
          setIsBillerSearchOpen(true);
        }}
      />

      <BillerSearchModal
        isOpen={isBillerSearchOpen}
        onClose={() => setIsBillerSearchOpen(false)}
        existingCompanies={companiesData}
        onSelectCompany={(companyId, mode) => {
          setIsBillerSearchOpen(false);
          navigate(`/settings/channels/ebill?companyId=${company?.id}&company=${encodeURIComponent(companyId)}`);
        }}
        onAddBillerCompany={(record) => {
          setIsBillerSearchOpen(false);
          navigate(`/settings/channels/ebill?companyId=${company?.id}&company=${encodeURIComponent(record.companyName)}`);
        }}
        cancelLabel="Cancel"
      />
    </div>
  );
};

export default CompanyDetail;
