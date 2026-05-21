import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  FileText, 
  MessageSquare, 
  Bookmark, 
  Sparkles, 
  Filter, 
  TrendingUp, 
  User, 
  LogOut, 
  AlertCircle, 
  CheckCircle, 
  Search, 
  Share2, 
  Moon, 
  Sun, 
  ChevronDown, 
  ChevronUp, 
  Loader, 
  Briefcase, 
  GraduationCap, 
  LineChart,
  DollarSign,
  Lock,
  Globe,
  Info,
  Layers,
  ChevronRight,
  Plus
} from 'lucide-react';

// Client Interfaces
interface Clause {
  id: string;
  number: string;
  title: string;
  simplifiedText: string;
  realWorldImpact: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  category: "Taxation" | "Fuel & Energy" | "Housing" | "Employment" | "Business & SME" | "Agriculture" | "Digital Services" | "Imports" | "Public Services";
  affectedGroups: string[];
}

interface Bill {
  id: string;
  title: string;
  year: number;
  summary: string;
  status: "Draft Proposed" | "Signed into Law" | "Rejected by Public" | "Active";
  clauses: Clause[];
  uploadedBy?: string;
  createdAt: string;
}

interface BookmarkItem {
  userId: string;
  billId: string;
  clauseId: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export default function App() {
  // Navigation & Core UI state
  const [activeTab, setActiveTab] = useState<'landing' | 'overview' | 'explorer' | 'chat' | 'bookmarks'>('landing');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [selectedPersona, setSelectedPersona] = useState<string>('employee');
  const [isDemoActive, setIsDemoActive] = useState<boolean>(false);

  // User State - Always persistent Guest User for a free, public application
  const [user, setUser] = useState<{ id: string; email: string; name: string } | null>({
    id: "guest_raia",
    email: "wanjiku@raia.ke",
    name: "Mzalendo (Citizen Guest)"
  });

  // Business States (fetched from server)
  const [bills, setBills] = useState<Bill[]>([]);
  const [selectedBillId, setSelectedBillId] = useState<string>('');
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);



  // Filtering Section States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');

  // Interactive UI helpers
  const [expandedClauses, setExpandedClauses] = useState<Record<string, boolean>>({});
  const [copiedClauseId, setCopiedClauseId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Persona Dictionary Mapping
  const personas = {
    employee: {
      title: "Mwajiriwa (Formal Employee)",
      icon: Briefcase,
      desc: "Salaried corporate & civil workers looking to understand PAYE deductions, housing levies, and net-salary impacts.",
      greeting: "Habari Mfanyakazi! Learn how income acts and health premium reviews shape your direct payslip deductions."
    },
    farmer: {
      title: "Mkulima (Smallholder Farmer)",
      icon: TrendingUp,
      desc: "Agricultural suppliers trading in tea, milk, coffee, potato, or maize crops through cooperatives.",
      greeting: "Karibu Mkulima! Discover how agribusiness withholding taxes and zero-rated fertilizer duty impact your margins."
    },
    freelancer: {
      title: "Mwanateknolojia (Freelancer & Creator)",
      icon: Globe,
      desc: "Tech developers, remote designers, influencers, and digital workspace nomads working online.",
      greeting: "Hello Tech Nomad! Analyze remote nomad flat-rates, withholding on content creation, and software import tariffs."
    },
    business: {
      title: "Mfanyabiashara (SME & Mama Mboga)",
      icon: Layers,
      desc: "Small and medium retailers, kiosk operators, grocery suppliers, and trading startups.",
      greeting: "Wafanyabiashara oyee! Review turnover invoicing mandates (eTIMS) and local corporate baseline thresholds."
    },
    driver: {
      title: "Mwendeshaji (Driver & Rider)",
      icon: TrendingUp,
      desc: "Boda boda motorcycle riders, commuter bus operators, and gig economy taxi drivers.",
      greeting: "Heshima ya Boda Boda! Read about vehicle registration annual levies and fossil fuel VAT adjustments."
    },
    student: {
      title: "Mwanafunzi (Student & Graduate)",
      icon: GraduationCap,
      desc: "University youth preparing to navigate school levies, digital gadgets taxation, and side-hustle policies.",
      greeting: "Ni vipi Mwanafunzi! Understand gadget eco levies, network data fees, and startup registration relief programs."
    }
  };

  const categories = [
    { value: 'all', label: 'All Policy Sectors' },
    { value: 'Taxation', label: 'Taxation & Duties' },
    { value: 'Fuel & Energy', label: 'Fuel, Logistics & Energy' },
    { value: 'Housing', label: 'Housing & Land Levy' },
    { value: 'Employment', label: 'Employment & PAYE' },
    { value: 'Business & SME', label: 'SME & Corporate Invoicing' },
    { value: 'Agriculture', label: 'Agriculture & Food Produce' },
    { value: 'Digital Services', label: 'Digital Markets & Creative Industry' },
    { value: 'Imports', label: 'Imports & Customs Duty' },
    { value: 'Public Services', label: 'Public Services & Eco Levies' }
  ];

  // Load state on mount
  useEffect(() => {
    // Load available bills
    fetchBills();
    // Load Bookmarks
    fetchBookmarks();
  }, []);

  // Sync selected bill default when bills loaded
  useEffect(() => {
    if (bills.length > 0 && !selectedBillId) {
      setSelectedBillId(bills[0].id);
    }
  }, [bills, selectedBillId]);

  // Adjust scroll in chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  // Helper APIs
  const fetchBills = async () => {
    try {
      const response = await fetch('/api/bills');
      const data = await response.json();
      if (data.bills) {
        setBills(data.bills);
      }
    } catch (err) {
      console.error("Failed fetching bills", err);
    }
  };

  const fetchBookmarks = async () => {
    try {
      const response = await fetch('/api/bookmarks');
      const data = await response.json();
      if (data.bookmarks) {
        setBookmarks(data.bookmarks);
      }
    } catch (err) {
      console.error("Failed fetching bookmarks", err);
    }
  };

  // Auth Operations - Simplified for completely public, free access
  const handleLogout = () => {
    // Session is free and public; logout simply resets state and returns to landing
    setChatMessages([]);
    setActiveTab('landing');
  };

  const handleDemoLogin = () => {
    setIsDemoActive(true);
    setActiveTab('overview');
  };

  // Bookmark Toggle API
  const toggleBookmark = async (billId: string, clauseId: string) => {
    if (!user) {
      return;
    }
    try {
      const response = await fetch('/api/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, billId, clauseId })
      });
      const data = await response.json();
      if (data.success) {
        setBookmarks(data.bookmarks);
      }
    } catch (err) {
      console.error("Could not toggle bookmark", err);
    }
  };

