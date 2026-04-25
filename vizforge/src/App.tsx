/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, Settings, User, Layout, Database, Key, Check, Plus, Trash2, 
  Upload, Copy, Image as ImageIcon, Download, Loader2, Sparkles, LogIn,
  ShieldCheck, Globe, Instagram, Package, ChevronRight, Sliders, Palette, Share2, LogOut, RefreshCw, CreditCard
} from 'lucide-react';
import { 
  BusinessDNA, Model, StylePreset, ApiSettings, VizForgeState, DEFAULT_PRESETS,
  NICHE_OPTIONS, TONE_OPTIONS, GeneratedPrompt, MODEL_CATEGORIES, ModelCategory
} from './types';
import { detectProductCategory, generatePromptPack, generateImageWithNanoBanana } from './services/geminiService';
import { supabase } from './lib/supabase';
import { LandingPage } from './LandingPage';
import { AuthModal } from './AuthModal';
import { Dashboard } from './Dashboard';

// --- INITIAL STATE ---
const INITIAL_DNA: BusinessDNA = {
  brandName: "VIZFORGE",
  niche: "Fashion/Swimwear",
  targetMarket: "Luxury lifestyle enthusiasts",
  brandTone: "Luxury",
  pricePoint: "luxury",
  brandColors: ["#C9A84C", "#0a0a0a", "#F5F5F5"],
};

const INITIAL_API: ApiSettings = {
  geminiKey: "", // User must provide
  nanoBananaKey: "", // User must provide
  outputQuality: "1K",
};

