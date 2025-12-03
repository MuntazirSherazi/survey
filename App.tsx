
import React, { useState, useEffect } from 'react';
import { Survey, SurveyResponse, ViewMode, QuestionType } from './types';
import { StorageService, supabase } from './services/storageService';
import { Builder } from './components/Builder';
import { Renderer } from './components/Renderer';
import { Analytics } from './components/Analytics';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { Button, Icons, Card, Modal, SidebarItem, Input } from './components/UI';

// --- Templates Data ---
const TEMPLATES: Partial<Survey>[] = [
    {
        title: "Product Feedback",
        description: "Collect valuable insights about your product from your users.",
        questions: [
            { id: '1', type: QuestionType.RATING, title: "How would you rate your overall experience?", required: true, options: [] },
            { id: '2', type: QuestionType.MULTIPLE_CHOICE, title: "Which feature do you use the most?", required: true, options: [
                { id: 'opt1', label: 'Analytics' }, { id: 'opt2', label: 'Reports' }, { id: 'opt3', label: 'Dashboard' }
            ]},
            { id: '3', type: QuestionType.LONG_TEXT, title: "What can we improve?", required: false, options: [] }
        ]
    },
    {
        title: "Event Registration",
        description: "Simple form for attendees to sign up for your next event.",
        questions: [
            { id: '1', type: QuestionType.SHORT_TEXT, title: "Full Name", required: true, options: [] },
            { id: '2', type: QuestionType.SHORT_TEXT, title: "Email Address", required: true, options: [] },
            { id: '3', type: QuestionType.DROPDOWN, title: "Dietary Restrictions", required: false, options: [
                { id: 'd1', label: 'None' }, { id: 'd2', label: 'Vegetarian' }, { id: 'd3', label: 'Vegan' }, { id: 'd4', label: 'Gluten Free' }
            ]}
        ]
    },
    {
        title: "Employee Satisfaction",
        description: "Gauge employee morale and workplace satisfaction anonymously.",
        questions: [
            { id: '1', type: QuestionType.RATING, title: "How satisfied are you with your current role?", required: true, options: [] },
            { id: '2', type: QuestionType.RATING, title: "How would you rate your work-life balance?", required: true, options: [] },
            { id: '3', type: QuestionType.LONG_TEXT, title: "Any suggestions for management?", required: false, options: [] }
        ]
    }
];

