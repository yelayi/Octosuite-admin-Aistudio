
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, Card, Button, Input , InfoTooltip } from '../../components/UI';
import { Plus, Edit, Trash2, Copy, Check, Server, ArrowLeft, Terminal, Book, Search, FileText, ChevronDown, Lock, Globe, ExternalLink } from '../../components/Icons';
import { useTranslation } from '../../contexts/LanguageContext';
import { useToast } from '../../contexts/ToastContext';
import { useLogs } from '../../contexts/LogsContext';
import { useAuth } from '../../contexts/AuthContext';
import { ConfirmModal } from '../../components/ConfirmModal';

interface Project {
  id: string;
  name: string;
  clientId: string;
  created: string;
  lastUsed: string;
}

const ApiInboundConfiguration: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { success, showSuccessModal } = useToast();
  const { addSettingsLog } = useLogs();
  const { user } = useAuth();
  const [view, setView] = useState<'LIST' | 'FORM'>('LIST');
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([
    { id: '1', name: 'test', clientId: 'e6m7JTwvtTg0buBEufXp3sYcWAH5k6GB75pTRojM', created: '04/11/2025, 15:20:37', lastUsed: '04/11/2025, 15:20:37' },
    { id: '2', name: 'test 2', clientId: 'DT98kMMlbd6gr9pHP1whUb2Rez0OjpWtWRXDas1H', created: '11/02/2026, 18:26:14', lastUsed: '11/02/2026, 18:26:14' }
  ]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [newProjectName, setNewProjectName] = useState('');
  const [expandedEndpoint, setExpandedEndpoint] = useState<string | null>(null);

  const goBack = () => navigate('/dashboard');

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    success('Copied to clipboard');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const confirmDeleteProject = () => {
    if (projectToDelete) {
      const target = projects.find(p => p.id === projectToDelete);
      setProjects(projects.filter(p => p.id !== projectToDelete));
      setProjectToDelete(null);
      addSettingsLog({
        user: user?.name || 'Admin User',
        company: 'iomarket AG',
        category: 'Integration',
        action: 'Deleted',
        title: `API Project Deleted · ${target?.name || 'Project'}`,
        details: `Removed API inbound project "${target?.name || projectToDelete}".`,
        status: 'warning',
        targetPath: '/settings/inbound/api',
        notify: true,
      });
      showSuccessModal('Project Deleted', 'Project deleted successfully.');
    }
  };

  const handleCreate = () => {
    if (!newProjectName.trim()) return;
    
    const newProject: Project = {
      id: Date.now().toString(),
      name: newProjectName,
      // Generate pseudo-random client ID
      clientId: Array(40).fill(0).map(() => Math.random().toString(36).charAt(2)).join(''),
      created: new Date().toLocaleString('en-GB'),
      lastUsed: new Date().toLocaleString('en-GB')
    };

    setProjects([...projects, newProject]);
    addSettingsLog({
      user: user?.name || 'Admin User',
      company: 'iomarket AG',
      category: 'Integration',
      action: 'Created',
      title: `API Project Created · ${newProject.name}`,
      details: `Created new API inbound project "${newProject.name}".`,
      status: 'success',
      targetPath: '/settings/inbound/api',
      notify: false,
    });
    setNewProjectName('');
    setView('LIST');
    success('New project created.');
  };

  const endpoints = [
    { id: 'token', method: 'POST', path: '/token', desc: 'Generate Access Token', color: 'bg-blue-600', borderColor: 'border-blue-600' },
    { id: 'validate', method: 'GET', path: '/validate', desc: 'Validate Token Validity', color: 'bg-green-600', borderColor: 'border-green-600' },
    { id: 'refresh', method: 'POST', path: '/refresh', desc: 'Refresh Expired Token', color: 'bg-orange-600', borderColor: 'border-orange-600' }
  ];

  const renderList = () => (
    <div className="space-y-12 animate-in fade-in duration-500">
      
      {/* Projects Section */}
      <section>
        <div className="flex items-end justify-between mb-6">
           <div>
              <h2 className="text-sm font-black text-[#161616] dark:text-white">Projects</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{"Manage Api Projects"}</p>
           </div>
           <Button onClick={() => setView('FORM')} className="flex items-center gap-2 bg-[#474D22] text-white px-4 h-9 text-[10px] font-bold shadow-lg hover:bg-[#3a3f1c]">
                <Plus size={14} strokeWidth={4} /> New Project
           </Button>
        </div>

        {projects.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {projects.map(project => (
                <Card key={project.id} className="p-6 border border-gray-200 dark:border-[#333] bg-white dark:bg-[#111111]">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded border border-gray-200 dark:border-[#333] flex items-center justify-center text-gray-400">
                            <Server size={16} />
                        </div>
                        <h4 className="text-lg font-bold text-[#161616] dark:text-white">{project.name}</h4>
                        <div className="ml-auto flex items-center gap-2">
                            <button onClick={() => setProjectToDelete(project.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>

                    <div className="space-y-2 mb-8">
                        <label className="text-[10px] font-bold text-gray-500 flex items-center">API client ID <InfoTooltip text={t('info_api_client_id')} /></label>
                        <div className="relative group">
                            <div className="w-full bg-gray-50 dark:bg-[#0A0A0A] border border-gray-200 dark:border-[#333] rounded-[4px] h-10 flex items-center px-3 text-xs font-mono text-gray-600 dark:text-gray-300 overflow-hidden text-ellipsis whitespace-nowrap pr-10">
                                {project.clientId}
                            </div>
                            <button 
                                onClick={() => handleCopy(project.id, project.clientId)}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-white transition-colors"
                                title="Copy Client ID"
                            >
                                {copiedId === project.id ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-gray-500 dark:text-gray-500 font-medium pt-4 border-t border-gray-100 dark:border-[#222]">
                        <span>{t('created')}: {project.created}</span>
                        <span>{t('last_used')}: {project.lastUsed}</span>
                    </div>
                </Card>
            ))}
            </div>
        ) : (
            <Card className="p-12 flex flex-col items-center justify-center text-center border-dashed border-2 bg-gray-50/50 dark:bg-[#111111]">
                <div className="w-16 h-16 bg-gray-100 dark:bg-[#1A1A1A] rounded-full flex items-center justify-center mb-4 text-gray-400">
                    <Terminal size={32} />
                </div>
                <h3 className="text-lg font-bold text-[#161616] dark:text-white mb-2">No Projects Found</h3>
                <p className="text-sm text-gray-500 mb-6 max-w-sm">Create your first project to get started.</p>
                <Button onClick={() => setView('FORM')}>Create First Project</Button>
            </Card>
        )}
      </section>

      {/* API Reference Section */}
      <section>
        <div className="flex items-end justify-between mb-6">
           <div>
              <h2 className="text-sm font-black text-[#161616] dark:text-white">{"Api Reference"}</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{t('tech_docs')}</p>
           </div>
           <Button variant="outline" className="flex items-center gap-2 h-9 text-[10px] font-bold border-gray-300 dark:border-gray-600 text-gray-600 dark:text-white hover:bg-gray-50 dark:hover:bg-[#222]">
                <ExternalLink size={14} /> {t('documentation')}
           </Button>
        </div>

        <Card className="p-8 border border-gray-200 dark:border-[#333] bg-white dark:bg-[#111111] mb-8">
            <div className="flex flex-col gap-6">
                <div className="flex items-start gap-6">
                    <div className="w-16 h-16 rounded-[12px] bg-[#474D22]/10 border border-[#474D22]/30 flex items-center justify-center shrink-0">
                        <Lock size={32} className="text-[#474D22] dark:text-[#a3b04c]" />
                    </div>
                    <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-3">
                            <h3 className="text-2xl font-bold text-[#161616] dark:text-white">{"Authentication"}</h3>
                            <span className="bg-gray-100 dark:bg-[#222] text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded text-[10px] font-bold border border-gray-200 dark:border-[#444]">v1.0.0</span>
                            <span className="bg-[#85EA2D] text-[#1a3a00] px-2 py-0.5 rounded text-[10px] font-bold border border-[#72cf26]">OAS 3.0</span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-3xl">
                            {"Auth Desc"}
                        </p>
                    </div>
                </div>

                <div className="bg-[#f9fafb] dark:bg-[#0A0A0A] p-4 rounded-[6px] border border-gray-200 dark:border-[#222]">
                    <label className="text-[10px] font-bold text-gray-500 mb-2 block flex items-center">Env servers <InfoTooltip text={t('info_env_servers')} /></label>
                    <div className="relative">
                        <select className="w-full bg-white dark:bg-[#161616] border border-gray-300 dark:border-[#333] rounded-[4px] h-10 pl-4 pr-10 text-sm font-mono text-[#161616] dark:text-white appearance-none focus:border-brand-medium focus:outline-none transition-colors cursor-pointer">
                            <option>https://auth.io-market.net/oauth2 - Production Server</option>
                            <option>https://auth-test.io-market.net/oauth2 - Test Server</option>
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                    </div>
                </div>
            </div>
        </Card>

        {/* Endpoints List */}
        <div>
            <div className="flex items-center gap-2 mb-4 text-gray-500">
                <Globe size={16} />
                <h4 className="text-[10px] font-bold">{"Available Endpoints"}</h4>
            </div>
            
            <div className="border border-gray-200 dark:border-[#333] rounded-[6px] overflow-hidden bg-white dark:bg-[#111111] divide-y divide-gray-200 dark:divide-[#222]">
                {endpoints.map(ep => (
                    <div key={ep.id} className="group">
                        <button 
                            onClick={() => setExpandedEndpoint(expandedEndpoint === ep.id ? null : ep.id)}
                            className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-[#1A1A1A] transition-colors text-left"
                        >
                            <div className="flex items-center gap-4">
                                <span className={`px-3 py-1 text-white text-[10px] font-bold rounded w-16 text-center ${ep.color}`}>
                                    {ep.method}
                                </span>
                                <span className="font-mono text-sm font-bold text-[#161616] dark:text-white">{ep.path}</span>
                                <span className="text-xs text-gray-500 dark:text-gray-400">- {ep.desc}</span>
                            </div>
                            <ChevronDown size={16} className={`text-gray-400 transition-transform ${expandedEndpoint === ep.id ? 'rotate-180' : ''}`} />
                        </button>
                        
                        {expandedEndpoint === ep.id && (
                            <div className="p-6 border-t border-gray-200 dark:border-[#222] bg-[#f9fafb] dark:bg-[#0A0A0A]">
                                <p className="text-xs text-gray-500 mb-4">Endpoint documentation details would appear here.</p>
                                <div className="text-xs font-mono bg-white dark:bg-[#161616] p-4 border border-gray-200 dark:border-[#333] rounded text-gray-400">
                                    // Example Request<br/>
                                    curl -X {ep.method} "https://auth.io-market.net/oauth2{ep.path}"
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
      </section>
    </div>
  );

  const renderForm = () => (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300 pt-8">
      <PageHeader 
        title="New Project"
        breadcrumbs={[{ label: t('settings') }, { label: t('inbound_channels') }, { label: 'API' }, { label: 'New' }]}
        onBack={() => setView('LIST')}
      />

      <Card className="max-w-2xl mx-auto p-10 mt-8 bg-white dark:bg-[#161616] border-t-4 border-t-brand-medium">
         <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100 dark:border-[#333]">
            <div className="w-12 h-12 bg-brand-light dark:bg-[#262626] rounded-full flex items-center justify-center text-brand-dark dark:text-white">
               <Server size={24} />
            </div>
            <div>
               <h3 className="text-lg font-bold text-[#161616] dark:text-white">Create Project</h3>
               <p className="text-xs text-gray-500 mt-1">Create your first project to get started.</p>
            </div>
         </div>

         <div className="space-y-6">
            <div className="space-y-2">
               <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 flex items-center">Project name * <InfoTooltip text={t('info_project_name')} /></label>
               <Input 
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="e.g. ERP Integration Prod"
                  autoFocus
               />
               <p className="text-[10px] text-gray-400">This name will be used to identify your project in the dashboard.</p>
            </div>

            <div className="bg-gray-50 dark:bg-[#1A1A1A] p-4 rounded-[4px] border border-gray-200 dark:border-[#333] flex gap-3">
               <Terminal size={16} className="text-brand-medium shrink-0 mt-0.5" />
               <div className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                  <p className="font-bold mb-1">{t('what_happens_next')}</p>
                  <p>{"Api Next Step"}</p>
               </div>
            </div>
         </div>

         <div className="flex justify-end gap-4 mt-10 pt-6 border-t border-gray-100 dark:border-[#333]">
            <Button variant="ghost" onClick={() => setView('LIST')}>{t('cancel')}</Button>
            <Button onClick={handleCreate} disabled={!newProjectName.trim()} className="px-8 shadow-lg">Create Project</Button>
         </div>
      </Card>
    </div>
  );

  return (
    <div className="p-6 max-w-5xl mx-auto min-h-screen">
       {view === 'LIST' ? renderList() : renderForm()}
       
       <ConfirmModal
         isOpen={projectToDelete !== null}
         onClose={() => setProjectToDelete(null)}
         onConfirm={confirmDeleteProject}
         title="Delete Project"
         message="Are you sure you want to delete this project? This will render all currently active API integrations for this project unusable."
       />
    </div>
  );
};

export default ApiInboundConfiguration;