  // Get active bill object
  const activeBill = bills.find(b => b.id === selectedBillId) || bills[0];

  // Chat message sending
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeBill) return;

    const userMsg: ChatMessage = {
      id: "local_msg_" + Date.now(),
      sender: 'user',
      text: chatInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg.text,
          billId: activeBill.id,
          userId: user.id,
          chatHistory: chatMessages.concat(userMsg).map(m => ({
            id: m.id,
            sender: m.sender,
            text: m.text,
            timestamp: new Date().toISOString()
          }))
        })
      });
      const data = await response.json();
      if (data.success) {
        const aiMsg: ChatMessage = {
          id: data.messages[1].id,
          sender: 'assistant',
          text: data.response,
          timestamp: new Date(data.messages[1].timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setChatMessages(prev => [...prev, aiMsg]);
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: "error_msg_" + Date.now(),
        sender: 'assistant',
        text: "Please accept my apology. I encountered water currents while processing that context on the server. If this is a self-hosted sandbox, please check your network credentials in Secrets panel.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setChatLoading(false);
    }
  };

  // Sharing Helper
  const shareClause = (clause: Clause) => {
    const text = `Check out this clause simplified on Elewa Bill Yako KE! \n\nClause ${clause.number}: ${clause.title}\nSimply stated: ${clause.simplifiedText}\nReal-world impact: ${clause.realWorldImpact}\n\nUnderstand your governance! #ElewaBillYakoKE`;
    navigator.clipboard.writeText(text);
    setCopiedClauseId(clause.id);
    setTimeout(() => setCopiedClauseId(null), 2500);
  };

  // Filtered Clause List compilation
  const filteredClauses = activeBill?.clauses?.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.simplifiedText.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.realWorldImpact.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || c.category === selectedCategory;
    const matchesSeverity = selectedSeverity === 'all' || c.severity === selectedSeverity;

    return matchesSearch && matchesCategory && matchesSeverity;
  }) || [];

  // Statistics calculation for active bill (to draw custom vectors)
  const severityBreakdown = activeBill?.clauses?.reduce((acc, c) => {
    acc[c.severity] = (acc[c.severity] || 0) + 1;
    return acc;
  }, { HIGH: 0, MEDIUM: 0, LOW: 0 }) || { HIGH: 0, MEDIUM: 0, LOW: 0 };

  const categoryBreakdown = activeBill?.clauses?.reduce((acc, c) => {
    acc[c.category] = (acc[c.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  // Custom Quick Questions triggers for chat assistant
  const sampleQuestions = [
    { text: "Ka-Unga: How does this bill affect household food prices?" },
    { text: "Gari: Will fuel prices or public commuting cost more?" },
    { text: "Hustle: What turnover laws affect my small business?" }
  ];

  return (
    <div 
      id="elewa_app_view" 
      className={`min-h-screen font-sans transition-colors duration-300 ${theme === 'dark' ? 'bg-[#0b0d10] text-[#e2e8f0]' : 'bg-[#f8fafc] text-[#0f172a]'}`}
    >
      
      {/* GLOWING AMBIENT BACKGROUND ORBS */}
      {theme === 'dark' && (
        <div id="glow_effects" className="absolute top-0 left-0 w-full overflow-hidden pointer-events-none h-[800px] z-0">
          <div className="absolute top-[-20%] left-[25%] w-[45%] h-[45%] rounded-full bg-emerald-500/10 blur-[140px] animate-pulse"></div>
          <div className="absolute top-[30%] right-[10%] w-[35%] h-[35%] rounded-full bg-blue-500/5 blur-[120px]"></div>
        </div>
      )}

      {/* TOP HEADER NAVIGATION */}
      <header id="main_header" className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors ${theme === 'dark' ? 'bg-[#0f1217]/80 border-[#1e2530]' : 'bg-white/85 border-slate-200'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('landing')}>
            <div id="app_logo" className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-[2px] shadow-lg shadow-emerald-500/10 hover:scale-105 transition-transform">
              <div className="w-full h-full bg-[#0b0d10] rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-emerald-400 bg-clip-text text-transparent">
                Elewa Bill Yako
              </span>
              <span className="text-xs font-semibold ml-1.5 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                KE
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Nav tabs for active workspace mode */}
            {user && (
              <nav className="hidden md:flex space-x-1.5 mr-2">
                <button 
                  onClick={() => setActiveTab('overview')} 
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'overview' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'text-slate-400 hover:text-white'}`}>
                  Dashboard
                </button>
                <button 
                  onClick={() => setActiveTab('explorer')} 
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'explorer' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'text-slate-400 hover:text-white'}`}>
                  Bill Explorer
                </button>
                <button 
                  onClick={() => setActiveTab('chat')} 
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'chat' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'text-slate-400 hover:text-white'}`}>
                  AI Chat
                </button>
                <button 
                  onClick={() => setActiveTab('bookmarks')} 
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'bookmarks' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'text-slate-400 hover:text-white'}`}>
                  Bookmarks ({bookmarks.length})
                </button>
              </nav>
            )}

            {/* Dark & Light dynamic toggle */}
            <button 
              id="theme_switch"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`p-2 rounded-lg border transition-colors ${theme === 'dark' ? 'bg-[#141923] border-[#222a3a] text-slate-400 hover:text-white' : 'bg-slate-100 border-slate-300 text-slate-700 hover:text-slate-950'}`}
              title="Toggle application look"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Public Access Badge / User Circle */}
            <div id="user_profile_pill" className="flex items-center space-x-3 sm:space-x-3.5 pl-3.5 border-l border-slate-700/60">
              <div className="hidden sm:block text-right">
                <div className="text-[10px] text-emerald-400 font-mono tracking-wide font-extrabold uppercase">FREE PUBLIC ARCHIVE</div>
                <div className={`text-xs font-semibold ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>Guest Session</div>
              </div>
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center font-bold text-[#0b0d10] font-mono text-sm uppercase shadow shadow-emerald-400/20" title="Public Access">
                RA
              </div>
              {activeTab !== 'landing' && (
                <button 
                  onClick={handleLogout}
                  className="p-2 rounded-lg hover:bg-rose-500/10 hover:text-rose-400 text-slate-400 transition-colors cursor-pointer"
                  title="Return to Welcome Screen"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* LANDING PAGE ROUTE VIEW */}
      {activeTab === 'landing' && (
        <main id="landing_marketing_view" className="relative z-10 pt-16 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          {/* HERO BANNER */}
          <div className="text-center max-w-4xl mx-auto space-y-6 mt-6 md:mt-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium tracking-wide animate-pulse">
              <Sparkles className="w-3.5 h-3.5" /> Premium AI Civic Analytics for Kenya
            </div>
            
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.1] text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-emerald-400">
              Understand Kenya’s <br />Finance Bill Instantly
            </h1>
            
            <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
              No legal complexities. No heavy tax jargon. We convert complex Kenyan financial bills and legislative frameworks into clear, real-life impact analysis for citizens.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={handleDemoLogin}
                className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-bold bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-400 text-[#0b0d10] hover:scale-102 transition-transform shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Layers className="w-5 h-5" /> Explore Legislative Data
              </button>
            </div>
          </div>

          {/* APPLICATION DEMO VIEW / INTERACTIVE IFRAME PREVIEW */}
          <div className="mt-16 md:mt-24 relative max-w-5xl mx-auto">
            <div className={`absolute inset-0 bg-gradient-to-tr from-emerald-500/10 -to-emerald-400/5 rounded-3xl blur-2xl -z-10`}></div>
            <div className={`rounded-2xl border p-2 transition-all shadow-2xl ${theme === 'dark' ? 'bg-[#0f1217]/90 border-[#1e2530]' : 'bg-white border-slate-200'}`}>
              <div className="flex items-center space-x-2 px-3 py-2 border-b border-slate-700/50 mb-3">
                <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <div className="text-xs text-slate-400 ml-4 font-mono truncate max-w-[240px]">elewabill.raia.ke/dashboard/original_2024_revised</div>
              </div>

              {/* MOCK APPLICATION DEPLOY IN PREVIEW */}
              <div className="bg-[#12161f] rounded-xl p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold font-mono tracking-widest text-[#10b981]">EXPLORE REJECTED CLASSIFICATION</span>
                      <h3 className="text-xl font-bold font-sans text-white">Kenya Finance Act 2024 (ECO Levy Overview)</h3>
                    </div>
                    <span className="px-3 py-1 text-xs rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30">Rejected by Public</span>
                  </div>

                  {/* Dynamic Clause Showcase Card */}
                  <div className="p-5 rounded-xl bg-gradient-to-br from-[#181d29] to-[#121620] border border-slate-700/65 shadow space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded font-mono">CLAUSE 34</span>
                      <span className="px-2 py-0.5 text-xs text-white bg-rose-500 font-bold rounded">HIGH SEVERITY</span>
                    </div>
                    <h4 className="text-lg font-bold text-white leading-snug">Imposition of 16% VAT on Everyday Bread</h4>
                    <div className="space-y-2 text-sm text-slate-300">
                      <div className="bg-[#0b0c10]/70 p-3 rounded-lg border-l-4 border-[#10b981]">
                        <span className="text-xs text-[#10b981] font-bold block">SIMPLE CITIZEN EXPLANATION</span>
                        "This amends previous tax exemptions, making standard packaged bakeries subject to 16% VAT rate."
                      </div>
                      <div className="bg-[#0b0c10]/70 p-3 rounded-lg border-l-4 border-amber-500">
                        <span className="text-xs text-amber-400 font-bold block">REAL-WORLD FAMILY IMPACT</span>
                        "A family loaf costing 65 KES will immediately balloon to 75 KES. Direct monthly nutrition cost spike for workers."
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="px-2 py-0.5 rounded text-xs bg-slate-800 text-slate-300 border border-slate-700/50">Agriculture</span>
                      <span className="px-2 py-0.5 rounded text-xs bg-slate-800 text-slate-300 border border-slate-700/50">Parents</span>
                      <span className="px-2 py-0.5 rounded text-xs bg-slate-800 text-slate-300 border border-slate-700/50">Vulnerable Groups</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 bg-[#141b29] rounded-xl p-4 border border-slate-700/40 flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-white text-sm mb-1">Select Civic Persona to Compare</h4>
                    <p className="text-xs text-slate-400 mb-3">Compare impact on specific careers:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(personas).slice(0, 4).map(([key, value]) => {
                        const IconComponent = value.icon;
                        return (
                          <div 
                            key={key} 
                            onClick={handleDemoLogin}
                            className="bg-[#12151e] hover:bg-[#1a2133] cursor-pointer p-2 rounded-lg border border-slate-800 text-center space-y-1.5 hover:border-emerald-500/30 transition-all"
                          >
                            <div className="w-7 h-7 rounded bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto">
                              <IconComponent className="w-4 h-4" />
                            </div>
                            <span className="text-[10px] font-bold text-slate-200 block truncate">{value.title.split(' ')[0]}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-800 text-center">
                    <button 
                      onClick={handleDemoLogin}
                      className="w-full text-xs font-semibold px-3 py-2 rounded bg-emerald-500 text-[#0b0d10] font-mono hover:scale-102 transition-transform"
                    >
                      KICKSTART EXPLORER
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CITIZEN STATS & STATEMENTS */}
          <section id="metrics" className="pt-24 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className={`p-6 rounded-2xl border ${theme === 'dark' ? 'bg-[#0f1217]/50 border-[#1e2530]' : 'bg-white border-slate-200'}`}>
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4 border border-emerald-500/20">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-100 mb-2">No More Legalese</h3>
              <p className="text-sm text-slate-400">Our custom NLP ingestion reads tedious multi-page fiscal Acts, identifies taxation amendments, and defines them with zero legal jargon.</p>
            </div>

            <div className={`p-6 rounded-2xl border ${theme === 'dark' ? 'bg-[#0f1217]/50 border-[#1e2530]' : 'bg-white border-slate-200'}`}>
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center mb-4 border border-amber-500/20">
                <AlertCircle className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-100 mb-2">Real Severity Indexes</h3>
              <p className="text-sm text-slate-400">Every single tax rate alteration gets tagged and indexed with LOW, MEDIUM, or HIGH severity markers, sorting your direct budget priorities.</p>
            </div>

            <div className={`p-6 rounded-2xl border ${theme === 'dark' ? 'bg-[#0f1217]/50 border-[#1e2530]' : 'bg-white border-slate-200'}`}>
              <div className="w-10 h-10 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center mb-4 border border-teal-500/20">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-100 mb-2">Contextual AI Companion</h3>
              <p className="text-sm text-slate-400">Ask the contextual AI agent specific questions about real wage impact, localized electricity increases, or SME exemptions inside seconds.</p>
            </div>
          </section>

          {/* TESTIMONIAL PREVIEW */}
          <section id="how-it-works" className="pt-24 text-center max-w-4xl mx-auto space-y-6">
            <h2 className="text-3xl font-black tracking-tight text-[#e2e8f0]">How It Empowers You</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 text-left">
              {[
                { step: "01", title: "Select Year", desc: "Select from historical 2024/2025 releases or projected 2026 frames." },
                { step: "02", title: "Match Career", desc: "Toggle custom profiles to check your direct exposure index." },
                { step: "03", title: "Analyze Clauses", desc: "Search and filter through severe tax increases or zero-rated goods." },
                { step: "04", title: "Chat Deeply", desc: "Have actual conversational queries answered using verified document texts." }
              ].map((s, index) => (
                <div key={index} className={`p-5 rounded-xl border ${theme === 'dark' ? 'bg-[#0f1217]/30 border-[#1e2530]' : 'bg-slate-100 border-slate-200'}`}>
                  <span className="text-xs font-mono font-bold text-emerald-400 block mb-2">{s.step}</span>
                  <h4 className="font-bold text-white mb-1.5">{s.title}</h4>
                  <p className="text-xs text-slate-400 leading-normal">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* FOOTER */}
          <footer className="mt-32 pt-12 border-t border-slate-800 text-center text-xs text-slate-500">
            <p className="mb-2"><strong>Elewa Bill Yako KE</strong> - Empowering Kenyan Civic Knowledge via Safe Full-Stack AI Pipelines.</p>
            <p>Made with absolute care for Kenyan Citizens and Raia. Powered by Gemini Gemini-3.5-Flash.</p>
          </footer>
        </main>
      )}

      {/* DASHBOARD SYSTEM TAB VIEW CONTAINER */}
      {activeTab !== 'landing' && user && (
        <div id="dashboard_workspace" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
          
          {/* PERSISTENT SUBHEADER PANEL */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <nav className="flex items-center space-x-1 text-xs text-slate-400 mb-1 font-mono uppercase tracking-wider">
                <span>ELEWA PLATFORM</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                <span className="text-emerald-400">{activeTab}</span>
              </nav>
              <h2 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
                {activeTab === 'overview' && "Civic Insights Dashboard"}
                {activeTab === 'explorer' && "Detailed Clause Explorer"}
                {activeTab === 'chat' && "Deep Dialogue Chat Assistant"}
                {activeTab === 'bookmarks' && "My In-Memory Bookmarks"}
              </h2>
            </div>

            {/* Document Context Selection Strip */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs text-slate-400 font-mono">SELECTED FRAMEWORK:</span>
              <select
                id="bill_context_select"
                value={selectedBillId}
                onChange={(e) => {
                  setSelectedBillId(e.target.value);
                  // Clear past messaging context to let user refresh chat scope
                  setChatMessages([]);
                }}
                className={`py-1.5 px-3 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-400 ${theme === 'dark' ? 'bg-[#141923] border-[#222a3a] text-slate-200' : 'bg-white border-slate-300 text-slate-800 border'}`}
              >
                {bills.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.title} ({b.year})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* DYNAMIC PIPELINE UPLOADING MODAL HUD */}
          {isUploading && (
            <div className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-teal-950/30 to-[#0f1217] border border-emerald-500/35 relative overflow-hidden">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-400 shrink-0">
                  <Loader className="w-5 h-5 animate-spin" />
                </div>
                <div className="space-y-1.5 flex-1 w-full">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-white text-sm">Processing Legislative Document via Gemini AI</h4>
                    <span className="text-xs font-mono font-bold text-emerald-400">{uploadProgress}%</span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Ingesting file buffer, performing OCR text extraction, chunking legal sections, and structuring severity breakdowns...
                  </p>
                  <div className="w-full bg-[#1c2230] h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ERROR DISPLAY AREA */}
          {uploadError && (
            <div className="mb-6 p-4 rounded-xl bg-orange-500/10 border border-orange-500/25 flex items-center gap-3 text-orange-400 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          {/* SUCCESS DISPLAY AREA */}
          {uploadSuccess && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-3 text-emerald-400 text-sm">
              <CheckCircle className="w-5 h-5 shrink-0" />
              <span>{uploadSuccess}</span>
            </div>
          )}

          {/* TAB 1: EXECUTIVE ANALYTICAL INSIGHTS DASHBOARD */}
          {activeTab === 'overview' && activeBill && (
            <div id="overview_tab" className="space-y-8">
              
              {/* MULTI-YEAR LEGISLATIVE SELECTOR DECK */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2">
                  <div>
                    <h4 className="text-xs font-bold font-mono tracking-wider text-[#10b981] uppercase">
                      Kenya Finance Legislation Frameworks
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Explore 2024 (Historical/Protests), 2025 (Active law), or 2026 (Projections).
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 font-mono shrink-0">
                    Active View: <strong className="text-white bg-[#1a2030]/60 px-2 py-0.5 rounded border border-slate-700 shrink-0 select-none">{activeBill.title}</strong>
                  </span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {bills.map((b) => {
                    const isActive = b.id === selectedBillId;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setSelectedBillId(b.id);
                          setChatMessages([]);
                        }}
                        className={`p-5 rounded-2xl border text-left flex flex-col justify-between transition-all duration-300 relative group cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-br from-[#111827] via-[#0c101b] to-emerald-950/25 border-emerald-500/60 shadow-lg shadow-emerald-500/10 scale-102 ring-1 ring-emerald-500/20'
                            : b.status === "Rejected by Public"
                            ? 'bg-[#10141f]/40 border-slate-800/80 hover:border-slate-700 hover:bg-[#141a29]/50'
                            : 'bg-[#10141f]/40 border-slate-800/80 hover:border-slate-700 hover:bg-[#141a29]/50'
                        }`}
                      >
                        {isActive && (
                          <span className="absolute top-4 right-4 flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                          </span>
                        )}
                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 uppercase tracking-wide">
                              FY {b.year}
                            </span>
                            <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                              b.status === 'Signed into Law' 
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' 
                                : b.status === "Rejected by Public"
                                ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                                : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                            }`}>
                              {b.status}
                            </span>
                          </div>
                          <h5 className="text-sm font-semibold text-slate-100 group-hover:text-emerald-400 tracking-tight transition-colors line-clamp-1">
                            {b.title}
                          </h5>
                          <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-3">
                            {b.summary}
                          </p>
                        </div>
                        <div className="pt-3 flex items-center justify-between border-t border-slate-900 mt-4 text-[10px] font-mono text-slate-500 w-full">
                          <span>{b.clauses?.length || 0} Clauses Simplified</span>
                          <span className={`font-bold transition-all ${isActive ? 'text-emerald-400' : 'group-hover:text-slate-300'}`}>
                            {isActive ? 'Reviewing' : 'Activate' }
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* PRIMARY HIGH-CONTRAST HEADER BANNER & STATS HERO */}
              <div className={`p-6 sm:p-8 rounded-3xl border text-left overflow-hidden relative ${theme === 'dark' ? 'bg-[#0f1217]/50 border-[#1e2530]' : 'bg-white border-slate-200'}`}>
                <div className="absolute top-0 right-0 w-[240px] h-full bg-gradient-to-l from-emerald-500/5 to-transparent pointer-events-none"></div>
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold font-mono tracking-widest text-emerald-400 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                      FISCAL FOCUS ACT YEAR {activeBill.year}
                    </span>
                    <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${activeBill.status === 'Signed into Law' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : activeBill.status === 'Rejected by Public' ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30' : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'}`}>
                      {activeBill.status}
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
                    {activeBill.title}
                  </h3>

                  <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-4xl">
                    {activeBill.summary}
                  </p>
                </div>
              </div>

              {/* SECTORS OF PUBLIC EXPOSURE GRID */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
                
                {/* CAREER PERSONA SELECTOR AND TAILORED IMPACT (LEFT COLUMN) */}
                <div className="lg:col-span-4 space-y-6">
                  <div className={`p-5 rounded-2xl border ${theme === 'dark' ? 'bg-[#0f1217]/40 border-[#1e2530]' : 'bg-white border-slate-200'}`}>
                    <h4 className="font-bold text-white text-base mb-1.5 flex items-center gap-2">
                      <User className="w-4 h-4 text-emerald-400" /> Choose Citizen Persona
                    </h4>
                    <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                      Select a career exposure template to check how the currently selected draft affects tax outlays.
                    </p>

                    {/* Persona Buttons Deck */}
                    <div className="space-y-2">
                      {Object.entries(personas).map(([key, value]) => {
                        const IconComp = value.icon;
                        const isSelected = selectedPersona === key;
                        return (
                          <button
                            key={key}
                            onClick={() => setSelectedPersona(key)}
                            className={`w-full flex items-start space-x-3 p-3 rounded-xl border text-left transition-all ${isSelected ? 'bg-emerald-500/10 border-emerald-500/40 shadow-sm shadow-emerald-500/5' : theme === 'dark' ? 'bg-[#121620] border-slate-800 hover:bg-[#1a1f2b]' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}
                          >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? 'bg-emerald-500 text-[#0b0d10]' : 'bg-slate-700/30 text-emerald-400'}`}>
                              <IconComp className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <span className="text-xs font-bold text-slate-100 block">{value.title}</span>
                              <span className="text-[11px] text-slate-400 truncate block mt-0.5">{value.desc}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* TAILORED IMPACT DECK (MIDDLE & RIGHT COLUMN) */}
                <div className="lg:col-span-8 space-y-6">
                  
                  {/* Persona Dynamic Card Output */}
                  <div className="p-6 rounded-2xl bg-gradient-to-br from-[#121722] to-[#0c0f17] border border-slate-700/60 shadow-lg space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div className="flex items-center space-x-2.5">
                        <div className="w-9 h-9 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                          {(() => {
                            const IconC = personas[selectedPersona as keyof typeof personas]?.icon || Briefcase;
                            return <IconC className="w-5 h-5" />;
                          })()}
                        </div>
                        <div>
                          <span className="text-xs text-[#10b981] font-mono font-bold uppercase tracking-wider">TAILORED ANALYSIS CITIZEN GUIDE</span>
                          <h4 className="font-bold text-white text-base">Impact For: {personas[selectedPersona as keyof typeof personas]?.title}</h4>
                        </div>
                      </div>
                      <span className="text-xs text-slate-400 font-mono tracking-wide hidden sm:inline">Habari Yako!</span>
                    </div>

                    <p className="text-sm italic text-slate-300 bg-[#07090d]/60 p-3.5 rounded-lg border-l-2 border-emerald-400 leading-normal">
                      "{personas[selectedPersona as keyof typeof personas]?.greeting}"
                    </p>

                    <div>
                      <h5 className="text-xs font-bold font-mono tracking-wider text-slate-400 uppercase mb-3 text-left">Affected Clauses In Focus</h5>
                      
                      {/* Filtering clauses applicable to chosen career group */}
                      {(() => {
                        const matchGroup = selectedPersona === 'freelancer' ? 'Freelancers' : selectedPersona === 'employee' ? 'Employee' : selectedPersona === 'farmer' ? 'Farmers' : selectedPersona === 'business' ? 'Business Owners' : selectedPersona === 'driver' ? 'Drivers' : 'Vulnerable Groups';
                        const relevant = activeBill.clauses.filter(c => c.affectedGroups.includes(matchGroup));
                        
                        if (relevant.length === 0) {
                          return (
                            <p className="text-xs text-slate-400 italic">No highly localized direct clauses isolated for this career sector under selected draft. See General taxation blocks.</p>
                          );
                        }

                        return (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {relevant.map(clause => (
                              <div 
                                key={clause.id} 
                                className={`p-4 rounded-xl space-y-2.5 transition-colors border ${
                                  clause.severity === 'HIGH' 
                                    ? 'bg-[#1e1215] border-rose-950/60 hover:border-rose-500/30' 
                                    : 'bg-[#171c2a] border-slate-800 hover:border-slate-700'
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-emerald-400 font-mono">{clause.number}</span>
                                  <span className={`px-2 py-0.5 text-[10px] rounded font-bold ${clause.severity === 'HIGH' ? 'bg-red-500/20 text-rose-400 border border-red-500/30 animate-pulse' : 'bg-amber-500/15 text-amber-400'}`}>
                                    {clause.severity === 'HIGH' ? '🚨 SEVERE HUMAN IMPACT' : `${clause.severity} IMPACT`}
                                  </span>
                                </div>
                                <h6 className="text-[13px] font-bold text-white truncate">{clause.title}</h6>
                                <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                                  {clause.realWorldImpact}
                                </p>
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>

                    <div className="pt-2 text-right">
                      <button 
                        onClick={() => setActiveTab('explorer')}
                        className="text-xs text-[#10b981] hover:underline font-mono font-bold inline-flex items-center gap-1"
                      >
                        Browse All {activeBill.clauses.length} Act Amendments <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* CUSTOM VECTOR STATS BREAKDOWN GRAPHS */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    
                    {/* Severity SVG Donut/Horizontal Bar */}
                    <div className={`p-5 rounded-2xl border md:col-span-5 ${theme === 'dark' ? 'bg-[#0f1217]/40 border-[#1e2530]' : 'bg-white border-slate-200'}`}>
                      <h4 className="font-bold text-white text-sm mb-4">Severity Distribution</h4>
                      <div className="flex flex-col items-center justify-center py-2 relative">
                        {/* Interactive analytical SVG block */}
                        <svg className="w-28 h-28 transform -rotate-90">
                          {/* LOW indicator ring */}
                          <circle cx="56" cy="56" r="42" fill="transparent" stroke="#10b981" strokeWidth="8" strokeDasharray="264" strokeDashoffset={264 - (264 * ((severityBreakdown.LOW as number) / activeBill.clauses.length))} strokeLinecap="round" className="transition-all duration-500" />
                          {/* MEDIUM indicator ring */}
                          <circle cx="56" cy="56" r="42" fill="transparent" stroke="#f59e0b" strokeWidth="8" strokeDasharray="264" strokeDashoffset={264 - (264 * ((severityBreakdown.MEDIUM as number) / activeBill.clauses.length))} strokeLinecap="round" className="transition-all duration-500" />
                          {/* HIGH indicator ring */}
                          <circle cx="56" cy="56" r="42" fill="transparent" stroke="#f43f5e" strokeWidth="8" strokeDasharray="264" strokeDashoffset={264 - (264 * ((severityBreakdown.HIGH as number) / activeBill.clauses.length))} strokeLinecap="round" className="transition-all duration-500" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-2">
                          <span className="text-xl font-bold text-white">{activeBill.clauses.length}</span>
                          <span className="text-[10px] text-slate-400 font-mono uppercase">Clauses</span>
                        </div>
                      </div>

                      <div className="mt-4 px-3 space-y-1.5 text-xs text-left">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> High Severity</span>
                          <span className="font-semibold text-white font-mono">{severityBreakdown.HIGH}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Medium Severity</span>
                          <span className="font-semibold text-white font-mono">{severityBreakdown.MEDIUM}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Low Severity</span>
                          <span className="font-semibold text-white font-mono">{severityBreakdown.LOW}</span>
                        </div>
                      </div>
                    </div>

                    {/* Highly Categorized Sector exposure Bars */}
                    <div className={`p-5 rounded-2xl border md:col-span-7 ${theme === 'dark' ? 'bg-[#0f1217]/40 border-[#1e2530]' : 'bg-white border-slate-200'}`}>
                      <h4 className="font-bold text-white text-sm mb-4">Sectors Affected Index</h4>
                      
                      <div className="space-y-3">
                        {Object.entries(categoryBreakdown).slice(0, 4).map(([cat, count]) => {
                          const percentage = ((count as number) / activeBill.clauses.length) * 100;
                          return (
                            <div key={cat} className="space-y-1 text-xs text-left">
                              <div className="flex justify-between items-center text-[11px]">
                                <span className="font-semibold text-slate-200 truncate pr-2">{cat}</span>
                                <span className="text-slate-400 font-mono">{count} clauses ({Math.round(percentage)}%)</span>
                              </div>
                              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" 
                                  style={{ width: `${percentage}%` }}
                                ></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>

                </div>

              </div>
              
              {/* LANDING RECENT CLUES GRID BANNER LINK */}
              <div className="pt-4 flex justify-between items-center bg-[#0d1016] p-4 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-300">Ready to do deep searching and filter by categories like Business SME, Digital Services or Agriculture?</span>
                <button 
                  onClick={() => setActiveTab('explorer')}
                  className="px-4 py-2 text-xs font-bold leading-none bg-emerald-500 text-black rounded-lg hover:scale-103 transition-transform"
                >
                  Explore Complete Act Section
                </button>
              </div>

            </div>
          )}

          {/* TAB 2: DETAILED CLAUSE EXPLORER */}
          {activeTab === 'explorer' && activeBill && (
            <div id="explorer_tab" className="space-y-8 text-left">
              
              {/* FILTRATION PANEL */}
              <div className={`p-5 rounded-2xl border ${theme === 'dark' ? 'bg-[#0f1217]/40 border-[#1e2530]' : 'bg-white border-slate-200'}`}>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  
                  {/* Search Bar */}
                  <div className="md:col-span-5 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search clauses, numbers, or keywords..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`w-full py-2 pl-9 pr-4 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-emerald-400 ${theme === 'dark' ? 'bg-[#141923] border-[#222a3a] text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-800 border'}`}
                    />
                  </div>

                  {/* Category Selection Dropdown */}
                  <div className="md:col-span-3">
                    <div className="relative">
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className={`w-full py-2 px-3 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-400 appearance-none ${theme === 'dark' ? 'bg-[#141923] border-[#222a3a] text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-800 border'}`}
                      >
                        {categories.map((c) => (
                          <option key={c.value} value={c.value}>{c.label}</option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Severity Selection Dropdown */}
                  <div className="md:col-span-2">
                    <div className="relative">
                      <select
                        value={selectedSeverity}
                        onChange={(e) => setSelectedSeverity(e.target.value)}
                        className={`w-full py-2 px-3 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-emerald-400 appearance-none ${theme === 'dark' ? 'bg-[#141923] border-[#222a3a] text-slate-200' : 'bg-slate-50 border-slate-300 text-slate-800 border'}`}
                      >
                        <option value="all">All Severities</option>
                        <option value="HIGH">High Impact</option>
                        <option value="MEDIUM">Medium Impact</option>
                        <option value="LOW">Low Impact</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>

                  {/* Matches Counter Indicator */}
                  <div className="md:col-span-2 text-right">
                    <span className="text-xs text-slate-400 font-mono">
                      FOUND: <strong className="text-emerald-400">{filteredClauses.length}</strong> CLAUSES
                    </span>
                  </div>

                </div>
              </div>

              {/* CLAUSE CARDS GRID */}
              {filteredClauses.length === 0 ? (
                <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800 bg-[#0e1118]/40">
                  <Info className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                  <h4 className="font-bold text-white text-base">No Matching Clause Amendments Located</h4>
                  <p className="text-xs text-slate-400 mt-1">Try resetting selected categories or broadening keywords query.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {filteredClauses.map((clause) => {
                    const isExpanded = expandedClauses[clause.id] || false;
                    const isBookmarked = bookmarks.some(b => b.userId === user.id && b.billId === activeBill.id && b.clauseId === clause.id);
                    
                    return (
                      <div 
                        id={`clause_card_${clause.id}`}
                        key={clause.id}
                        className={`rounded-2xl border p-5 flex flex-col justify-between space-y-4 shadow transition-all ${
                          clause.severity === 'HIGH' 
                            ? (theme === 'dark' ? 'bg-[#1c1114] border-rose-950/75 hover:border-rose-500/40' : 'bg-rose-50/70 border-rose-200 hover:border-rose-400')
                            : (theme === 'dark' ? 'bg-[#11151e] border-[#1e2530] hover:border-slate-600' : 'bg-white border-slate-300 hover:border-slate-400')
                        }`}
                      >
                        <div>
                          {/* Segment Badge Row */}
                          <div className="flex items-center justify-between mb-3.5">
                            <span className="text-xs font-mono font-bold uppercase text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                              {clause.number}
                            </span>
                            <div className="flex items-center space-x-2">
                              {/* Severity Indicator Badge */}
                              <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${clause.severity === 'HIGH' ? 'bg-red-500/20 text-rose-400 border border-red-500/30 font-extrabold animate-pulse' : clause.severity === 'MEDIUM' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25' : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'}`}>
                                {clause.severity === 'HIGH' ? '🚨 SEVERE HUMAN IMPACT' : `${clause.severity} IMPACT`}
                              </span>
                            </div>
                          </div>

                          {/* Core Clause Title */}
                          <h4 className={`text-base sm:text-lg font-bold leading-snug ${clause.severity === 'HIGH' ? 'text-rose-100' : 'text-white'}`}>
                            {clause.title}
                          </h4>

                          {/* Simplified Content Block */}
                          <div className="mt-3.5 space-y-2.5">
                            <div className="bg-[#0b0c10]/60 p-3.5 rounded-lg border-l-4 border-emerald-400 text-sm text-slate-300 leading-relaxed">
                              <span className="text-[10px] font-bold text-emerald-400 block tracking-wider font-mono">SIMPLIFIED CITIZEN TRANSLATION</span>
                              {clause.simplifiedText}
                            </div>

                            {/* Collapsible / Expandable Section Block - Auto shown for HIGH severity */}
                            {(isExpanded || clause.severity === 'HIGH') && (
                              <div className={`p-3.5 rounded-lg border-l-4 text-xs leading-relaxed transition-all ${clause.severity === 'HIGH' ? 'bg-rose-950/25 border-rose-500 text-rose-200' : 'bg-[#0b0c10]/40 border-amber-500 text-slate-400'}`}>
                                <span className={`text-[10px] font-bold block tracking-wider font-mono mb-1 ${clause.severity === 'HIGH' ? 'text-rose-400' : 'text-amber-500'}`}>
                                  {clause.severity === 'HIGH' ? '⚠️ CRITICAL HUMAN TOLL & CITIZEN SUFFERING' : 'REAL-WORLD CIVIC CONSEQUENCE'}
                                </span>
                                {clause.realWorldImpact}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Interactive Footer Block */}
                        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                          {/* Action icons */}
                          <div className="flex items-center space-x-2">
                            {/* Collapse Toggle Trigger */}
                            {clause.severity !== 'HIGH' ? (
                              <button
                                onClick={() => setExpandedClauses(prev => ({ ...prev, [clause.id]: !isExpanded }))}
                                className="text-xs text-[#10b981] hover:underline font-mono font-bold flex items-center gap-1"
                              >
                                {isExpanded ? "Hide Impact Details" : "Show Impact Details"} 
                                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              </button>
                            ) : (
                              <span className="text-xs text-rose-400 font-mono font-semibold flex items-center gap-1">
                                💔 Human Toll Displayed
                              </span>
                            )}
                          </div>

                          <div className="flex items-center space-x-1">
                            {/* Bookmark Action button */}
                            <button
                              onClick={() => toggleBookmark(activeBill.id, clause.id)}
                              className={`p-2 rounded-lg transition-colors ${isBookmarked ? 'bg-amber-500/10 text-amber-400' : 'text-slate-500 hover:text-slate-300'}`}
                              title={isBookmarked ? "Remove Bookmark" : "Bookmark Clause"}
                            >
                              <Bookmark className="w-4 h-4 fill-current" />
                            </button>

                            {/* Share Action button */}
                            <button
                              onClick={() => shareClause(clause)}
                              className={`p-1.5 rounded-lg text-xs leading-none transition-colors border flex items-center gap-1 ${copiedClauseId === clause.id ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:text-white'}`}
                              title="Copy analysis statement to share"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                              <span>{copiedClauseId === clause.id ? "Copied!" : "Share"}</span>
                            </button>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          )}

          {/* TAB 3: AI CONTEXT-GROUNDED DIALOGUE PANEL */}
          {activeTab === 'chat' && activeBill && (
            <div id="chat_tab" className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
              
              {/* DIALOGUE CORE CHAT SYSTEM (LEFT COLUMN) */}
              <div className="lg:col-span-8 flex flex-col h-[520px] rounded-2xl border bg-[#0d1016] border-[#1e2530] overflow-hidden">
                
                {/* Embedded Document Preamble Banner */}
                <div className="px-4 py-3 bg-[#131720] border-b border-slate-800 flex items-center justify-between shrink-0">
                  <div className="flex items-center space-x-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-xs text-slate-200">Chat Context: <strong className="text-white">{activeBill.title}</strong></span>
                  </div>
                  <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono">Gemini Grounded</span>
                </div>

                {/* Message display board */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {chatMessages.length === 0 ? (
                    <div className="text-center py-12 max-w-md mx-auto space-y-3">
                      <MessageSquare className="w-8 h-8 text-slate-500 mx-auto" />
                      <h4 className="font-bold text-white text-sm">Ask Anything About This Finance Bill</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Say: "Tell me if the housing levy affects self-employed people" or "will gas prices increase under this bill?"
                      </p>
                    </div>
                  ) : (
                    chatMessages.map((msg) => (
                      <div 
                        key={msg.id} 
                        className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`p-3.5 rounded-xl text-xs sm:text-sm max-w-[80%] space-y-1.5 shadow ${msg.sender === 'user' ? 'bg-emerald-500 text-[#0b0d10] font-semibold' : 'bg-[#171c26] text-slate-200'}`}>
                          <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                          <span className={`text-[9px] block text-right mt-1.5 font-mono ${msg.sender === 'user' ? 'text-[#06080b]' : 'text-slate-500'}`}>
                            {msg.timestamp}
                          </span>
                        </div>
                      </div>
                    ))
                  )}

                  {/* Streaming indicator spinner */}
                  {chatLoading && (
                    <div className="flex justify-start">
                      <div className="bg-[#171c26] text-slate-300 p-3 rounded-xl flex items-center space-x-2 max-w-[60%]">
                        <Loader className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
                        <span className="text-xs text-slate-400 font-mono">Formulating grounded response...</span>
                      </div>
                    </div>
                  )}

                  <div ref={chatEndRef}></div>
                </div>

                {/* Question Input form */}
                <form onSubmit={handleSendMessage} className="p-3 bg-[#11141c] border-t border-slate-800 shrink-0">
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      placeholder={`Ask "Elewa Bill Yako" a civic question...`}
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      disabled={chatLoading}
                      className="w-full py-2.5 pl-4 pr-12 rounded-xl bg-[#141922] text-slate-200 text-xs border border-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-400"
                    />
                    <button
                      type="submit"
                      disabled={chatLoading}
                      className="absolute right-2 px-3.5 py-1.5 bg-emerald-500 text-[#0b0d10] font-bold text-xs rounded-lg hover:scale-102 hover:opacity-90 max-h-[32px] flex items-center justify-center cursor-pointer transition-transform"
                    >
                      SEND
                    </button>
                  </div>
                </form>

              </div>

              {/* QUICK SUGGESTIONS TRIGGER SIDEBAR (RIGHT COLUMN) */}
              <div className="lg:col-span-4 space-y-6">
                <div className={`p-5 rounded-2xl border ${theme === 'dark' ? 'bg-[#0f1217]/40 border-[#1e2530]' : 'bg-white border-slate-200'}`}>
                  <h4 className="font-bold text-white text-base mb-1.5 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-400" /> Grounded Topic Queries
                  </h4>
                  <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                    Click any pre-configured question to instantly analyze specific categories with our AI engine:
                  </p>

                  <div className="space-y-3">
                    {sampleQuestions.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          setChatInput(q.text);
                        }}
                        className={`w-full flex items-center gap-2.5 p-3 rounded-xl border text-left text-xs text-slate-200 font-medium transition-all ${theme === 'dark' ? 'bg-[#121620] border-slate-800 hover:bg-[#1a1f2b]' : 'bg-slate-50 border-slate-200 hover:bg-slate-100'}`}
                      >
                        <span className="text-lg">{q.icon}</span>
                        <span>{q.text}</span>
                      </button>
                    ))}
                  </div>


                </div>
              </div>

            </div>
          )}

          {/* TAB 4: MY IN-MEMORY BOOKMARKS */}
          {activeTab === 'bookmarks' && (
            <div id="bookmarks_tab" className="space-y-8 text-left">
              {bookmarks.filter(b => b.userId === user.id).length === 0 ? (
                <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800 bg-[#0e1118]/40 max-w-xl mx-auto space-y-3">
                  <Bookmark className="w-8 h-8 text-slate-500 mx-auto" />
                  <h4 className="font-bold text-white text-base">Your Citizens Saved Deck is Empty</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Browse the <strong>Bill Explorer</strong> and click the bookmark flag on any taxation section to pin critical clauses here for easy offline revisit.
                  </p>
                  <button 
                    onClick={() => setActiveTab('explorer')}
                    className="mt-3 inline-flex items-center px-4 py-2 text-xs font-semibold rounded bg-emerald-500 text-[#0b0d10]"
                  >
                    Open Explorer Now
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Query matches bookmarks dynamically */}
                  {(() => {
                    const saved = bookmarks.filter(b => b.userId === user.id);
                    return saved.map((bItem, idx) => {
                      // Lookup bill and clause
                      const billObj = bills.find(b => b.id === bItem.billId);
                      const clauseObj = billObj?.clauses?.find(c => c.id === bItem.clauseId);
                      
                      if (!clauseObj || !billObj) return null;

                      return (
                        <div 
                          key={`${bItem.clauseId}-${idx}`}
                          className={`rounded-2xl border p-5 bg-[#11151e] border-[#1e2430] flex flex-col justify-between space-y-4 shadow hover:border-slate-600 transition-colors`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-3 text-[10px]">
                              <span className="font-mono text-emerald-400 font-bold uppercase rounded px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/15">
                                {clauseObj.number} - Saved Point
                              </span>
                              <span className="text-slate-400 italic truncate max-w-[140px]">{billObj.title}</span>
                            </div>
                            <h4 className="text-base font-bold text-white mb-2">{clauseObj.title}</h4>
                            <div className="bg-[#0b0c10]/60 p-3.5 rounded-lg border-l-4 border-emerald-400 text-xs text-slate-300 leading-relaxed">
                              {clauseObj.simplifiedText}
                            </div>
                            <p className="text-[11px] text-slate-400 mt-2 italic leading-relaxed">
                              Real-world: {clauseObj.realWorldImpact}
                            </p>
                          </div>

                          <div className="pt-2 flex justify-between items-center text-xs">
                            <span className="text-xs bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider text-[10px]">{clauseObj.category}</span>
                            <button
                              onClick={() => toggleBookmark(billObj.id, clauseObj.id)}
                              className="text-xs text-rose-400 hover:underline inline-flex items-center gap-1 font-semibold"
                            >
                              Remove from Deck
                            </button>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