export default function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [currentRoute, setCurrentRoute] = useState(window.location.hash || '#landing');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState('dna');
  const [view, setView] = useState<'public' | 'admin'>('public');

  // App State
  const [state, setState] = useState<VizForgeState>(() => {
    try {
      const saved = localStorage.getItem('vizforge_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge with initial state to ensure new fields are present
        return {
          dna: { ...INITIAL_DNA, ...parsed.dna },
          models: parsed.models || [],
          presets: parsed.presets || DEFAULT_PRESETS,
          api: { ...INITIAL_API, ...parsed.api },
          catalog: parsed.catalog || [],
        };
      }
    } catch (e) {
      console.error("Failed to parse state:", e);
    }
    return {
      dna: INITIAL_DNA,
      models: [],
      presets: DEFAULT_PRESETS,
      api: INITIAL_API,
      catalog: [],
    };
  });

  useEffect(() => {
    // Listen for install prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });

    // Auth Listener
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
    });

    fetchGlobalModels();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchProfile(session.user.id);
        if (currentRoute === '#landing') setCurrentRoute('#tool');
      } else {
        setProfile(null);
        setCurrentRoute('#landing');
      }
    });

    // Hash Router
    const handleHashChange = () => setCurrentRoute(window.location.hash || '#landing');
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const fetchGlobalModels = async () => {
    const { data, error } = await supabase
      .from('model_library')
      .select('*')
      .eq('is_global', true);
    
    if (data) {
      const globalModels: Model[] = data.map(m => ({
        id: m.id,
        name: m.name,
        imageUrl: m.image_url,
        thumbnailUrl: m.thumbnail_url,
        tags: m.tags,
        category: m.category,
        packName: m.pack_name,
        descriptor: m.descriptor_json?.description,
        isGlobal: true,
        isActive: true
      }));

      setState(prev => {
        // Filter out existing global models to avoid duplicates
        const userModels = prev.models.filter(m => !m.isGlobal);
        return {
          ...prev,
          models: [...globalModels, ...userModels]
        };
      });
    }
  };

  const fetchProfile = async (userId: string) => {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) setProfile(data);
    else if (error && error.code === 'PGRST116') {
      // Create profile if not exists
      const { data: newProfile } = await supabase.from('profiles').insert([
        { id: userId, email: session?.user?.email, plan: 'free', credits_limit: 5 }
      ]).select().single();
      setProfile(newProfile);
    }
  };

  useEffect(() => {
    localStorage.setItem('vizforge_state', JSON.stringify(state));
    if (state.dna.brandColors?.[0]) {
      document.documentElement.style.setProperty('--brand-accent', state.dna.brandColors[0]);
    }
  }, [state]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentRoute('#landing');
  };

  const handleManageSubscription = async () => {
    alert("Billing management coming soon with the next integration update.");
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const savedPass = localStorage.getItem('vizforge_admin_pass') || 'admin';
    if (password === savedPass) {
      setView('admin');
    } else {
      alert("Incorrect Password");
    }
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('App installed');
    }
    setDeferredPrompt(null);
    setShowInstallPrompt(false);
  };

  if (currentRoute === '#landing' && !session) {
    return (
      <>
        <LandingPage onStart={() => setIsAuthModalOpen(true)} />
        <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-dark text-white selection:bg-gold selection:text-dark flex flex-col">
      {/* HEADER */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-dark/80 backdrop-blur-md border-b border-white/5 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.location.hash = '#tool'}>
          <div className="w-8 h-8 bg-gradient-to-tr from-gold to-gold-light rounded-sm flex items-center justify-center gold-glow">
            <span className="serif text-dark font-bold text-xl uppercase italic">V</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white serif italic hidden sm:block">
            VIZFORGE<span className="text-gold">.SaaS</span>
          </h1>
        </div>

        <nav className="flex items-center gap-4">
          {session ? (
            <div className="flex items-center gap-6">
              <div className="hidden md:flex items-center gap-4 text-[10px] uppercase tracking-widest font-bold">
                <a href="#tool" className={`hover:text-gold transition-colors ${currentRoute === '#tool' ? 'text-gold' : 'text-white/40'}`}>Tool</a>
                <a href="#dashboard" className={`hover:text-gold transition-colors ${currentRoute === '#dashboard' ? 'text-gold' : 'text-white/40'}`}>Dashboard</a>
                <a href="#pricing" className={`hover:text-gold transition-colors ${currentRoute === '#pricing' ? 'text-gold' : 'text-white/40'}`}>Pricing</a>
                <div className="h-4 w-px bg-white/10"></div>
                <div 
                  onClick={() => window.location.hash = '#pricing'}
                  className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 cursor-pointer hover:border-gold/50 transition-all group"
                >
                  <span className="text-gold group-hover:text-white transition-colors">{profile?.credits_used || 0}/{profile?.credits_limit || 0}</span>
                  <span className="text-white/20 uppercase tracking-widest text-[8px] font-bold">Credits</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <div className="text-[10px] font-bold text-white uppercase tracking-tighter leading-none">{session.user.user_metadata.full_name || session.user.email}</div>
                  <div className="text-[8px] text-gold uppercase tracking-widest font-bold opacity-60">{profile?.plan || 'Free'} Plan</div>
                </div>
                <div className="group relative">
                  <img src={session.user.user_metadata.avatar_url || `https://ui-avatars.com/api/?name=${session.user.email}`} className="w-8 h-8 rounded-full border border-gold/40" alt="Avatar" />
                  <div className="absolute top-full right-0 mt-2 w-48 bg-dark-alt border border-white/10 opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-200 py-2 rounded-sm shadow-2xl">
                    <button onClick={() => window.location.hash = '#dashboard'} className="w-full text-left px-4 py-2 text-[10px] uppercase tracking-widest hover:bg-gold hover:text-dark font-bold transition-colors flex items-center gap-2">
                       <Layout size={14} /> My Generations
                    </button>
                    <button onClick={() => { setView('admin'); window.location.hash = '#admin'; }} className="w-full text-left px-4 py-2 text-[10px] uppercase tracking-widest hover:bg-gold hover:text-dark font-bold transition-colors flex items-center gap-2">
                       <Settings size={14} /> Admin Panel
                    </button>
                    <button onClick={handleManageSubscription} className="w-full text-left px-4 py-2 text-[10px] uppercase tracking-widest hover:bg-gold hover:text-dark font-bold transition-colors flex items-center gap-2">
                       <CreditCard size={14} /> Manage Subscription
                    </button>
                    <div className="h-px bg-white/5 my-2"></div>
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-[10px] uppercase tracking-widest hover:bg-red-500 hover:text-white font-bold transition-colors flex items-center gap-2">
                       <LogOut size={14} /> Sign Out
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <button onClick={() => setIsAuthModalOpen(true)} className="px-6 py-2 bg-white text-dark text-[10px] font-bold uppercase tracking-widest hover:bg-gold transition-all">Sign In</button>
          )}
        </nav>
      </header>

      <main className="pt-24 pb-12 px-6 max-w-7xl mx-auto w-full flex-grow">
        <AnimatePresence mode="wait">
          {view === 'admin' ? (
            <div key="admin-view">
              {/* Admin Auth Check */}
              {localStorage.getItem('vizforge_admin_pass') && view === 'admin' ? (
                 <AdminPanel 
                    state={state} 
                    setState={setState} 
                    activeTab={activeTab} 
                    setActiveTab={setActiveTab} 
                    setView={setView} 
                  />
              ) : (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  className="max-w-md mx-auto mt-20 p-8 glass rounded-sm text-center"
                >
                  <ShieldCheck className="text-gold mx-auto mb-6" size={48} />
                  <h2 className="text-2xl mb-6">Authorize Admin</h2>
                  <form onSubmit={handleLogin} className="space-y-4">
                    <input type="password" placeholder="PASSWORD" className="text-center" value={password} onChange={(e) => setPassword(e.target.value)} />
                    <button className="w-full bg-gold text-dark py-3 font-bold uppercase tracking-widest">Login</button>
                  </form>
                </motion.div>
              )}
            </div>
          ) : currentRoute === '#pricing' ? (
            <PricingView profile={profile} />
          ) : currentRoute === '#dashboard' ? (
            <Dashboard key="dashboard" />
          ) : (
            <PublicTool 
              state={state} 
              setView={setView} 
              setActiveTab={setActiveTab}
              profile={profile}
              setProfile={setProfile}
              onFirstGeneration={() => setShowInstallPrompt(true)}
            />
          )}
        </AnimatePresence>
      </main>

      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />

      <AnimatePresence>
        {showInstallPrompt && deferredPrompt && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-6 right-6 z-[60] glass p-6 rounded-sm border border-gold/30 gold-glow flex flex-col md:flex-row items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gold flex items-center justify-center rounded-sm">
                <span className="serif text-dark font-bold text-2xl italic leading-none">V</span>
              </div>
              <div>
                <h3 className="text-lg font-bold serif italic text-gold">Install VizForge</h3>
                <p className="text-xs text-white/50 uppercase tracking-widest leading-none">Get the native photoshoot experience</p>
              </div>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <button onClick={() => setShowInstallPrompt(false)} className="flex-1 md:flex-none px-6 py-2 border border-white/10 text-white/40 text-[10px] font-bold uppercase tracking-widest">Later</button>
              <button onClick={handleInstallClick} className="flex-1 md:flex-none px-6 py-2 bg-gold text-dark text-[10px] font-bold uppercase tracking-widest">Install Now</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <footer className="h-10 border-t border-white/5 bg-dark-alt px-8 flex items-center justify-between shrink-0">
        <div className="text-[9px] text-white/20 uppercase tracking-widest">
          Business DNA: {state.dna.niche} • Price: {state.dna.pricePoint} • Tone: {state.dna.brandTone}
        </div>
        <div className="flex gap-4 text-[9px] text-white/40">
          {state.dna.brandName !== "VIZFORGE" && <span className="opacity-40 tracking-widest italic pr-4 border-r border-white/5">Powered by VizForge</span>}
          <span className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div> Gemini Pro
          </span>
          <span className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div> Nano Banana Pro
          </span>
        </div>
      </footer>
    </div>
  );
}

function AnalyticsCard({ label, value, change }: { label: string, value: string, change: string }) {
  return (
    <div className="p-4 bg-white/5 border border-white/5 rounded-sm">
      <div className="text-[10px] uppercase tracking-widest text-white/30 mb-2">{label}</div>
      <div className="flex items-end justify-between">
        <div className="text-2xl serif italic text-gold">{value}</div>
        <div className="text-[9px] font-bold text-green-500 uppercase">{change}</div>
      </div>
    </div>
  );
}

// --- ADMIN PANEL COMPONENT ---
function AdminPanel({ state, setState, activeTab, setActiveTab, setView }: { 
  state: VizForgeState, 
  setState: React.Dispatch<React.SetStateAction<VizForgeState>>,
  activeTab: string,
  setActiveTab: (t: string) => void,
  setView: (v: 'public' | 'admin') => void
}) {
  
  const updateDNA = (key: keyof BusinessDNA, value: any) => {
    setState(s => ({ ...s, dna: { ...s.dna, [key]: value } }));
  };

  const updateAPI = (key: keyof ApiSettings, value: any) => {
    setState(s => ({ ...s, api: { ...s.api, [key]: value } }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateDNA('logoUrl', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddModel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        // Upload to Supabase Storage first
        const fileName = `global/${Date.now()}_${file.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('model-library')
          .upload(fileName, file, { contentType: file.type });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('model-library')
          .getPublicUrl(uploadData.path);

        const newModel: Model = {
          id: Math.random().toString(36).substr(2, 9),
          name: "New Model",
          imageUrl: urlData.publicUrl,
          tags: ["lifestyle", "commercial"],
          category: 'Fashion & Editorial',
          isActive: true,
        };

        // Also save to database
        await supabase.from('model_library').insert({
          id: newModel.id,
          name: newModel.name,
          image_url: newModel.imageUrl,
          tags: newModel.tags,
          category: newModel.category,
          is_global: true,
          is_active: true
        });

        setState(s => ({ ...s, models: [...s.models, newModel] }));
      } catch (err) {
        console.error("Failed to add model:", err);
        alert("Upload failed. Check storage permissions.");
      }
    }
  };

  const removeModel = (id: string) => {
    setState(s => ({ ...s, models: s.models.filter(m => m.id !== id) }));
  };

  const toggleModel = (id: string) => {
    setState(s => ({ ...s, models: s.models.map(m => m.id === id ? { ...m, isActive: !m.isActive } : m) }));
  };

  const updateModelName = (id: string, name: string) => {
    setState(s => ({ ...s, models: s.models.map(m => m.id === id ? { ...m, name } : m) }));
  };

  const updateModelCategory = (id: string, category: ModelCategory) => {
    setState(s => ({ ...s, models: s.models.map(m => m.id === id ? { ...m, category } : m) }));
  };

  const shareLink = `vizforge.geniuzlab.info/brand/${state.dna.brandName.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <div className="grid grid-cols-1 md:grid-cols-[250px_1fr] gap-8 mt-4">
      <div className="space-y-1">
        <div className="text-[8px] text-white/20 uppercase tracking-widest font-bold px-6 py-2">Brand Management</div>
        <TabBtn id="dna" icon={<Layout size={16} />} label="Logo & Branding" active={activeTab} onClick={setActiveTab} />
        <TabBtn id="models" icon={<User size={16} />} label="Model Library" active={activeTab} onClick={setActiveTab} />
        <TabBtn id="presets" icon={<Sliders size={16} />} label="Style Presets" active={activeTab} onClick={setActiveTab} />
        
        <div className="text-[8px] text-white/20 uppercase tracking-widest font-bold px-6 py-2 mt-4">Platform Admin</div>
        <TabBtn id="analytics" icon={<Sparkles size={16} />} label="Analytics" active={activeTab} onClick={setActiveTab} />
        <TabBtn id="global-models" icon={<Globe size={16} />} label="Global Models" active={activeTab} onClick={setActiveTab} />
        <TabBtn id="api" icon={<Database size={16} />} label="Platform API" active={activeTab} onClick={setActiveTab} />
      </div>

      <div className="bg-dark-alt border border-white/5 rounded-sm p-8 min-h-[600px]">
        {activeTab === 'dna' && (
          <div className="space-y-6">
            <h3 className="text-2xl mb-6 flex items-center gap-3 serif italic text-gold">
              <Palette size={20} /> Business DNA
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-white/50">Brand Name</label>
                <input type="text" value={state.dna.brandName} onChange={e => updateDNA('brandName', e.target.value)} className="w-full" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-white/50">Business Niche</label>
                <select value={state.dna.niche} onChange={e => updateDNA('niche', e.target.value)} className="w-full">
                  {NICHE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-[10px] uppercase tracking-widest text-white/50">Target Market</label>
                <textarea value={state.dna.targetMarket} onChange={e => updateDNA('targetMarket', e.target.value)} className="w-full h-20" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-white/50">Brand Tone</label>
                <select value={state.dna.brandTone} onChange={e => updateDNA('brandTone', e.target.value)} className="w-full">
                  {TONE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-white/50">Price Point</label>
                <select value={state.dna.pricePoint} onChange={e => updateDNA('pricePoint', e.target.value)} className="w-full">
                  <option value="luxury">Luxury</option>
                  <option value="mid">Mid-Premium</option>
                  <option value="accessible">Accessible</option>
                </select>
              </div>
              <div className="space-y-4 md:col-span-2">
                <label className="text-[10px] uppercase tracking-widest text-gold font-bold">White-Label Share Link</label>
                <div className="flex items-center gap-2">
                  <input type="text" readOnly value={shareLink} className="flex-1 font-mono text-[10px]" />
                  <button onClick={() => { navigator.clipboard.writeText(shareLink); alert('Link copied!'); }} className="p-2 border border-white/10 rounded-lg hover:border-gold">
                    <Copy size={16} />
                  </button>
                </div>
              </div>
              <div className="space-y-4 md:col-span-2">
                <label className="text-[10px] uppercase tracking-widest text-white/50">Brand Logo</label>
                <div className="flex items-center gap-6">
                  {state.dna.logoUrl && (
                    <div className="p-2 bg-white/5 rounded-lg">
                      <img src={state.dna.logoUrl} alt="Logo" className="h-12 w-auto" />
                    </div>
                  )}
                  <label className="flex-1 border-2 border-dashed border-white/10 rounded-sm p-4 flex items-center justify-center gap-2 cursor-pointer hover:border-gold hover:text-gold transition-all">
                    <Upload size={18} />
                    <span className="text-xs uppercase font-bold tracking-widest">Upload PNG/SVG</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'models' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-2xl flex items-center gap-3 serif italic text-gold"><User size={20} /> Model Library</h3>
              <label className="bg-gold text-dark px-4 py-2 rounded-sm flex items-center gap-2 text-xs font-bold cursor-pointer hover:scale-105 active:scale-95 uppercase tracking-tighter">
                <Plus size={16} /> Add Model
                <input type="file" className="hidden" accept="image/*" onChange={handleAddModel} />
              </label>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mt-6">
              {[...Array(Math.max(0, 6 - state.models.length))].map((_, i) => (
                <label key={`empty-${i}`} className="border border-white/5 rounded-sm aspect-[4/5] flex flex-col items-center justify-center gap-2 text-white/10 hover:text-gold hover:border-gold/30 transition-all cursor-pointer bg-dark">
                  <Plus size={24} />
                  <span className="text-[9px] uppercase tracking-widest font-bold">Upload Model</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handleAddModel} />
                </label>
              ))}
              {state.models.map(model => (
                <div key={model.id} className={`group relative bg-card border border-white/5 rounded-sm overflow-hidden transition-all ${!model.isActive && 'opacity-40 grayscale'}`}>
                  <img src={model.imageUrl} alt={model.name} className="w-full aspect-[4/5] object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end gap-2">
                    <input 
                      type="text" 
                      value={model.name} 
                      onChange={(e) => updateModelName(model.id, e.target.value)}
                      className="bg-dark/80 text-xs p-1 rounded-sm border-none w-full"
                    />
                    <select
                      value={model.category}
                      onChange={(e) => updateModelCategory(model.id, e.target.value as ModelCategory)}
                      className="bg-dark/80 text-[9px] p-1 rounded-sm border-none w-full uppercase tracking-widest text-gold font-bold"
                    >
                      {MODEL_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => toggleModel(model.id)}
                        className={`flex-1 text-[10px] py-1 rounded tracking-tighter uppercase font-bold ${model.isActive ? 'bg-gold text-dark' : 'bg-white/10'}`}
                      >
                        {model.isActive ? 'Active' : 'Disabled'}
                      </button>
                      <button onClick={() => removeModel(model.id)} className="bg-red-500/80 p-1 rounded text-white hover:bg-red-600">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'presets' && (
          <div className="space-y-6">
            <h3 className="text-2xl flex items-center gap-3 serif italic text-gold"><Sliders size={20} /> Style Presets</h3>
            <div className="space-y-4">
              {state.presets.map(preset => (
                <div key={preset.id} className="p-6 bg-card border border-white/5 rounded-sm flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xl text-gold serif italic">{preset.name}</h4>
                    <span className="text-[10px] text-white/30 uppercase tracking-widest italic">{preset.id}</span>
                  </div>
                  <p className="text-sm text-white/60 leading-relaxed">{preset.description}</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[10px] uppercase tracking-widest">
                    <div>
                      <span className="text-gold block mb-1">Lighting</span>
                      <span className="text-white/40">{preset.lighting}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-gold block mb-1">Locations</span>
                      <span className="text-white/40">{preset.locations.join(', ')}</span>
                    </div>
                    <div>
                      <span className="text-gold block mb-1">Camera</span>
                      <span className="text-white/40">{preset.cameraSpec}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <AdminAnalytics />
        )}

        {activeTab === 'global-models' && (
          <div className="space-y-6">
             <div className="flex items-center justify-between">
              <h3 className="text-2xl flex items-center gap-3 serif italic text-gold"><Globe size={20} /> Global Model Library</h3>
              <p className="text-[10px] text-white/30 uppercase tracking-widest font-bold">Manage system-wide model packs</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="p-6 border border-white/5 bg-white/[0.02] rounded-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold uppercase tracking-widest">Luxury Pack v2</h4>
                    <span className="text-[9px] bg-gold text-dark px-2 py-0.5 font-bold rounded">Live</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                     {[...Array(4)].map((_, i) => (
                       <div key={i} className="aspect-[3/4] bg-white/5 rounded-sm"></div>
                     ))}
                  </div>
                  <button className="w-full py-2 border border-white/10 hover:border-gold hover:text-gold text-[9px] font-bold uppercase tracking-widest">Manage Pack</button>
               </div>
               
               <div className="p-6 border border-white/5 bg-white/[0.02] rounded-sm space-y-4 opacity-50">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold uppercase tracking-widest">Streetwear Collection</h4>
                    <span className="text-[9px] bg-white/10 text-white/40 px-2 py-0.5 font-bold rounded">Draft</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                     {[...Array(4)].map((_, i) => (
                       <div key={i} className="aspect-[3/4] bg-white/5 rounded-sm"></div>
                     ))}
                  </div>
                  <button className="w-full py-2 border border-white/10 text-[9px] font-bold uppercase tracking-widest cursor-not-allowed">Deploy Pack</button>
               </div>

               <button className="md:col-span-2 border-2 border-dashed border-white/5 hover:border-gold/30 hover:bg-gold/5 p-8 rounded-sm flex flex-col items-center justify-center gap-3 transition-all group">
                  <Plus className="text-white/20 group-hover:text-gold" size={32} />
                  <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-white/30 group-hover:text-gold">Create New Global Pack</span>
               </button>
            </div>
          </div>
        )}

        {activeTab === 'api' && (
          <div className="space-y-8">
            <h3 className="text-2xl flex items-center gap-3 serif italic text-gold"><Database size={20} /> API Settings</h3>
            
            <div className="grid grid-cols-1 gap-6 max-w-xl">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase tracking-widest text-gold">Gemini API Key</label>
                  <span className="text-[9px] text-white/30">Google AI Studio</span>
                </div>
                <input 
                  type="password" 
                  value={state.api.geminiKey} 
                  onChange={e => updateAPI('geminiKey', e.target.value)} 
                  placeholder="••••••••••••••••••••••••••••"
                  className="w-full font-mono"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase tracking-widest text-gold">Nano Banana API Key</label>
                  <span className="text-[9px] text-white/30">Auto-generation</span>
                </div>
                <input 
                  type="password" 
                  value={state.api.nanoBananaKey} 
                  onChange={e => updateAPI('nanoBananaKey', e.target.value)} 
                  placeholder="••••••••••••••••••••••••••••"
                  className="w-full font-mono" 
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] uppercase tracking-widest text-gold">Image Output Quality</label>
                <div className="flex gap-4">
                  {['1K', '2K', '4K'].map(q => (
                    <button 
                      key={q}
                      onClick={() => updateAPI('outputQuality', q)}
                      className={`flex-1 py-3 rounded-sm border font-bold transition-all ${
                        state.api.outputQuality === q ? 'bg-gold text-dark border-gold' : 'border-white/10 hover:border-gold/30'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <button className="bg-gradient-to-r from-gold to-gold-light text-dark py-4 rounded-sm font-bold uppercase tracking-widest mt-4 hover:brightness-110 transition-all flex items-center justify-center gap-2">
                <ShieldCheck size={20} />
                Save & Test Connection
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TabBtn({ id, icon, label, active, onClick }: { id: string, icon: any, label: string, active: string, onClick: (s: string) => void }) {
  return (
    <button 
      onClick={() => onClick(id)}
      className={`w-full flex items-center gap-4 px-6 py-4 rounded-sm transition-all duration-300 ${
        active === id ? 'bg-gold text-dark gold-glow' : 'hover:bg-white/5 text-white/60'
      }`}
    >
      {icon}
      <span className="text-sm font-medium uppercase tracking-tighter">{label}</span>
    </button>
  );
}

// --- PUBLIC TOOL COMPONENT ---
function PublicTool({ state, setView, setActiveTab, profile, setProfile, onFirstGeneration }: { 
  state: VizForgeState,
  setView: (v: 'public' | 'admin') => void,
  setActiveTab: (t: string) => void,
  profile: any,
  setProfile: (p: any) => void,
  onFirstGeneration?: () => void
}) {
  const [step, setStep] = useState(1);
  const [selectedModel, setSelectedModel] = useState<Model | null>(null);
  const [productImages, setProductImages] = useState<{ id: string, image: string, category: string }[]>([]);
  const [style, setStyle] = useState<StylePreset>(state.presets[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [prompts, setPrompts] = useState<GeneratedPrompt[]>([]);
  const [activePack, setActivePack] = useState<string>('BEACH & SWIMWEAR');
  const packs = [
    'BEACH & SWIMWEAR',
    'FASHION EDITORIAL',
    'STREETWEAR & URBAN',
    'LUXURY & GLAM',
    'WELLNESS & LIFESTYLE',
    'MY MODELS'
  ];

  const filteredModels = state.models.filter(m => {
    if (activePack === 'MY MODELS') return !m.isGlobal && m.isActive;
    return m.packName === activePack && m.isGlobal && m.isActive;
  });

  const handleProductUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      files.forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64 = reader.result as string;
          const id = Math.random().toString(36).substr(2, 9);
          setProductImages(prev => [...prev, { id, image: base64, category: "Detecting..." }]);
          
          const detected = await detectProductCategory(base64, state.api.geminiKey);
          setProductImages(prev => prev.map(p => p.id === id ? { ...p, category: detected } : p));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const [loadingStep, setLoadingStep] = useState(0);

  const generateFullPhotoshoot = async () => {
    if (!selectedModel || productImages.length === 0) return;

    if (profile && profile.credits_used >= profile.credits_limit && profile.plan === 'free') {
      alert("You've reached your free limit. Please upgrade to continue.");
      return;
    }
    
    setIsGenerating(true);
    setLoadingStep(1); // Analyzing
    
    const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

    try {
      // Phase 1: Analyzing
      await wait(1000);
      setLoadingStep(2); // Mapping
      
      // Phase 2: Mapping
      await wait(1000);
      setLoadingStep(3); // Cinematography
      
      // Phase 3: Crafting & Prompt Gen
      const promptPromise = generatePromptPack(
        state.dna, 
        selectedModel, 
        productImages, 
        style,
        state.api.geminiKey
      );
      
      const [generated] = await Promise.all([promptPromise, wait(1000)]);
      setLoadingStep(4); // Generating images
      
      const newPrompts: GeneratedPrompt[] = generated.map((p: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        productId: p.productId,
        type: p.type,
        prompt: p.prompt,
        aspect_ratio: p.aspect_ratio || "1:1",
        productImage: productImages[p.productId]?.image || productImages[0].image,
        status: 'idle'
      }));

      setPrompts(newPrompts);
      setStep(5);
      setIsGenerating(false);

      if (onFirstGeneration) onFirstGeneration();

      // Launch all generations in parallel
      const tasks = newPrompts.map(p => handleDirectGenerate(p));
      await Promise.allSettled(tasks);

    } catch (error) {
      alert("Generation failed. Check API keys and network.");
      setIsGenerating(false);
      setLoadingStep(0);
    }
  };

  const completedCount = prompts.filter(p => p.status === 'completed').length;
  const totalCount = prompts.length;

  const currentLoadingText = () => {
    switch(loadingStep) {
      case 1: return "🔍 Analyzing your product...";
      case 2: return "🎨 Mapping color palettes to locations...";
      case 3: return "📸 Crafting cinematography...";
      case 4: return "⚡ Generating your photoshoot...";
      default: return "Processing...";
    }
  };

  const handleDirectGenerate = async (promptObj: GeneratedPrompt) => {
    if (!selectedModel) return;

    setPrompts(prev => prev.map(p => p.id === promptObj.id ? { ...p, status: 'generating' } : p));

    try {
      const remoteUrl = await generateImageWithNanoBanana(
        promptObj.prompt,
        selectedModel.imageUrl,
        promptObj.productImage,
        promptObj.aspect_ratio,
        state.api.nanoBananaKey
      );

      // Fetch as blob
      const response = await fetch(remoteUrl);
      let blob = await response.blob();

      // Watermark if free tier
      if (profile?.plan === 'free') {
        try {
          const watermarkedBlob = await applyWatermark(blob, state.dna.brandName);
          blob = watermarkedBlob;
        } catch (e) {
          console.error("Watermark failed, using original:", e);
        }
      }

      // Save to Supabase
      const { data: { user } } = await supabase.auth.getUser();
      let finalUrl = remoteUrl;

      if (user) {
        const filePath = `${user.id}/${Date.now()}_${promptObj.type}.jpg`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('generated-images')
          .upload(filePath, blob, { contentType: 'image/jpeg' });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('generated-images')
          .getPublicUrl(filePath);
        
        finalUrl = publicUrl;

        await supabase.from('generations').insert({
          user_id: user.id,
          product_name: productImages[promptObj.productId]?.category || "Product",
          shoot_type: promptObj.type,
          model_used: selectedModel.name,
          prompt_used: promptObj.prompt,
          image_url: finalUrl,
          business_niche: state.dna.niche
        });

        // Increment credits
        const { data: updatedData } = await supabase.rpc('increment_credits', { user_id: user.id });
        if (updatedData && updatedData.length > 0) setProfile(updatedData[0]);
      }

      setPrompts(prev => prev.map(p => p.id === promptObj.id ? { ...p, status: 'completed', imageUrl: finalUrl } : p));
    } catch (error) {
      console.error(error);
      setPrompts(prev => prev.map(p => p.id === promptObj.id ? { ...p, status: 'error' } : p));
    }
  };

  const applyWatermark = async (blob: Blob, brandName: string): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      const url = URL.createObjectURL(blob);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject('No context');
        
        ctx.drawImage(img, 0, 0);
        
        // Watermark Style
        const fontSize = Math.floor(img.width * 0.04);
        ctx.font = `italic bold ${fontSize}px sans-serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        
        ctx.fillText(`VIZFORGE | ${brandName.toUpperCase()}`, img.width - (img.width * 0.05), img.height - (img.height * 0.05));
        
        canvas.toBlob((result) => {
          URL.revokeObjectURL(url);
          if (result) resolve(result);
          else reject('Canvas toBlob failed');
        }, 'image/jpeg', 0.9);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject('Image load failed');
      };
      img.src = url;
    });
  };

  const copyAllPrompts = () => {
    const allPrompts = prompts.map(p => `[${p.type}]\n${p.prompt}`).join('\n\n---\n\n');
    navigator.clipboard.writeText(allPrompts);
    alert("Campaign Pack copied to clipboard!");
  };

  const downloadBrief = () => {
    const brief = `VIZFORGE CAMPAIGN BRIEF\nBrand: ${state.dna.brandName}\nStyle: ${style.name}\n\n` + 
                 prompts.map(p => `SHOTT: ${p.type}\nPROMPT: ${p.prompt}\n`).join('\n');
    const blob = new Blob([brief], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.dna.brandName}-campaign-brief.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 mt-8">
      {/* INTRO */}
      <div className="text-center space-y-4">
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl serif italic text-white"
        >
          Elevate Your Product.
        </motion.h2>
        <p className="text-gold/60 tracking-[0.4em] uppercase text-[10px] font-bold">Premium AI Photoshoot Engine</p>
      </div>

      <div className="grid grid-cols-1 gap-12">
        {/* STEP 1: SELECT MODEL */}
        <section className={`space-y-6 transition-all duration-500 ${step > 1 && 'opacity-40 grayscale blur-[1px]'}`}>
          <div className="flex justify-between items-end mb-3 border-b border-white/5 pb-2">
            <h2 className="serif text-xl italic text-gold">01. Choose Cinematic Talent</h2>
            <span className="text-[10px] uppercase tracking-widest text-white/30 font-semibold">Character Lock Enabled</span>
          </div>
          
          <div className="space-y-6">
            {/* PACK TABS */}
            <div className="flex gap-1 bg-white/5 p-1 rounded-sm overflow-x-auto scrollbar-hide">
              {packs.map(pack => (
                <button 
                  key={pack}
                  onClick={() => setActivePack(pack)}
                  className={`px-4 py-2 rounded-sm text-[9px] uppercase tracking-[0.2em] font-bold transition-all whitespace-nowrap flex-1 ${activePack === pack ? 'bg-gold text-dark' : 'text-white/40 hover:text-white/70 hover:bg-white/5'}`}
                >
                  {pack}
                </button>
              ))}
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {filteredModels.map(model => (
                <button 
                  key={model.id}
                  onClick={() => { setSelectedModel(model); setStep(2); }}
                  className={`relative flex flex-col group transition-all duration-500 ${
                    selectedModel?.id === model.id ? 'ring-2 ring-gold ring-offset-4 ring-offset-dark scale-105' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-card mb-3">
                    <img 
                      src={model.thumbnailUrl || model.imageUrl} 
                      alt={model.name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity"></div>
                    
                    {selectedModel?.id === model.id && (
                      <div className="absolute inset-0 border-2 border-gold flex items-center justify-center bg-gold/10 backdrop-blur-[2px]">
                         <div className="bg-gold text-dark p-2 rounded-full shadow-xl">
                            <Check size={24} strokeWidth={3} />
                         </div>
                      </div>
                    )}

                    <div className="absolute bottom-3 left-3 right-3 flex flex-wrap gap-1">
                      {model.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="text-[7px] uppercase tracking-widest bg-dark/60 backdrop-blur-md text-white/80 px-1.5 py-0.5 rounded-full border border-white/10">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="text-left space-y-1">
                    <h3 className={`text-sm font-bold uppercase tracking-widest transition-colors ${selectedModel?.id === model.id ? 'text-gold' : 'text-white'}`}>
                      {model.name}
                    </h3>
                    <p className="text-[10px] text-white/40 font-serif italic">
                      {model.isGlobal ? 'Studio Premium Model' : 'Custom Upload'}
                    </p>
                  </div>
                </button>
              ))}

              {activePack === 'MY MODELS' && (
                <button 
                  onClick={() => { setView('admin'); setActiveTab('models'); }}
                  className="aspect-[4/5] border-2 border-dashed border-white/5 rounded-sm flex flex-col items-center justify-center gap-4 text-white/20 hover:text-gold hover:border-gold/40 hover:bg-gold/5 transition-all group"
                >
                  <div className="p-4 rounded-full border border-white/5 group-hover:border-gold/40 transition-colors">
                    <Plus size={32} />
                  </div>
                  <div className="text-center">
                    <span className="block text-[10px] uppercase tracking-[0.3em] font-bold">New Custom</span>
                    <span className="block text-[8px] opacity-50 uppercase mt-1">Character Pack</span>
                  </div>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* STEP 2: CATALOG MODE (Multi-Product) */}
        <AnimatePresence>
          {selectedModel && (
            <motion.section 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className={`space-y-6 transition-all duration-500 ${step > 2 && 'opacity-40 grayscale blur-[1px]'}`}
            >
              <div className="flex justify-between items-end mb-3 border-b border-white/5 pb-2">
                <h2 className="serif text-xl italic text-gold">02. Catalog Mode</h2>
                <span className="text-[10px] uppercase tracking-widest text-white/30 font-semibold">Multiple References Allowed</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                <div className="space-y-4">
                  <label className="h-40 border-2 border-dashed border-white/10 rounded flex flex-col items-center justify-center bg-card hover:border-gold/40 transition-colors cursor-pointer group">
                    <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center mb-2 text-white/30 group-hover:border-gold/50 group-hover:text-gold transition-all">
                      <Plus size={16} />
                    </div>
                    <span className="text-[10px] uppercase tracking-widest text-white/40">Drop 1-10 Product Images</span>
                    <span className="text-[8px] text-white/20 mt-1 uppercase">JPG/PNG/WebP</span>
                    <input type="file" className="hidden" accept="image/*" multiple onChange={handleProductUpload} />
                  </label>
                  <p className="text-[9px] text-white/30 italic">Upload all items in your campaign for consistent generation logic.</p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {productImages.map((p) => (
                    <div key={p.id} className="relative aspect-square rounded-sm overflow-hidden bg-card border border-white/10 group">
                      <img src={p.image} alt="Product" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-dark/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <button 
                          onClick={() => setProductImages(prev => prev.filter(img => img.id !== p.id))}
                          className="bg-red-500 p-1 rounded-full text-white"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 bg-gold/90 text-dark text-[7px] font-bold uppercase p-0.5 truncate text-center">
                        {p.category}
                      </div>
                    </div>
                  ))}
                  {[...Array(Math.max(0, 6 - productImages.length))].map((_, i) => (
                    <div key={`placeholder-${i}`} className="aspect-square border border-white/5 bg-white/[0.02] rounded-sm flex items-center justify-center text-white/5">
                      <ImageIcon size={16} />
                    </div>
                  ))}
                </div>
              </div>
              {productImages.length > 0 && productImages.every(p => p.category !== "Detecting...") && step < 3 && (
                <button 
                  onClick={() => setStep(3)}
                  className="w-full bg-gradient-to-r from-gold to-gold-light text-dark py-4 rounded-sm font-bold uppercase tracking-widest hover:brightness-110 transition-all serif"
                >
                  Confirm Catalog
                </button>
              )}
            </motion.section>
          )}
        </AnimatePresence>

        {/* STEP 3: CHOOSE STYLE PRESET */}
        <AnimatePresence>
          {step >= 3 && (
            <motion.section 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className={`space-y-6 transition-all duration-500 ${step > 3 && 'opacity-40 grayscale blur-[1px]'}`}
            >
              <div className="flex justify-between items-end mb-3 border-b border-white/5 pb-2">
                <h2 className="serif text-xl italic text-gold">03. Campaign Style</h2>
                <span className="text-[10px] uppercase tracking-widest text-white/30 font-semibold">Cinematography</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {state.presets.map(s => (
                  <button 
                    key={s.id}
                    onClick={() => { setStyle(s); setStep(4); }}
                    className={`p-4 text-left rounded bg-card border transition-all duration-300 flex flex-col gap-3 group ${
                      style.id === s.id ? 'border-gold gold-glow' : 'border-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className={`text-xs font-bold uppercase ${style.id === s.id ? 'text-gold' : 'text-white/80'}`}>{s.name}</div>
                      <ChevronRight size={14} className={style.id === s.id ? 'text-gold' : 'text-white/20'} />
                    </div>
                    <div className={`text-[9px] leading-relaxed uppercase tracking-widest italic ${style.id === s.id ? 'text-gold/60' : 'text-white/30'}`}>
                      {s.description}
                    </div>
                  </button>
                ))}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* STEP 4: GENERATE BUTTON */}
        <AnimatePresence>
          {step === 4 && !isGenerating && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="py-12 text-center"
            >
              <button 
                onClick={generateFullPhotoshoot}
                className="mt-auto w-full py-4 bg-gradient-to-r from-gold to-gold-light text-dark font-bold serif text-lg hover:brightness-110 transition-all uppercase tracking-widest shadow-[0_0_50px_rgba(212,175,55,0.2)]"
              >
                CREATE MY PHOTOSHOOT
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* FULL SCREEN CINEMATIC OVERLAY */}
        <AnimatePresence>
          {isGenerating && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-dark flex flex-col items-center justify-center text-center p-12 overflow-hidden"
            >
              {/* Background Accents */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-gold/5 blur-[120px] rounded-full"></div>
                <div className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] bg-gold/5 blur-[120px] rounded-full"></div>
              </div>

              <div className="relative z-10 space-y-12 max-w-2xl w-full">
                <div className="relative w-32 h-32 mx-auto">
                  <div className="absolute inset-0 border-2 border-gold/10 rounded-full"></div>
                  <div className="absolute inset-0 border-t-2 border-gold rounded-full animate-spin"></div>
                  <div className="absolute inset-4 bg-white/5 rounded-full flex items-center justify-center">
                    <Sparkles className="text-gold animate-pulse" size={40} />
                  </div>
                </div>

                <div className="space-y-4">
                  <motion.p 
                    key={loadingStep}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-4xl md:text-5xl font-serif italic text-gold leading-tight"
                  >
                    {currentLoadingText()}
                  </motion.p>
                  <div className="h-px w-24 bg-gold/30 mx-auto"></div>
                  <p className="text-[10px] text-white/30 uppercase tracking-[0.6em] font-bold">
                    VizForge Neural Engine v3.1
                  </p>
                </div>

                {/* Step Progress Dots */}
                <div className="flex gap-3 justify-center items-center">
                  {[1, 2, 3, 4].map((s) => (
                    <div 
                      key={s} 
                      className={`h-1 transition-all duration-500 rounded-full ${
                        loadingStep >= s ? 'w-8 bg-gold' : 'w-2 bg-white/10'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* OUTPUT SECTION */}
        <AnimatePresence>
          {step === 5 && (
            <motion.section 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-12 pt-12"
            >
              <div className="space-y-4 text-center">
                <h2 className="text-4xl md:text-5xl serif italic">Your Photoreal Campaign is Ready.</h2>
                
                {/* Real-time Counter */}
                <div className="flex items-center justify-center gap-6 py-2">
                  <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/10 border border-gold/20">
                    <div className={`w-2 h-2 rounded-full bg-gold ${completedCount < totalCount ? 'animate-pulse' : ''}`}></div>
                    <span className="text-[10px] text-gold font-bold uppercase tracking-widest">
                       {completedCount === totalCount ? 'Full campaign ready' : `${completedCount} / ${totalCount} Assets Rendered`}
                    </span>
                  </div>
                  {completedCount < totalCount && (
                    <span className="text-[10px] text-white/30 uppercase tracking-widest italic animate-pulse">Capturing final frames...</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {prompts.map(p => (
                  <PromptCard 
                    key={p.id} 
                    p={p} 
                    onRegenerate={() => handleDirectGenerate(p)}
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 py-8">
                <button 
                  onClick={copyAllPrompts}
                  className="flex items-center gap-2 px-8 py-4 rounded-sm border border-white/10 hover:border-gold hover:text-gold uppercase text-[10px] tracking-widest font-bold"
                >
                  <Copy size={16} /> Copy All Prompts
                </button>
                <button 
                  onClick={downloadBrief}
                  className="flex items-center gap-2 px-8 py-4 rounded-sm border border-white/10 hover:border-gold hover:text-gold uppercase text-[10px] tracking-widest font-bold"
                >
                  <Download size={16} /> Download Brief Pack
                </button>
                <button 
                  onClick={() => { setStep(1); setPrompts([]); setProductImages([]); setSelectedModel(null); }}
                  className="flex items-center gap-2 px-8 py-4 rounded-sm bg-white text-dark uppercase text-[10px] tracking-widest font-bold"
                >
                   NEW CAMPAIGN
                </button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

interface PromptCardProps {
  p: GeneratedPrompt;
  onRegenerate: () => void;
}

const PromptCard: React.FC<PromptCardProps> = ({ p, onRegenerate }) => {
  const [copied, setCopied] = useState(false);

  const downloadImage = () => {
    if (!p.imageUrl) return;
    const link = document.createElement('a');
    link.href = p.imageUrl;
    link.download = `vizforge-${p.type}-${p.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-card border border-white/5 rounded-lg overflow-hidden flex flex-col group hover:border-gold/30 transition-all">
      <div className="relative aspect-[3/4] bg-black/50 overflow-hidden">
        {p.imageUrl ? (
          <motion.img 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            src={p.imageUrl} alt="Generated" className="w-full h-full object-cover" 
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-8">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 border-2 border-gold/20 rounded-full"></div>
              <div className="absolute inset-0 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="mt-6 text-[10px] text-gold uppercase tracking-[0.4em] font-bold animate-pulse text-center leading-relaxed">
              {p.status === 'error' ? 'Generation Failed' : 'Capturing Scene...'}
            </p>
          </div>
        )}
        
        {/* Badge */}
        <div className="absolute top-4 left-4 flex gap-2">
          <span className="px-2 py-1 bg-gold text-dark text-[9px] font-bold uppercase tracking-widest">{p.type.replace('_', ' ')}</span>
          <span className="px-2 py-1 bg-dark/80 text-white/50 text-[9px] font-bold uppercase tracking-widest border border-white/10">{p.aspect_ratio}</span>
        </div>

        {/* Actions Overlay */}
        {p.imageUrl && (
          <div className="absolute inset-0 bg-dark/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
             <button onClick={downloadImage} className="w-12 h-12 bg-white text-dark rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all">
                <Download size={20} />
             </button>
             <button onClick={onRegenerate} className="w-12 h-12 bg-gold text-dark rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all">
                <RefreshCw size={20} />
             </button>
          </div>
        )}
      </div>

      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between">
           <span className="text-[10px] text-white/20 uppercase tracking-widest font-bold">System Ref: {p.id.slice(0, 8)}</span>
           {p.status === 'error' && (
             <button onClick={onRegenerate} className="text-red-500 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                <RefreshCw size={12} /> Retry
             </button>
           )}
        </div>
        
        <p className="text-[10px] leading-relaxed text-white/40 italic line-clamp-2">"{p.prompt}"</p>
        
        {p.imageUrl && (
          <button 
            onClick={downloadImage}
            className="w-full py-3 bg-white/5 border border-white/10 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-gold hover:text-dark hover:border-gold transition-all"
          >
            Download HD Image
          </button>
        )}
      </div>
    </div>
  );
};

function getStyleDesc(s: string) {
  switch(s) {
    case 'Hero Shot': return "High-impact cinematic centerpiece.";
    case 'Lifestyle': return "Product in use by model in realistic scene.";
    case 'E-commerce': return "Clean studio layout optimized for conversion.";
    case 'Social Ads': return "Trendy, punchy 9x16 social engagement shots.";
    case 'Full Pack': return "Complete sequence of 5 specialized prompts.";
    default: return "";
  }
}

interface PricingCardProps {
  name: string;
  price: string;
  limit: string;
  features: string[];
  popular?: boolean;
  onSelect: () => void;
}

const PricingCard: React.FC<PricingCardProps> = ({ name, price, limit, features, popular, onSelect }) => {
  return (
    <div className={`p-8 bg-dark-alt border ${popular ? 'border-gold shadow-[0_0_30px_rgba(201,168,76,0.15)]' : 'border-white/5'} rounded-sm flex flex-col gap-6 relative hover:scale-105 transition-all`}>
      {popular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gold text-dark text-[8px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
          Most Popular
        </div>
      )}
      <div className="space-y-1">
        <h3 className="text-xl serif italic text-white">{name}</h3>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-gold">{price}</span>
          <span className="text-[10px] text-white/30 uppercase tracking-widest">/month</span>
        </div>
      </div>
      <div className="space-y-3">
        <div className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Includes {limit} Generations</div>
        <div className="space-y-2">
          {features.map((f, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-white/60">
              <Check size={14} className="text-gold" /> {f}
            </div>
          ))}
        </div>
      </div>
      <button 
        onClick={onSelect}
        className={`w-full py-4 font-bold uppercase tracking-widest text-[10px] transition-all ${
          popular ? 'bg-gold text-dark hover:brightness-110' : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
        }`}
      >
        Select {name}
      </button>
    </div>
  );
};

function AdminAnalytics() {
  const [stats, setStats] = useState({ 
    users: 0, generations: 0 
  });
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/stats');
        const data = await response.json();
        setStats(data);
      } catch (err) {
        console.error("Failed to fetch analytics:", err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl flex items-center gap-3 serif italic text-gold"><Sparkles size={20} /> Platform Analytics</h3>
        <div className="text-[10px] bg-white/5 px-3 py-1 rounded text-white/40 font-bold uppercase tracking-widest">Real-time Stats</div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <AnalyticsCard label="Total Revenue" value="$12,450" change="+14%" />
        <AnalyticsCard label="Active Users" value={stats.users.toString()} change="+8.2%" />
        <AnalyticsCard label="Photeshoots" value={stats.generations.toString()} change="+22%" />
        <AnalyticsCard label="Credit Usage" value="92%" change="Peak" />
      </div>

      <div className="p-8 border border-white/5 bg-black/20 rounded-sm">
        <h4 className="text-xs font-bold uppercase tracking-widest mb-6 opacity-30 italic">Generation Volume (Last 30 Days)</h4>
        <div className="h-48 flex items-end gap-2">
          {[...Array(30)].map((_, i) => (
            <div key={i} className="flex-1 bg-gold/20 hover:bg-gold transition-colors rounded-t-sm" style={{ height: `${Math.random() * 100}%` }}></div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PricingView({ profile }: { profile: any }) {
  const handleUpgrade = async (planName: string) => {
    alert(`Upgrading to ${planName} plan... (Payment gateway connection coming soon)`);
  };

  return (
    <div className="space-y-12 py-12">
      <div className="text-center space-y-4">
        <h2 className="text-5xl serif italic text-gold">Choose Your Plan</h2>
        <p className="text-white/40 uppercase tracking-widest text-[10px] font-bold">Scaling Cinematic Production for any budget</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        <PricingCard 
          name="Starter"
          price="$49"
          limit="50"
          features={["Standard Quality", "Basic Models", "Email Support"]}
          onSelect={() => handleUpgrade('Starter')}
        />
        <PricingCard 
          name="Pro"
          price="$149"
          limit="300"
          popular={true}
          features={["2K Quality", "Premium Models", "Batch Generation", "Priority Support"]}
          onSelect={() => handleUpgrade('Pro')}
        />
        <PricingCard 
          name="Agency"
          price="$499"
          limit="Unlimited"
          features={["4K Quality", "All Models", "API Access", "Dedicated Manager"]}
          onSelect={() => handleUpgrade('Agency')}
        />
      </div>
    </div>
  );
}