const App: React.FC = () => {
  const [view, setView] = useState<ViewMode | 'landing'>('landing');
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [activeSurvey, setActiveSurvey] = useState<Survey | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  
  // Dashboard State
  const [dashboardTab, setDashboardTab] = useState<'overview' | 'projects' | 'templates'>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Share Modal State
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  // Auth Modal State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authView, setAuthView] = useState<'login' | 'register'>('login');

  useEffect(() => {
    // 1. Check Session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      
      const params = new URLSearchParams(window.location.search);
      const sharedSurveyId = params.get('s');

      if (sharedSurveyId) {
          loadPublicSurvey(sharedSurveyId);
      } else if (session?.user) {
          setView('dashboard');
          loadSurveys();
      }
    });

    // 2. Listen for Auth Changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
         setView('dashboard');
         loadSurveys();
      } else {
         const params = new URLSearchParams(window.location.search);
         if (!params.get('s')) {
             setView('landing');
         }
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadSurveys = async () => {
    setIsLoading(true);
    try {
        const loadedSurveys = await StorageService.getSurveys();
        setSurveys(loadedSurveys);
    } catch (e) {
        console.error("Failed to load surveys", e);
    } finally {
        setIsLoading(false);
    }
  };

  const loadPublicSurvey = async (id: string) => {
      setIsLoading(true);
      try {
          const survey = await StorageService.getPublicSurvey(id);
          if (survey) {
              setActiveSurvey(survey);
              setView('preview');
          } else {
              alert("Survey not found or is private.");
              window.history.replaceState({}, '', window.location.pathname);
              setView('landing');
          }
      } catch(e) {
          console.error(e);
      } finally {
          setIsLoading(false);
      }
  }

  const handleLogout = async () => {
      await supabase.auth.signOut();
      setView('landing');
      setSurveys([]);
  };

  const createSurvey = async (template?: Partial<Survey>) => {
    const newSurvey: Survey = {
      id: crypto.randomUUID(),
      title: template?.title || 'Untitled Survey',
      description: template?.description || '',
      questions: template?.questions?.map(q => ({
          ...q, 
          id: crypto.randomUUID(),
          options: q.options?.map(o => ({...o, id: crypto.randomUUID()}))
      })) || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'draft',
      responsesCount: 0,
      settings: { isAnonymous: false, allowMultipleResponses: false }
    };
    
    // Optimistic update
    setSurveys([newSurvey, ...surveys]);
    setActiveSurvey(newSurvey);
    setView('builder');
    
    await StorageService.saveSurvey(newSurvey);
  };

  const editSurvey = (survey: Survey) => {
    setActiveSurvey(survey);
    setView('builder');
  };

  const viewAnalytics = (survey: Survey) => {
    setActiveSurvey(survey);
    setView('analytics');
  };
  
  const handleUpdateSurvey = async (updated: Survey) => {
    setActiveSurvey(updated);
    setSurveys(prev => prev.map(s => s.id === updated.id ? updated : s));
    await StorageService.saveSurvey(updated);
  };

  const handleDeleteSurvey = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if(confirm('Are you sure you want to delete this survey? This action cannot be undone.')) {
        // Optimistic delete from UI
        setSurveys(prev => prev.filter(s => s.id !== id));
        // Server delete
        await StorageService.deleteSurvey(id);
    }
  };
  
  const openShareModal = async (survey: Survey) => {
      if (survey.status === 'draft') {
          const updated = { ...survey, status: 'published' as const };
          await handleUpdateSurvey(updated);
      }

      const url = `${window.location.origin}${window.location.pathname}?s=${survey.id}`;
      setShareUrl(url);
      setIsShareModalOpen(true);
  };

  // --- View Rendering ---

  if (view === 'landing') {
      return (
          <>
            <LandingPage 
                onGetStarted={() => { setAuthView('register'); setIsAuthOpen(true); }} 
                onLogin={() => { setAuthView('login'); setIsAuthOpen(true); }} 
            />
            <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} defaultView={authView} />
          </>
      );
  }

  if (view === 'builder' && activeSurvey) {
    return (
        <>
            <Builder 
                survey={activeSurvey} 
                onUpdate={handleUpdateSurvey} 
                onBack={() => setView('dashboard')}
                onPreview={() => setView('preview')}
                onShare={() => openShareModal(activeSurvey)}
            />
            <Modal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} title={activeSurvey.status === 'published' ? "Survey is Live" : "Share Survey"}>
                <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="bg-green-100 text-green-700 p-1 rounded-full">
                            <Icons.Check className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-bold text-green-700">Published successfully</span>
                    </div>
                    <p className="text-sm text-slate-500">Share this link with your audience to start collecting responses.</p>
                    <div className="flex gap-2">
                        <input 
                            readOnly 
                            value={shareUrl} 
                            className="flex-1 bg-slate-50 border border-slate-200 rounded px-3 py-2 text-sm text-slate-600 select-all focus:outline-none focus:ring-2 focus:ring-brand-500/20" 
                        />
                        <Button onClick={() => { navigator.clipboard.writeText(shareUrl); alert('Copied to clipboard!'); }}>
                            Copy
                        </Button>
                    </div>
                </div>
            </Modal>
        </>
    );
  }

  if (view === 'preview' && activeSurvey) {
    return (
      <Renderer 
        survey={activeSurvey} 
        isPreview={!!user && user.id === activeSurvey.id}
        onSubmit={async (response) => {
          await StorageService.saveResponse(response);
          if(user) loadSurveys();
          alert("Thank you! Your response has been recorded.");
          window.location.href = window.location.pathname; 
        }}
        onClose={() => {
            const params = new URLSearchParams(window.location.search);
            if (params.get('s')) {
                window.history.replaceState({}, '', window.location.pathname);
                setView('landing');
            } else {
                setView('dashboard');
            }
        }}
      />
    );
  }

  if (view === 'analytics' && activeSurvey) {
    return (
      <Analytics survey={activeSurvey} onBack={() => setView('dashboard')} />
    );
  }

  // --- DASHBOARD VIEW ---
  const filteredSurveys = surveys.filter(s => 
      s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const totalResponses = surveys.reduce((acc, curr) => acc + (curr.responsesCount || 0), 0);
  const activeCount = surveys.filter(s => s.status === 'published').length;

  return (
    <div className="min-h-screen bg-surface-50 font-sans flex text-slate-900">
        
        {/* LEFT SIDEBAR */}
        <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col fixed inset-y-0 z-20">
            {/* Logo */}
            <div className="h-16 flex items-center px-6 border-b border-slate-100">
                <div className="flex items-center gap-2 text-brand-700">
                    <Icons.Chart className="w-6 h-6"/>
                    <span className="font-display font-bold text-lg tracking-tight">Survey Moodle</span>
                </div>
            </div>

            {/* Navigation */}
            <div className="flex-1 p-4 space-y-1">
                <SidebarItem 
                    label="Overview" 
                    icon={Icons.Home} 
                    active={dashboardTab === 'overview'} 
                    onClick={() => setDashboardTab('overview')} 
                />
                <SidebarItem 
                    label="My Projects" 
                    icon={Icons.Folder} 
                    active={dashboardTab === 'projects'} 
                    onClick={() => setDashboardTab('projects')} 
                    badge={surveys.length}
                />
                <SidebarItem 
                    label="Templates" 
                    icon={Icons.Template} 
                    active={dashboardTab === 'templates'} 
                    onClick={() => setDashboardTab('templates')} 
                />
            </div>

            {/* User Profile */}
            <div className="p-4 border-t border-slate-100">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold text-xs uppercase">
                        {user?.email?.substring(0,2) || 'JD'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-slate-800 truncate">{user?.email?.split('@')[0]}</div>
                        <div className="text-xs text-slate-400 truncate">Free Plan</div>
                    </div>
                </div>
                <Button variant="secondary" className="w-full text-xs h-8" onClick={handleLogout}>Log Out</Button>
            </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 md:ml-64 p-8">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 animate-fade-in-up">
                <div>
                    <h1 className="text-2xl font-display font-bold text-slate-900">
                        {dashboardTab === 'overview' && 'Dashboard Overview'}
                        {dashboardTab === 'projects' && 'Your Projects'}
                        {dashboardTab === 'templates' && 'Template Library'}
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">Manage your surveys and analyze results.</p>
                </div>
                <Button onClick={() => createSurvey()} className="shadow-brand-500/20">
                    <Icons.Plus className="w-4 h-4"/> New Survey
                </Button>
            </header>

            {/* OVERVIEW TAB */}
            {dashboardTab === 'overview' && (
                <div className="space-y-8 animate-fade-in">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <div className="text-slate-500 text-xs font-bold uppercase mb-2">Total Responses</div>
                            <div className="text-3xl font-display font-bold text-slate-900">{totalResponses}</div>
                            <div className="mt-4 h-1 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-brand-500 w-3/4 rounded-full"></div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <div className="text-slate-500 text-xs font-bold uppercase mb-2">Active Surveys</div>
                            <div className="text-3xl font-display font-bold text-slate-900">{activeCount}</div>
                            <div className="mt-4 text-xs text-green-600 font-medium">Collecting data</div>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <div className="text-slate-500 text-xs font-bold uppercase mb-2">Completion Rate</div>
                            <div className="text-3xl font-display font-bold text-slate-900">84%</div>
                            <div className="mt-4 text-xs text-slate-400">Average across all surveys</div>
                        </div>
                    </div>

                    {/* Recent Activity / Projects Preview */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-slate-800">Recent Projects</h2>
                            <button onClick={() => setDashboardTab('projects')} className="text-sm text-brand-600 hover:text-brand-700 font-medium">View All</button>
                        </div>
                        {surveys.length > 0 ? (
                             <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                            <th className="px-6 py-4">Name</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4">Responses</th>
                                            <th className="px-6 py-4">Updated</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {surveys.slice(0, 5).map(s => (
                                            <tr key={s.id} onClick={() => editSurvey(s)} className="hover:bg-slate-50/80 transition-colors cursor-pointer group">
                                                <td className="px-6 py-4 font-medium text-slate-900">{s.title}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                                                        s.status === 'published' 
                                                        ? 'bg-green-50 text-green-700 border-green-200' 
                                                        : 'bg-slate-100 text-slate-500 border-slate-200'
                                                    }`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${s.status === 'published' ? 'bg-green-500' : 'bg-slate-400'}`}></span>
                                                        {s.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-slate-600">{s.responsesCount || 0}</td>
                                                <td className="px-6 py-4 text-slate-500 text-sm">{new Date(s.updatedAt).toLocaleDateString()}</td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); viewAnalytics(s); }} 
                                                            className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded" 
                                                            title="Analytics"
                                                        >
                                                            <Icons.Chart className="w-4 h-4"/>
                                                        </button>
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); openShareModal(s); }} 
                                                            className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded"
                                                            title="Share"
                                                        >
                                                            <Icons.Share className="w-4 h-4"/>
                                                        </button>
                                                        <button 
                                                            onClick={(e) => handleDeleteSurvey(s.id, e)} 
                                                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                                                            title="Delete"
                                                        >
                                                            <Icons.Trash className="w-4 h-4"/>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="bg-slate-50 rounded-xl p-10 text-center border border-dashed border-slate-300">
                                <p className="text-slate-500 mb-4">You haven't created any surveys yet.</p>
                                <Button onClick={() => createSurvey()} variant="outline">Create First Survey</Button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* PROJECTS TAB */}
            {dashboardTab === 'projects' && (
                <div className="animate-fade-in space-y-6">
                    <div className="flex items-center gap-4 bg-white p-2 rounded-xl border border-slate-200 shadow-sm max-w-md">
                        <Icons.Search className="w-5 h-5 text-slate-400 ml-2" />
                        <input 
                            className="flex-1 bg-transparent border-none focus:ring-0 text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
                            placeholder="Filter projects..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                         <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                    <th className="px-6 py-4 w-1/3">Project Name</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Responses</th>
                                    <th className="px-6 py-4">Created At</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredSurveys.map(s => (
                                    <tr key={s.id} onClick={() => editSurvey(s)} className="hover:bg-slate-50/80 transition-colors cursor-pointer group">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-slate-900">{s.title}</div>
                                            <div className="text-xs text-slate-400 mt-0.5 line-clamp-1">{s.description || 'No description'}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                                                s.status === 'published' 
                                                ? 'bg-green-50 text-green-700 border-green-200' 
                                                : 'bg-slate-100 text-slate-500 border-slate-200'
                                            }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${s.status === 'published' ? 'bg-green-500' : 'bg-slate-400'}`}></span>
                                                {s.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-block bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold">
                                                {s.responsesCount || 0}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 text-sm">{new Date(s.createdAt).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); viewAnalytics(s); }} 
                                                    className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors" 
                                                    title="View Analytics"
                                                >
                                                    <Icons.Chart className="w-4 h-4"/>
                                                </button>
                                                <button 
                                                    onClick={(e) => handleDeleteSurvey(s.id, e)} 
                                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Delete Survey"
                                                >
                                                    <Icons.Trash className="w-4 h-4"/>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredSurveys.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="py-12 text-center text-slate-500">
                                            No projects found matching "{searchQuery}"
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* TEMPLATES TAB */}
            {dashboardTab === 'templates' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                    {TEMPLATES.map((t, i) => (
                         <div 
                            key={i}
                            className="bg-white border border-slate-200 rounded-xl p-6 hover:border-brand-300 hover:shadow-md transition-all group cursor-pointer flex flex-col justify-between h-48"
                            onClick={() => createSurvey(t)}
                        >
                            <div>
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${
                                    i === 0 ? 'bg-blue-50 text-blue-600' : 
                                    i === 1 ? 'bg-purple-50 text-purple-600' : 'bg-green-50 text-green-600'
                                }`}>
                                    <Icons.Template className="w-5 h-5"/>
                                </div>
                                <h3 className="font-bold text-slate-900 mb-2">{t.title}</h3>
                                <p className="text-sm text-slate-500 line-clamp-2">{t.description}</p>
                            </div>
                            <div className="text-brand-600 text-sm font-bold flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0 duration-300">
                                Use Template <Icons.ArrowRight className="w-4 h-4"/>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </main>

        {/* Share Modal */}
      <Modal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} title="Share Survey">
          <div className="space-y-5">
              <p className="text-sm text-slate-500 leading-relaxed">Share this link with your audience to start collecting responses immediately. Real-time results will appear in your dashboard.</p>
              <div className="flex gap-2">
                  <input 
                      readOnly 
                      value={shareUrl} 
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-600 select-all focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-mono" 
                  />
                  <Button onClick={() => { navigator.clipboard.writeText(shareUrl); alert('Copied to clipboard!'); }} variant="primary" className="px-6">
                      Copy
                  </Button>
              </div>
          </div>
      </Modal>
    </div>
  );
};

export default App;
