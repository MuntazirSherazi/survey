
import React, { useState, useEffect } from 'react';
import { Button, Icons, Card, Badge, Accordion, BrandIcons, Switch } from './UI';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, onLogin }) => {
  const [email, setEmail] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeFeature, setActiveFeature] = useState<'builder' | 'ai' | 'logic'>('builder');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Integration Toggle Simulation
  const [integrations, setIntegrations] = useState({
      slack: true,
      sheets: false,
      notion: true,
      zapier: false,
      hubspot: false,
      google: true
  });

  const toggleIntegration = (key: keyof typeof integrations) => {
      setIntegrations(prev => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        setIsMobileMenuOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans overflow-x-hidden">
      
      {/* 1. Navbar */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-lg shadow-sm py-2' : 'bg-transparent py-4'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="w-9 h-9 bg-gradient-to-br from-brand-500 to-brand-700 rounded-lg flex items-center justify-center text-white shadow-glow">
                <Icons.Chart className="w-5 h-5"/>
              </div>
              <span className={`font-display font-bold text-xl tracking-tight transition-colors ${scrolled ? 'text-slate-900' : 'text-white'}`}>Survey Moodle</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-1">
              {['How it Works', 'Templates', 'Features', 'Pricing'].map((item) => (
                  <button 
                    key={item}
                    onClick={() => scrollToSection(item.toLowerCase().replace(/\s/g, '-'))} 
                    className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${
                        scrolled 
                        ? 'text-slate-600 hover:text-brand-600 hover:bg-slate-50' 
                        : 'text-slate-300 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {item}
                  </button>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-3">
              <Button 
                variant="ghost" 
                onClick={onLogin} 
                className={`text-sm font-semibold ${!scrolled && '!text-white hover:!bg-white/10 hover:!text-white'}`}
              >
                Log in
              </Button>
              <Button variant="glow" onClick={onGetStarted} className="px-5 py-2">Get Started</Button>
            </div>
            
            <button 
                className={`md:hidden p-2 transition-colors ${scrolled ? 'text-slate-600' : 'text-white'}`} 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
                <Icons.Menu />
            </button>
          </div>
        </div>
      </nav>

      {/* 2. Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-40 overflow-hidden bg-slate-900">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-brand-500 mix-blend-multiply filter blur-[128px] opacity-20 animate-blob"></div>
            <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-purple-500 mix-blend-multiply filter blur-[128px] opacity-20 animate-blob animation-delay-2000"></div>
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="max-w-4xl mx-auto mb-16 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-900/50 border border-brand-500/30 text-brand-300 text-xs font-semibold uppercase tracking-wider mb-8 backdrop-blur-sm">
                <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse"></span>
                v2.0 Now Available with AI
            </div>
            <h1 className="text-5xl md:text-7xl font-display font-extrabold text-white leading-[1.1] mb-8 tracking-tight">
              Build surveys that feel like <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-blue-200 to-purple-300">conversations.</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 mb-10 leading-relaxed max-w-2xl mx-auto font-light">
              Create beautiful, engaging surveys in minutes. Analyze results with Gemini AI. Secure, scalable, and delightful.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button onClick={onGetStarted} variant="glow" className="h-14 px-8 text-lg rounded-full">Start Building Free</Button>
            </div>
            
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-slate-400">
                <div className="flex items-center gap-2">
                    <div className="p-1 rounded-full bg-slate-800 text-brand-400 flex items-center justify-center"><Icons.Check className="w-3 h-3" /></div>
                    <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="p-1 rounded-full bg-slate-800 text-brand-400 flex items-center justify-center"><Icons.Check className="w-3 h-3" /></div>
                    <span>Unlimited responses on free tier</span>
                </div>
            </div>
          </div>

          {/* Hero UI Mockup */}
          <div className="relative mx-auto max-w-5xl animate-fade-in animation-delay-2000 perspective-1000 group">
            <div className="relative bg-surface-900 rounded-2xl shadow-2xl border border-slate-700/50 overflow-hidden aspect-[16/9] transform transition-transform duration-700 group-hover:rotate-x-2 shadow-brand-500/20">
                <div className="absolute top-0 w-full h-10 bg-slate-800/80 backdrop-blur-md border-b border-slate-700 flex items-center px-4 gap-2 z-10">
                    <div className="flex gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-slate-600"></div>
                        <div className="w-3 h-3 rounded-full bg-slate-600"></div>
                        <div className="w-3 h-3 rounded-full bg-slate-600"></div>
                    </div>
                </div>
                <div className="p-4 pt-14 grid grid-cols-12 gap-4 h-full bg-slate-900">
                    <div className="col-span-2 hidden md:block space-y-2">
                        {[1,2,3,4,5].map(i => <div key={i} className="h-8 w-full bg-slate-800 rounded-lg opacity-50"></div>)}
                    </div>
                    <div className="col-span-12 md:col-span-10 grid grid-rows-6 gap-4">
                        <div className="row-span-2 grid grid-cols-3 gap-4">
                            {/* Card 1: Visitors */}
                            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700 flex flex-col justify-between group/card hover:border-slate-600 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                     <div className="w-10 h-10 rounded-lg bg-brand-500/10 text-brand-400 flex items-center justify-center border border-brand-500/20">
                                        <Icons.Users className="w-5 h-5"/>
                                    </div>
                                    <span className="text-[10px] font-bold text-green-400 bg-green-400/10 px-2 py-1 rounded-full flex items-center gap-1">
                                        <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                                        12%
                                    </span>
                                </div>
                                <div>
                                    <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Active Visitors</div>
                                    <div className="text-3xl font-display font-bold text-white">1.2k</div>
                                </div>
                                <div className="mt-3 h-1.5 w-full bg-slate-700 rounded-full overflow-hidden">
                                    <div className="h-full bg-brand-500 w-3/4 rounded-full"></div>
                                </div>
                            </div>

                            {/* Card 2: Responses */}
                            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700 flex flex-col justify-between group/card hover:border-slate-600 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="w-10 h-10 rounded-lg bg-green-500/10 text-green-400 flex items-center justify-center border border-green-500/20">
                                        <Icons.Check className="w-5 h-5"/>
                                    </div>
                                    <span className="text-[10px] font-bold text-green-400 bg-green-400/10 px-2 py-1 rounded-full flex items-center gap-1">
                                        <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                                        5%
                                    </span>
                                </div>
                                <div>
                                    <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Completed</div>
                                    <div className="text-3xl font-display font-bold text-white">856</div>
                                </div>
                                <div className="mt-3 flex gap-1 h-1.5">
                                    {[1,2,3,4,5,6,7,8].map(i => <div key={i} className={`h-full flex-1 rounded-full ${i > 6 ? 'bg-slate-700' : 'bg-green-500'}`}></div>)}
                                </div>
                            </div>

                            {/* Card 3: Satisfaction */}
                            <div className="bg-slate-800 rounded-xl p-5 border border-slate-700 flex flex-col justify-between group/card hover:border-slate-600 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                     <div className="w-10 h-10 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
                                        <Icons.Sparkles className="w-5 h-5"/>
                                    </div>
                                    <span className="text-[10px] font-bold text-purple-300 bg-purple-400/10 px-2 py-1 rounded-full">
                                        Top 1%
                                    </span>
                                </div>
                                <div>
                                    <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Satisfaction</div>
                                    <div className="text-3xl font-display font-bold text-white">92%</div>
                                </div>
                                <div className="mt-3 h-8 flex items-end gap-1">
                                     {[30, 50, 40, 70, 50, 80, 60].map((h, i) => (
                                        <div key={i} className="flex-1 bg-purple-500 rounded-sm opacity-60" style={{height: `${h}%`}}></div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="row-span-4 bg-slate-800 rounded-xl border border-slate-700 p-6 flex items-end gap-2">
                            {[40, 60, 45, 70, 85, 60, 75, 50, 65, 80, 95, 70].map((h, i) => (
                                <div key={i} className="w-full bg-gradient-to-t from-brand-600 to-brand-400 rounded-t-sm opacity-80" style={{height: `${h}%`}}></div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Social Proof */}
      <section className="py-12 border-b border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-8">Trusted by data-driven teams at</p>
            <div className="flex flex-wrap justify-center gap-8 md:gap-20 opacity-40 grayscale hover:grayscale-0 transition-all duration-700">
                {['Acme Corp', 'GlobalTech', 'Nebula', 'FoxRun', 'Circle', 'Vortex'].map((name) => (
                    <span key={name} className="text-2xl font-bold font-display text-slate-800 cursor-default">{name}</span>
                ))}
            </div>
        </div>
      </section>

      {/* 4. Workflow Section */}
      <section id="how-it-works" className="py-32 bg-slate-50 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-1/2 left-0 w-full h-px bg-slate-200/50 hidden md:block"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-24">
                <Badge color="bg-brand-100 text-brand-700 mb-6">The Workflow</Badge>
                <h2 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-6">Your data journey, simplified.</h2>
                <p className="text-xl text-slate-500 max-w-2xl mx-auto">Complex data collection turned into a seamless three-step experience.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-12 relative">
                {[
                    { 
                        step: "01", 
                        title: "Create", 
                        desc: "Design with drag-and-drop or let our Gemini AI build the perfect structure for you instantly.",
                        icon: Icons.Template,
                        color: "brand"
                    },
                    { 
                        step: "02", 
                        title: "Collect", 
                        desc: "Share via unique links, QR codes, or embeds. Mobile-optimized for higher completion rates.",
                        icon: Icons.Share,
                        color: "purple"
                    },
                    { 
                        step: "03", 
                        title: "Analyze", 
                        desc: "Visualize trends with real-time charts and get AI-powered executive summaries.",
                        icon: Icons.Sparkles,
                        color: "emerald"
                    }
                ].map((item, i) => (
                    <div key={i} className="group relative">
                        {/* Connecting Line (Mobile) */}
                        {i !== 2 && <div className="absolute left-8 top-24 bottom-[-48px] w-0.5 bg-slate-200 md:hidden"></div>}
                        
                        <div className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-2 relative z-10 h-full">
                            <div className={`w-16 h-16 rounded-2xl mb-8 flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-110 duration-500 ${
                                item.color === 'brand' ? 'bg-gradient-to-br from-brand-500 to-brand-700 shadow-brand-500/30' :
                                item.color === 'purple' ? 'bg-gradient-to-br from-purple-500 to-purple-700 shadow-purple-500/30' :
                                'bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-emerald-500/30'
                            }`}>
                                <item.icon className="w-8 h-8" />
                            </div>
                            
                            <div className="absolute top-8 right-8 text-6xl font-display font-bold text-slate-50 pointer-events-none select-none -z-10 group-hover:text-slate-100 transition-colors">
                                {item.step}
                            </div>

                            <h3 className="text-2xl font-bold text-slate-900 mb-4">{item.title}</h3>
                            <p className="text-slate-500 leading-relaxed">
                                {item.desc}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </section>

      {/* 5. Templates Section */}
      <section id="templates" className="py-32 bg-white">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
                <div>
                    <h2 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-6">Don't start from scratch.</h2>
                    <p className="text-xl text-slate-500 max-w-xl">Jumpstart your data collection with our expert-designed templates for every use case.</p>
                </div>
                <Button variant="outline" className="h-12 px-8 rounded-full border-slate-300 hover:border-brand-500">View All Templates</Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-6 h-auto md:h-[600px]">
                {/* Large Featured Card */}
                <div className="col-span-1 md:col-span-2 md:row-span-2 group relative rounded-3xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-500">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-700"></div>
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
                    <div className="absolute top-0 right-0 p-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 transition-transform duration-700 group-hover:scale-150"></div>
                    
                    <div className="relative h-full p-10 flex flex-col justify-between z-10">
                        <div>
                            <span className="px-3 py-1 bg-white/20 backdrop-blur border border-white/20 rounded-full text-white text-xs font-bold uppercase tracking-wider">Featured</span>
                            <h3 className="text-3xl font-bold text-white mt-6 mb-2">Product Market Fit</h3>
                            <p className="text-blue-100 text-lg">Measure demand and fine-tune your roadmap.</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 group-hover:translate-y-0 translate-y-2 transition-transform opacity-90">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white"><Icons.Users className="w-4 h-4"/></div>
                                <div className="h-2 w-24 bg-white/20 rounded"></div>
                            </div>
                            <div className="h-2 w-full bg-white/10 rounded mb-2"></div>
                            <div className="h-2 w-2/3 bg-white/10 rounded"></div>
                        </div>
                    </div>
                </div>

                {/* Secondary Cards */}
                <div className="col-span-1 md:col-span-1 bg-surface-50 rounded-3xl p-8 border border-slate-100 hover:border-brand-200 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between">
                    <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Icons.Sparkles className="w-6 h-6"/>
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-1">Customer Success</h3>
                        <p className="text-sm text-slate-500">CSAT & NPS scores</p>
                    </div>
                </div>

                <div className="col-span-1 md:col-span-1 bg-surface-50 rounded-3xl p-8 border border-slate-100 hover:border-brand-200 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between">
                    <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Icons.Users className="w-6 h-6"/>
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-1">Employee Pulse</h3>
                        <p className="text-sm text-slate-500">Weekly check-ins</p>
                    </div>
                </div>

                {/* Wide Card */}
                <div className="col-span-1 md:col-span-2 bg-slate-900 rounded-3xl p-8 relative overflow-hidden group cursor-pointer hover:shadow-2xl transition-all">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/20 rounded-full blur-[80px] -mr-12 -mt-12 group-hover:bg-brand-500/30 transition-colors"></div>
                    <div className="relative z-10 flex items-center justify-between h-full">
                        <div>
                            <div className="w-12 h-12 bg-slate-800 text-white rounded-xl flex items-center justify-center mb-6 border border-slate-700">
                                <Icons.Template className="w-6 h-6"/>
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">Event Registration</h3>
                            <p className="text-slate-400">RSVPs, dietary needs, and more.</p>
                        </div>
                        <div className="hidden md:block">
                            <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center text-white group-hover:bg-white group-hover:text-slate-900 transition-all">
                                <Icons.ArrowRight className="w-5 h-5"/>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
         </div>
      </section>

      {/* 6. Features */}
      <section id="features" className="py-24 bg-slate-900 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-600/20 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-16">
                <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">Built for the future of forms.</h2>
                <p className="text-slate-400 text-lg">Experience the next generation of survey building tools.</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-12 items-start">
                {/* Feature Tabs */}
                <div className="lg:w-1/3 space-y-4">
                    {[
                        { id: 'builder', label: 'Visual Builder', desc: 'Drag, drop, and design in real-time.', icon: Icons.Grip },
                        { id: 'ai', label: 'AI Analysis', desc: 'Turn text responses into actionable summaries.', icon: Icons.Sparkles },
                        { id: 'logic', label: 'Smart Logic', desc: 'Create personalized paths for every user.', icon: Icons.Workflow }
                    ].map((f) => (
                        <button 
                            key={f.id}
                            onClick={() => setActiveFeature(f.id as any)}
                            className={`w-full text-left p-6 rounded-2xl transition-all duration-300 border ${
                                activeFeature === f.id 
                                ? 'bg-white/10 border-brand-500 shadow-glow' 
                                : 'bg-transparent border-transparent hover:bg-white/5 text-slate-400'
                            }`}
                        >
                            <div className="flex items-center gap-4 mb-2">
                                <div className={`p-2 rounded-lg ${activeFeature === f.id ? 'bg-brand-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                                    <f.icon className="w-6 h-6" />
                                </div>
                                <h3 className={`text-xl font-bold ${activeFeature === f.id ? 'text-white' : 'text-slate-300'}`}>{f.label}</h3>
                            </div>
                            <p className="pl-14 text-sm opacity-80">{f.desc}</p>
                        </button>
                    ))}
                </div>

                {/* Feature Preview Window */}
                <div className="lg:w-2/3 bg-slate-800 rounded-3xl border border-slate-700 shadow-2xl overflow-hidden min-h-[500px] relative">
                    <div className="absolute top-0 w-full h-12 bg-slate-900 border-b border-slate-700 flex items-center px-4 gap-2">
                         <div className="flex gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                            <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                            <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                        </div>
                        <div className="mx-auto text-xs font-mono text-slate-500">moodle-preview.app</div>
                    </div>

                    <div className="p-12 pt-20 h-full flex items-center justify-center">
                        {/* 1. Builder Visual */}
                        {activeFeature === 'builder' && (
                            <div className="relative w-full max-w-md animate-fade-in-up">
                                <div className="absolute -right-8 -top-8 bg-brand-500 text-white px-4 py-2 rounded-lg shadow-lg z-20 animate-bounce">
                                    <div className="flex items-center gap-2 text-sm font-bold"><Icons.Cursor className="w-4 h-4"/> Drag me!</div>
                                </div>
                                <div className="space-y-4">
                                    <div className="h-24 bg-slate-700 rounded-xl border-2 border-dashed border-slate-600 flex items-center justify-center text-slate-500">
                                        Drop Question Here
                                    </div>
                                    <div className="bg-white rounded-xl p-6 shadow-xl transform rotate-2 transition-transform hover:rotate-0">
                                        <div className="h-4 w-3/4 bg-slate-200 rounded mb-4"></div>
                                        <div className="space-y-2">
                                            <div className="h-10 border border-slate-200 rounded px-3 flex items-center text-slate-400 text-sm">Type answer...</div>
                                        </div>
                                    </div>
                                    <div className="bg-white rounded-xl p-6 shadow-xl opacity-50 scale-95">
                                        <div className="h-4 w-1/2 bg-slate-200 rounded mb-4"></div>
                                        <div className="flex gap-2">
                                            {[1,2,3,4,5].map(i => <div key={i} className="w-8 h-8 rounded-full bg-slate-100"></div>)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 2. AI Visual */}
                        {activeFeature === 'ai' && (
                            <div className="w-full max-w-md space-y-4 animate-fade-in">
                                <div className="flex gap-4 items-start">
                                    <div className="w-8 h-8 rounded-full bg-brand-500 flex-shrink-0 flex items-center justify-center"><Icons.Sparkles className="w-4 h-4"/></div>
                                    <div className="bg-slate-700 rounded-2xl rounded-tl-none p-4 text-sm text-slate-200 shadow-lg">
                                        <p className="mb-2">I analyzed 500 responses. Here is the summary:</p>
                                        <div className="space-y-2">
                                            <div className="h-2 bg-slate-600 rounded w-full animate-pulse"></div>
                                            <div className="h-2 bg-slate-600 rounded w-5/6 animate-pulse delay-100"></div>
                                            <div className="h-2 bg-slate-600 rounded w-4/6 animate-pulse delay-200"></div>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-slate-900 rounded-xl border border-slate-700 p-4 ml-12 shadow-inner">
                                    <div className="flex items-end gap-2 h-32 px-4 pb-2 border-b border-slate-700">
                                        {[40, 70, 45, 90, 60].map((h, i) => (
                                            <div key={i} className="flex-1 bg-brand-500 rounded-t" style={{height: `${h}%`, opacity: 0.5 + (i*0.1)}}></div>
                                        ))}
                                    </div>
                                    <div className="flex justify-between text-xs text-slate-500 mt-2">
                                        <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 3. Logic Visual */}
                        {activeFeature === 'logic' && (
                            <div className="relative w-full max-w-md h-80 animate-fade-in">
                                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                                    <path d="M150 60 C 150 120, 80 120, 80 180" stroke="#475569" strokeWidth="2" fill="none" strokeDasharray="4 4" className="animate-pulse" />
                                    <path d="M150 60 C 150 120, 320 120, 320 180" stroke="#3b82f6" strokeWidth="2" fill="none" />
                                </svg>
                                
                                <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-white text-slate-900 px-4 py-2 rounded-lg font-bold shadow-lg text-sm">
                                    Do you like pizza?
                                </div>

                                <div className="absolute top-44 left-10 bg-slate-700 text-slate-400 px-4 py-2 rounded-lg text-sm border border-slate-600">
                                    End Survey
                                </div>

                                <div className="absolute top-44 right-10 bg-brand-600 text-white px-4 py-2 rounded-lg text-sm shadow-glow font-bold">
                                    Which topping?
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
      </section>

      {/* 7. Integrations (Redesigned) */}
      <section className="py-32 bg-slate-950 text-white overflow-hidden relative border-t border-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="text-center mb-16">
                  <Badge color="bg-brand-900/50 text-brand-300 border border-brand-500/20 mb-6">Connected Ecosystem</Badge>
                  <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">Seamlessly connected.</h2>
                  <p className="text-slate-400 text-lg max-w-2xl mx-auto">Push your survey data where you need it most. Enable integrations with a single click.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Card 1: Slack */}
                  <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 hover:border-slate-700 transition-all group relative overflow-hidden">
                      <div className="flex justify-between items-start mb-6">
                          <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-white border border-slate-700">
                              <BrandIcons.Slack className="w-6 h-6"/>
                          </div>
                          <Switch checked={integrations.slack} onChange={() => toggleIntegration('slack')} />
                      </div>
                      <h3 className="text-xl font-bold mb-2 text-white group-hover:text-brand-400 transition-colors">Slack</h3>
                      <p className="text-slate-400 text-sm leading-relaxed">Get real-time notifications in your team's channels whenever a new response comes in.</p>
                  </div>

                  {/* Card 2: Google Sheets */}
                  <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 hover:border-slate-700 transition-all group relative overflow-hidden">
                      <div className="flex justify-between items-start mb-6">
                          <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-white border border-slate-700">
                              <BrandIcons.Google className="w-6 h-6"/>
                          </div>
                          <Switch checked={integrations.sheets} onChange={() => toggleIntegration('sheets')} />
                      </div>
                      <h3 className="text-xl font-bold mb-2 text-white group-hover:text-green-400 transition-colors">Google Sheets</h3>
                      <p className="text-slate-400 text-sm leading-relaxed">Auto-sync every response to a spreadsheet row for instant analysis and pivoting.</p>
                  </div>

                  {/* Card 3: Notion */}
                  <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 hover:border-slate-700 transition-all group relative overflow-hidden">
                      <div className="flex justify-between items-start mb-6">
                          <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-white border border-slate-700">
                              <BrandIcons.Notion className="w-6 h-6"/>
                          </div>
                          <Switch checked={integrations.notion} onChange={() => toggleIntegration('notion')} />
                      </div>
                      <h3 className="text-xl font-bold mb-2 text-white group-hover:text-slate-200 transition-colors">Notion</h3>
                      <p className="text-slate-400 text-sm leading-relaxed">Embed surveys directly into your docs and sync databases seamlessly.</p>
                  </div>

                  {/* Card 4: Zapier */}
                  <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 hover:border-slate-700 transition-all group relative overflow-hidden">
                      <div className="flex justify-between items-start mb-6">
                          <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-white border border-slate-700">
                              <BrandIcons.Zapier className="w-6 h-6"/>
                          </div>
                          <Switch checked={integrations.zapier} onChange={() => toggleIntegration('zapier')} />
                      </div>
                      <h3 className="text-xl font-bold mb-2 text-white group-hover:text-orange-400 transition-colors">Zapier</h3>
                      <p className="text-slate-400 text-sm leading-relaxed">Connect Survey Moodle to 5,000+ apps. The possibilities are endless.</p>
                  </div>

                  {/* Card 5: HubSpot */}
                  <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 hover:border-slate-700 transition-all group relative overflow-hidden">
                      <div className="flex justify-between items-start mb-6">
                          <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-white border border-slate-700">
                              <BrandIcons.HubSpot className="w-6 h-6"/>
                          </div>
                          <Switch checked={integrations.hubspot} onChange={() => toggleIntegration('hubspot')} />
                      </div>
                      <h3 className="text-xl font-bold mb-2 text-white group-hover:text-orange-500 transition-colors">HubSpot</h3>
                      <p className="text-slate-400 text-sm leading-relaxed">Create new contacts or update deals based on survey answers automatically.</p>
                  </div>

                   {/* Card 6: Mailchimp */}
                   <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 hover:border-slate-700 transition-all group relative overflow-hidden">
                      <div className="flex justify-between items-start mb-6">
                          <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-white border border-slate-700">
                              <Icons.Users className="w-6 h-6"/>
                          </div>
                          <div className="px-3 py-1 bg-slate-800 rounded-full text-[10px] font-bold text-slate-400 uppercase">Coming Soon</div>
                      </div>
                      <h3 className="text-xl font-bold mb-2 text-white">Mailchimp</h3>
                      <p className="text-slate-400 text-sm leading-relaxed">Segment your audience and trigger email campaigns based on feedback.</p>
                  </div>
              </div>
          </div>
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none"></div>
      </section>

      {/* 8. Pricing */}
      <section id="pricing" className="py-24 bg-surface-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
                <h2 className="text-4xl font-display font-bold text-slate-900 mb-4">Transparent Pricing</h2>
                <p className="text-slate-500 text-lg">No hidden fees. Change plans anytime.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto items-center">
                {/* Starter */}
                <div className="bg-white rounded-2xl p-8 border border-slate-200 hover:border-brand-200 transition-all">
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Starter</h3>
                    <div className="text-4xl font-bold text-slate-900 mb-6">$0</div>
                    <p className="text-slate-500 mb-8 text-sm">For individuals and hobbyists.</p>
                    <Button variant="outline" onClick={onGetStarted} className="w-full mb-8">Get Started</Button>
                    <ul className="space-y-3 text-sm text-slate-600">
                        <li className="flex gap-2"><Icons.Check className="w-5 h-5 text-brand-600"/> Unlimited Surveys</li>
                        <li className="flex gap-2"><Icons.Check className="w-5 h-5 text-brand-600"/> 100 Responses/mo</li>
                        <li className="flex gap-2"><Icons.Check className="w-5 h-5 text-brand-600"/> Basic Analytics</li>
                    </ul>
                </div>
                
                {/* Pro */}
                <div className="bg-slate-900 rounded-3xl p-8 border border-slate-800 shadow-2xl transform scale-105 relative z-10 text-white">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-brand-500 text-white px-4 py-1 rounded-full text-xs font-bold tracking-wide shadow-glow">POPULAR</div>
                    <h3 className="text-xl font-bold mb-2">Pro Team</h3>
                    <div className="text-4xl font-bold mb-6">$29<span className="text-lg text-slate-400 font-normal">/mo</span></div>
                    <p className="text-slate-400 mb-8 text-sm">For growing teams and startups.</p>
                    <Button variant="glow" onClick={onGetStarted} className="w-full mb-8">Start Free Trial</Button>
                    <ul className="space-y-3 text-sm text-slate-300">
                        <li className="flex gap-2"><Icons.Check className="w-5 h-5 text-brand-400"/> Everything in Starter</li>
                        <li className="flex gap-2"><Icons.Check className="w-5 h-5 text-brand-400"/> 10,000 Responses/mo</li>
                        <li className="flex gap-2"><Icons.Check className="w-5 h-5 text-brand-400"/> AI Analysis (Gemini)</li>
                        <li className="flex gap-2"><Icons.Check className="w-5 h-5 text-brand-400"/> Remove Branding</li>
                    </ul>
                </div>

                {/* Enterprise */}
                <div className="bg-white rounded-2xl p-8 border border-slate-200 hover:border-brand-200 transition-all">
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Business</h3>
                    <div className="text-4xl font-bold text-slate-900 mb-6">$99<span className="text-lg text-slate-400 font-normal">/mo</span></div>
                    <p className="text-slate-500 mb-8 text-sm">For large scale data collection.</p>
                    <Button variant="outline" className="w-full mb-8">Contact Sales</Button>
                    <ul className="space-y-3 text-sm text-slate-600">
                        <li className="flex gap-2"><Icons.Check className="w-5 h-5 text-brand-600"/> Unlimited Responses</li>
                        <li className="flex gap-2"><Icons.Check className="w-5 h-5 text-brand-600"/> SSO & SAML</li>
                        <li className="flex gap-2"><Icons.Check className="w-5 h-5 text-brand-600"/> Dedicated Support</li>
                    </ul>
                </div>
            </div>
        </div>
      </section>

      {/* 9. FAQ (Redesigned) */}
      <section id="faq" className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-12 gap-12 lg:gap-24">
                {/* Left Column: Heading & Support */}
                <div className="md:col-span-4 space-y-8">
                    <div>
                        <Badge color="bg-blue-50 text-brand-600 mb-4">Support</Badge>
                        <h2 className="text-4xl font-display font-bold text-slate-900 mb-4">Common Questions</h2>
                        <p className="text-slate-500 text-lg leading-relaxed">
                            Everything you need to know about Survey Moodle. Can't find the answer you're looking for?
                        </p>
                    </div>
                    
                    <div className="bg-surface-50 p-6 rounded-2xl border border-slate-100">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="flex -space-x-2">
                                <div className="w-10 h-10 rounded-full border-2 border-white bg-slate-300"></div>
                                <div className="w-10 h-10 rounded-full border-2 border-white bg-slate-400"></div>
                                <div className="w-10 h-10 rounded-full border-2 border-white bg-slate-500"></div>
                            </div>
                            <span className="font-bold text-slate-900">Talk to our team</span>
                        </div>
                        <p className="text-sm text-slate-500 mb-4">We are here to help you with any questions about plans, features, or enterprise solutions.</p>
                        <Button variant="white" className="w-full justify-between group">
                            Contact Support <Icons.Message className="w-4 h-4 text-slate-400 group-hover:text-brand-600 transition-colors" />
                        </Button>
                    </div>
                </div>

                {/* Right Column: Accordion List */}
                <div className="md:col-span-8 space-y-4">
                    {[
                        { 
                            q: "Is there a free plan available?", 
                            a: "Yes! Our Starter plan is free forever and includes unlimited surveys with up to 100 responses per month. It's perfect for students, small projects, and testing out the platform." 
                        },
                        { 
                            q: "How does the AI analysis work?", 
                            a: "We use Google's advanced Gemini models to process text responses. It identifies common themes, sentiment (positive/negative), and generates a concise executive summary so you don't have to read every single response manually." 
                        },
                        { 
                            q: "Can I export my data?", 
                            a: "Absolutely. You can export your response data to CSV, Excel, or PDF formats at any time, even on the free plan. We believe your data belongs to you." 
                        },
                        { 
                            q: "Is my data secure?", 
                            a: "Security is our top priority. All data is encrypted using TLS 1.2+ in transit and AES-256 at rest. We are GDPR compliant and do not sell your data to third parties." 
                        },
                        { 
                            q: "Can I remove the 'Powered by Survey Moodle' branding?", 
                            a: "Yes, removing our branding is available on the Pro Team plan and above. This allows you to provide a completely white-labeled experience for your respondents." 
                        }
                    ].map((item, idx) => (
                        <Accordion 
                            key={idx} 
                            title={item.q} 
                            isOpen={openFaqIndex === idx} 
                            onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                        >
                            {item.a}
                        </Accordion>
                    ))}
                </div>
            </div>
        </div>
      </section>

      {/* 10. CTA Footer */}
      <section className="py-24 relative overflow-hidden bg-brand-900">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/50 to-transparent"></div>
          
          <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
              <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">Ready to upgrade your forms?</h2>
              <p className="text-brand-100 text-lg mb-10 max-w-2xl mx-auto">Join the new standard of data collection. Better design, smarter insights.</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button variant="white" onClick={onGetStarted} className="h-14 px-10 text-lg rounded-full">Get Started Free</Button>
                  <Button variant="outline" className="h-14 px-10 text-lg rounded-full text-white border-white/20 hover:bg-white/10">Contact Sales</Button>
              </div>
          </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12 border-t border-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
              <div className="col-span-2 md:col-span-1">
                  <div className="flex items-center gap-2 mb-4 text-white">
                      <Icons.Chart className="w-6 h-6"/>
                      <span className="font-bold text-xl">Survey Moodle</span>
                  </div>
                  <p className="text-sm leading-relaxed">Making data collection beautiful, intelligent, and secure for everyone.</p>
              </div>
              <div>
                  <h4 className="text-white font-bold mb-4">Product</h4>
                  <ul className="space-y-2 text-sm">
                      <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">Integrations</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                  </ul>
              </div>
              <div>
                  <h4 className="text-white font-bold mb-4">Company</h4>
                  <ul className="space-y-2 text-sm">
                      <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                      <li><a href="#" className="hover:text-white transition-colors">Legal</a></li>
                  </ul>
              </div>
              <div>
                  <h4 className="text-white font-bold mb-4">Subscribe</h4>
                  <div className="flex gap-2">
                      <input 
                        type="email" 
                        placeholder="Enter email" 
                        className="bg-slate-900 border border-slate-800 rounded px-3 py-2 text-sm w-full focus:outline-none focus:border-brand-500 transition-colors"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      <button className="bg-brand-600 hover:bg-brand-500 text-white rounded px-3 py-2 transition-colors">
                          <Icons.ArrowRight />
                      </button>
                  </div>
              </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-slate-900 text-sm text-center md:text-left flex flex-col md:flex-row justify-between items-center">
              <div>&copy; {new Date().getFullYear()} Survey Moodle Inc.</div>
              <div className="flex gap-6 mt-4 md:mt-0">
                  <a href="#" className="hover:text-white transition-colors">Privacy</a>
                  <a href="#" className="hover:text-white transition-colors">Terms</a>
                  <a href="#" className="hover:text-white transition-colors">Cookies</a>
              </div>
          </div>
      </footer>
    </div>
  );
};
