import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, LayoutDashboard, ShieldCheck, Zap, BrainCircuit } from 'lucide-react';
import * as animejs from 'animejs';
// @ts-ignore
const anime = animejs.default || animejs;

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const ctaPrimaryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Entrance Animation Sequence
    const tl = anime.timeline({ easing: 'spring(1, 80, 10, 0)' });
    
    // Step 1: Nav slides down
    tl.add({ targets: '.lp-nav', translateY: [-20, 0], opacity: [0, 1], duration: 600 });
    
    // Step 2: Hero label and headline staggers in
    tl.add({
      targets: '.lp-hero-word',
      translateY: [40, 0],
      opacity: [0, 1],
      delay: anime.stagger(80),
      duration: 700,
    }, '-=300');
    
    // Step 3: Body text and CTAs
    tl.add({
      targets: ['.lp-body', '.lp-ctas'],
      translateY: [20, 0],
      opacity: [0, 1],
      delay: anime.stagger(100),
      duration: 500,
    }, '-=400');
    
    // Step 4: Right hero block slides in
    tl.add({
      targets: '.lp-hero-visual',
      translateX: [40, 0],
      opacity: [0, 1],
      duration: 800,
    }, '-=600');
    
    // Step 5: Floating mini-cards stagger in
    tl.add({
      targets: '.lp-mini-card',
      translateY: [20, 0],
      opacity: [0, 1],
      scale: [0.95, 1],
      delay: anime.stagger(150),
      duration: 500,
    }, '-=400');

    // Magnetic Button Interaction (Spell #1)
    const btn = ctaPrimaryRef.current;
    if (btn) {
      const handleMouseMove = (e: MouseEvent) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        anime({ targets: btn, translateX: x * 0.15, translateY: y * 0.15, duration: 100, easing: 'linear' });
      };
      
      const handleMouseLeave = () => {
        anime({ targets: btn, translateX: 0, translateY: 0, duration: 300, easing: 'spring(1, 80, 10, 0)' });
      };

      btn.addEventListener('mousemove', handleMouseMove as any);
      btn.addEventListener('mouseleave', handleMouseLeave);
      return () => {
        btn.removeEventListener('mousemove', handleMouseMove as any);
        btn.removeEventListener('mouseleave', handleMouseLeave);
      };
    }
  }, []);

  // Hover Tilt Function for Bento Cards (Spell #4)
  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rotateX = -((e.clientY - cy) / rect.height) * 8;
    const rotateY = ((e.clientX - cx) / rect.width) * 8;
    card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
  };

  const handleCardMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    card.style.transform = 'perspective(600px) rotateX(0deg) rotateY(0deg) scale(1)';
    card.style.transition = 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)';
  };

  const handleCardMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transition = 'none'; // Re-enable instantaneous tilting during mouse move
  };

  // Scroll effect for nav
  useEffect(() => {
    const handleScroll = () => {
      const nav = document.getElementById('lp-nav-container');
      if (window.scrollY > 50) {
        nav?.classList.add('border-b', 'border-md-outline/10', 'bg-md-background/80');
      } else {
        nav?.classList.remove('border-b', 'border-md-outline/10', 'bg-md-background/80');
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-md-background text-md-on-background relative overflow-hidden font-sans">
      
      {/* Navbar - ZONE 1 */}
      <div id="lp-nav-container" className="fixed top-0 w-full z-50 transition-all duration-300 backdrop-blur-md lp-nav opacity-0">
        <nav className="flex items-center justify-between px-8 py-5 max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-display italic tracking-tight text-md-primary leading-none mt-1">Crafthaon</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <span className="text-xs font-mono uppercase tracking-[0.15em] text-md-on-surface-variant hover:text-md-primary cursor-pointer transition-colors">Platform</span>
            <span className="text-xs font-mono uppercase tracking-[0.15em] text-md-on-surface-variant hover:text-md-primary cursor-pointer transition-colors">PlanSphere AI</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/login')} className="text-sm font-medium text-md-on-surface hover:text-md-primary transition-colors">Sign In</button>
            <button onClick={() => navigate('/register')} className="bg-md-primary text-white rounded-full px-5 py-2 text-sm font-medium hover:bg-md-primary/90 transition-all active:scale-95 shadow-md shadow-md-primary/20">Get Started</button>
          </div>
        </nav>
      </div>

      <main className="max-w-7xl mx-auto px-8 pt-40 pb-24">
        
        {/* Hero Section - ZONE 2 - Editorial Split Layout */}
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-12 min-h-[500px]">
          
          {/* LEFT HALF */}
          <div className="w-full lg:w-[55%] space-y-6">
            <div className="lp-hero-word opacity-0">
              <span className="font-mono text-xs text-md-primary uppercase tracking-[0.2em] font-semibold">Academic Management OS / 2026</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-display heading-display text-md-on-background lp-hero-word opacity-0">Clarity for</h1>
            <h1 className="text-5xl md:text-7xl font-display heading-display italic text-md-tertiary lp-hero-word opacity-0">every classroom,</h1>
            <h1 className="text-5xl md:text-7xl font-display heading-display text-md-on-background lp-hero-word opacity-0">every decision.</h1>
            
            <p className="text-lg text-md-on-surface-variant max-w-sm leading-relaxed mt-6 lp-body opacity-0">
              The meticulously crafted operating system designed for schools, teachers, and admins. Experience beautiful data and effortless workflows.
            </p>
            
            <div className="flex items-center gap-4 pt-6 lp-ctas opacity-0">
              <button 
                ref={ctaPrimaryRef}
                onClick={() => navigate('/register')} 
                className="bg-md-primary text-white rounded-full h-12 px-8 font-medium shadow-lg shadow-md-primary/20 flex items-center group cta-primary"
              >
                Start for Free
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => navigate('/login')} 
                className="border border-md-outline/30 text-md-on-surface hover:bg-md-surface-variant/50 rounded-full h-12 px-8 font-medium transition-all"
              >
                View Demo
              </button>
            </div>
            
            <div className="pt-6 lp-body opacity-0">
              <p className="text-xs font-mono text-md-outline uppercase tracking-wider">Trusted by 400+ institutions</p>
            </div>
          </div>

          {/* RIGHT HALF */}
          <div className="w-full lg:w-[45%] relative lp-hero-visual opacity-0">
            <div className="relative bg-md-primary text-white rounded-[32px] p-8 min-h-[460px] grain-overlay shadow-2xl overflow-hidden flex items-center justify-center">
              
              {/* Organic bg shapes inside block */}
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-md-tertiary/40 rounded-full blur-3xl"></div>
              <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-md-secondary/30 rounded-full blur-3xl"></div>
              
              {/* Floating Mini Cards */}
              <div className="absolute top-10 left-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 shadow-xl lp-mini-card opacity-0 min-w[160px]">
                 <p className="font-mono text-sm text-white/70 uppercase tracking-widest mb-1">Enrolled</p>
                 <p className="font-mono text-3xl font-semibold text-white">1,248</p>
              </div>

              <div className="absolute top-28 right-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 shadow-xl lp-mini-card opacity-0 min-w[160px]">
                 <p className="font-mono text-sm text-white/70 uppercase tracking-widest mb-1">Attendance</p>
                 <p className="font-mono text-3xl font-semibold text-white">94.2%</p>
              </div>

              <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-5 shadow-xl lp-mini-card opacity-0 w-[240px]">
                 <p className="font-mono text-sm text-white/70 uppercase tracking-widest mb-1">Active Staff</p>
                 <div className="flex items-center justify-between">
                    <p className="font-mono text-3xl font-semibold text-white">86</p>
                    <div className="flex -space-x-2">
                       {/* Mock avatars */}
                       <div className="w-8 h-8 rounded-full bg-white/40 border border-white/20"></div>
                       <div className="w-8 h-8 rounded-full bg-white/30 border border-white/20"></div>
                       <div className="w-8 h-8 rounded-full bg-white/20 border border-white/20"></div>
                    </div>
                 </div>
              </div>

            </div>
          </div>
        </div>

        {/* Bento Grid Feature Showcase - ZONE 3 */}
        <div className="mt-32">
          <h2 className="text-3xl font-display heading-display mb-10 text-center">Engineered for focus.</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr] gap-4 auto-rows-[minmax(280px,auto)]">
            
            {/* Card A: Dashboards */}
            <div 
              className="md:col-span-1 md:row-span-2 bg-md-surface-container rounded-3xl p-8 relative overflow-hidden group cursor-default"
              onMouseMove={handleCardMouseMove} onMouseLeave={handleCardMouseLeave} onMouseEnter={handleCardMouseEnter}
            >
              <div className="absolute top-0 right-0 p-8">
                <LayoutDashboard className="w-8 h-8 text-md-primary/40" />
              </div>
              <p className="font-mono text-[10px] text-md-outline uppercase tracking-widest mb-4">Core Platform</p>
              <h3 className="font-display text-3xl mb-4 text-md-on-background">Bento Dashboards</h3>
              <p className="text-md-on-surface-variant text-sm leading-relaxed max-w-[80%]">
                Visualize attendance, performance, and key metrics through highly intuitive, floating dashboard tiles layered seamlessly onto the workspace.
              </p>

              {/* Mini mockup illustration */}
              <div className="mt-12 bg-md-background rounded-t-xl border-t border-l border-r border-md-outline/10 h-40 p-4 flex gap-2 overflow-hidden w-[120%] group-hover:-translate-y-2 transition-transform duration-500">
                 <div className="w-1/3 bg-md-surface-variant/30 rounded-lg h-full p-2 flex flex-col gap-2">
                    <div className="w-2/3 h-2 bg-md-outline/20 rounded-full"></div>
                    <div className="w-full h-8 bg-md-primary/20 rounded-md mt-auto"></div>
                 </div>
                 <div className="w-1/3 bg-md-surface-variant/30 rounded-lg h-full p-2 flex flex-col gap-2">
                    <div className="w-1/2 h-2 bg-md-outline/20 rounded-full"></div>
                    <div className="w-full h-12 bg-md-tertiary/20 rounded-md mt-auto"></div>
                 </div>
                 <div className="w-1/3 bg-md-surface-variant/30 rounded-lg h-full p-2"></div>
              </div>
            </div>
            
            {/* Card B: PlanSphere AI */}
            <div 
              className="md:col-span-2 bg-gradient-to-br from-md-tertiary/10 to-transparent border border-md-tertiary/20 rounded-3xl p-8 relative overflow-hidden group cursor-default flex flex-col justify-center"
              onMouseMove={handleCardMouseMove} onMouseLeave={handleCardMouseLeave} onMouseEnter={handleCardMouseEnter}
            >
              <div className="absolute right-8 top-1/2 -translate-y-1/2">
                <BrainCircuit className="w-24 h-24 text-md-tertiary/10" />
              </div>
              <div className="relative z-10">
                <span className="inline-block bg-md-tertiary/10 text-md-tertiary font-mono text-[10px] uppercase tracking-widest px-3 py-1 rounded-full mb-4">New Integration</span>
                <h3 className="font-display text-3xl mb-2 text-md-on-background">PlanSphere AI Timetables</h3>
                <p className="text-md-on-surface-variant text-sm leading-relaxed max-w-sm">
                  Add your courses, instructors, and classrooms — our engine resolves conflicts and outputs a perfect schedule in seconds.
                </p>
                <button 
                  onClick={() => navigate('/plansphere')}
                  className="mt-6 text-sm font-medium text-md-tertiary flex items-center hover:opacity-70 transition-opacity"
                >
                  Explore PlanSphere <ArrowRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>

            {/* Card C: Enterprise Security */}
            <div 
              className="md:col-span-1 bg-md-surface-container rounded-3xl p-8 relative overflow-hidden group cursor-default"
              onMouseMove={handleCardMouseMove} onMouseLeave={handleCardMouseLeave} onMouseEnter={handleCardMouseEnter}
            >
              <ShieldCheck className="w-8 h-8 text-md-secondary mb-8 transition-transform duration-500 group-hover:scale-110" />
              <h3 className="font-display text-2xl mb-2 text-md-on-background">Enterprise Security</h3>
              <p className="text-md-on-surface-variant text-sm leading-relaxed">
                Your administration data locked behind uncompromising security architectures.
              </p>
            </div>

            {/* Card D: Aesthetic & Agile */}
            <div 
              className="md:col-span-1 bg-md-primary text-white rounded-3xl p-8 relative overflow-hidden grain-overlay group cursor-default"
              onMouseMove={handleCardMouseMove} onMouseLeave={handleCardMouseLeave} onMouseEnter={handleCardMouseEnter}
            >
              <Zap className="w-8 h-8 text-md-primary-container mb-8 transition-transform duration-500 group-hover:rotate-12" />
              <h3 className="font-display text-2xl mb-2 text-white">Aesthetic & Agile</h3>
              <p className="text-white/80 text-sm leading-relaxed">
                Tactile pill shapes, deep typography, and organic blurs. MD3 executed perfectly.
              </p>
            </div>

          </div>
        </div>
      </main>

      {/* Footer - ZONE 4 */}
      <footer className="border-t border-md-outline/10 text-center text-sm py-12 mt-12 bg-md-background">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center opacity-60">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <span className="font-display italic text-md-on-surface-variant">Crafthaon</span>
            <span className="text-xs text-md-on-surface-variant/50">· Crafted for educators.</span>
          </div>
          <div className="flex items-center gap-6 text-xs text-md-on-surface-variant/80">
            <a href="#" className="hover:text-md-primary transition-colors">Privacy</a>
            <a href="#" className="hover:text-md-primary transition-colors">Terms</a>
            <a href="#" className="hover:text-md-primary transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
