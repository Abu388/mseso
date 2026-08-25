import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { 
  Bell, 
  Route, 
  MapPin, 
  Users, 
  MessageSquare, 
  ShieldCheck, 
  ArrowRight, 
  ChevronRight, 
  ArrowLeft, 
  Check, 
  Lock, 
  Shield, 
  Zap, 
  Radio, 
  AlertTriangle, 
  Download, 
  Navigation, 
  Compass, 
  Maximize, 
  Battery, 
  CheckSquare, 
  UserCheck, 
  Sliders, 
  FileText, 
  ListChecks, 
  Wifi, 
  RefreshCw, 
  Key, 
  Clock, 
  FileCheck, 
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import HomeNavbar from '@/components/home/HomeNavbar';
import HomeFooter from '@/components/home/HomeFooter';
import MsesoAssistantWidget from '@/components/home/MsesoAssistantWidget';
import { FEATURE_DETAILS_MAP } from '@/config/feature-details';

interface FeaturePageProps {
  params: Promise<{ slug: string }>;
}

const iconRegistry: Record<string, React.ReactNode> = {
  Bell: <Bell className="size-6 text-[#00E5D9]" />,
  Route: <Route className="size-6 text-[#00E5D9]" />,
  MapPin: <MapPin className="size-6 text-[#00E5D9]" />,
  Users: <Users className="size-6 text-[#00E5D9]" />,
  MessageSquare: <MessageSquare className="size-6 text-[#00E5D9]" />,
  ShieldCheck: <ShieldCheck className="size-6 text-[#00E5D9]" />,
  Radio: <Radio className="size-5 text-[#00E5D9]" />,
  AlertTriangle: <AlertTriangle className="size-5 text-[#00E5D9]" />,
  Zap: <Zap className="size-5 text-[#00E5D9]" />,
  Download: <Download className="size-5 text-[#00E5D9]" />,
  Navigation: <Navigation className="size-5 text-[#00E5D9]" />,
  Compass: <Compass className="size-5 text-[#00E5D9]" />,
  Maximize: <Maximize className="size-5 text-[#00E5D9]" />,
  Battery: <Battery className="size-5 text-[#00E5D9]" />,
  CheckSquare: <CheckSquare className="size-5 text-[#00E5D9]" />,
  UserCheck: <UserCheck className="size-5 text-[#00E5D9]" />,
  Sliders: <Sliders className="size-5 text-[#00E5D9]" />,
  FileText: <FileText className="size-5 text-[#00E5D9]" />,
  ListChecks: <ListChecks className="size-5 text-[#00E5D9]" />,
  Wifi: <Wifi className="size-5 text-[#00E5D9]" />,
  Lock: <Lock className="size-5 text-[#00E5D9]" />,
  RefreshCw: <RefreshCw className="size-5 text-[#00E5D9]" />,
  Shield: <Shield className="size-5 text-[#00E5D9]" />,
  Key: <Key className="size-5 text-[#00E5D9]" />,
  Clock: <Clock className="size-5 text-[#00E5D9]" />,
  FileCheck: <FileCheck className="size-5 text-[#00E5D9]" />
};

export async function generateStaticParams() {
  return Object.keys(FEATURE_DETAILS_MAP).map((slug) => ({
    slug
  }));
}

export async function generateMetadata({ params }: FeaturePageProps): Promise<Metadata> {
  const { slug } = await params;
  const feature = FEATURE_DETAILS_MAP[slug];

  if (!feature) {
    return {
      title: 'Feature Not Found | Mseso Safety Platform'
    };
  }

  return {
    title: `${feature.title} — How It Works | Mseso Safety Platform`,
    description: feature.summary
  };
}

export default async function FeatureDetailPage({ params }: FeaturePageProps) {
  const { slug } = await params;
  const feature = FEATURE_DETAILS_MAP[slug];

  if (!feature) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#FAFCFE] text-slate-900 flex flex-col font-sans selection:bg-[#00E5D9]/20">
      {/* Global Header */}
      <HomeNavbar />

      {/* Main Container */}
      <main className="flex-1">
        {/* Top Breadcrumbs Banner */}
        <section className="bg-[#0C1C45] text-white pt-8 pb-16 relative overflow-hidden border-b border-white/10">
          <div className="absolute inset-0 bg-gradient-to-r from-[#0C1C45] via-[#11265b] to-[#0C1C45] opacity-90" />
          <div className="absolute -top-24 -right-24 size-96 rounded-full bg-[#00E5D9]/10 blur-3xl" />
          
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 relative z-10 space-y-6">
            {/* Breadcrumb Navigation */}
            <nav className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <Link href="/" className="hover:text-white transition-colors">Home</Link>
              <ChevronRight className="size-3 text-slate-500" />
              <Link href="/#platform" className="hover:text-white transition-colors">Features</Link>
              <ChevronRight className="size-3 text-slate-500" />
              <span className="text-[#00E5D9] font-semibold">{feature.title}</span>
            </nav>

            {/* Hero Content */}
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-2 bg-[#00E5D9]/15 text-[#00E5D9] text-[11px] font-bold tracking-widest uppercase px-3 py-1 rounded-full border border-[#00E5D9]/30">
                <Sparkles className="size-3" />
                {feature.badge}
              </span>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
                {feature.title}
              </h1>

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed font-normal">
                {feature.tagline}
              </p>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 max-w-4xl">
              {feature.stats.map((stat, idx) => (
                <div key={idx} className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#00E5D9]">{stat.value}</div>
                  <div className="text-xs text-slate-300 font-medium uppercase tracking-wider mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Feature Overview & CTA Card Section */}
        <section className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 -mt-8 relative z-20">
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-200/80 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
                Overview & Operational Scope
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                {feature.summary}
              </p>
            </div>
            
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 flex flex-col gap-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Explore in Action
              </div>
              <Link 
                href="/demo"
                className="w-full py-3 px-4 rounded-xl bg-[#0C1C45] hover:bg-[#162a5c] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <span>Schedule Demo</span>
                <ArrowRight className="size-4 text-[#00E5D9]" />
              </Link>
              <Link 
                href={feature.dashboardUrl}
                className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] border border-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <span>Launch in Dashboard</span>
                <ChevronRight className="size-4 text-slate-500" />
              </Link>
            </div>
          </div>
        </section>

        {/* How It Works Step-by-Step Section */}
        <section className="py-16 sm:py-24 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[11px] font-bold text-[#00C2B8] tracking-widest uppercase block">
              OPERATIONAL WORKFLOW
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              How {feature.title} Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Designed for high-reliability operational response in field environments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {feature.howItWorks.map((step) => (
              <div 
                key={step.step}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative overflow-hidden group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-black text-[#00C2B8]/40 group-hover:text-[#00C2B8] transition-colors">
                      {step.step}
                    </span>
                    <span className="size-8 rounded-full bg-slate-50 border border-slate-200/60 flex items-center justify-center text-slate-400 group-hover:bg-[#00E5D9]/10 group-hover:text-[#00C2B8] transition-colors">
                      <CheckCircle2 className="size-4" />
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0F172A] tracking-tight">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Technical Capabilities Grid */}
        <section className="py-16 bg-slate-900 text-white">
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 space-y-12">
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-[#00E5D9] tracking-widest uppercase block">
                DEEP CAPABILITIES
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Core Feature Infrastructure
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {feature.capabilities.map((cap, idx) => (
                <div 
                  key={idx}
                  className="bg-slate-800/60 rounded-2xl p-6 border border-slate-700/80 flex items-start gap-4 hover:border-slate-600 transition-all"
                >
                  <div className="size-12 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
                    {iconRegistry[cap.iconName] || <Check className="size-6 text-[#00E5D9]" />}
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-white tracking-tight">{cap.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed font-normal">{cap.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Security Specs & Use Cases */}
        <section className="py-16 sm:py-24 max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* Enterprise Security Specifications */}
            <div className="space-y-6">
              <div>
                <span className="text-[11px] font-bold text-[#00C2B8] tracking-widest uppercase block">
                  TECHNICAL GUARANTEES
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight mt-1">
                  Security & Platform Specifications
                </h3>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden divide-y divide-slate-100 shadow-xs">
                {feature.securitySpecs.map((spec, idx) => (
                  <div key={idx} className="p-4 sm:p-5 flex items-center justify-between gap-4 text-xs">
                    <span className="font-semibold text-slate-700">{spec.label}</span>
                    <span className="text-slate-500 font-mono text-right">{spec.detail}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Industry Operational Scenarios */}
            <div className="space-y-6">
              <div>
                <span className="text-[11px] font-bold text-[#00C2B8] tracking-widest uppercase block">
                  FIELD APPLICATION
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight mt-1">
                  Real-World Use Cases
                </h3>
              </div>

              <div className="space-y-4">
                {feature.useCases.map((useCase, idx) => (
                  <div key={idx} className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-2">
                    <h4 className="text-sm font-bold text-[#0F172A]">{useCase.title}</h4>
                    <p className="text-xs text-slate-600 leading-relaxed">{useCase.scenario}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </section>

        {/* Feature Pagination Navigation */}
        <section className="border-t border-slate-200/80 bg-white py-8">
          <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 flex flex-col sm:flex-row items-center justify-between gap-4">
            <Link 
              href={`/features/${feature.prevSlug.slug}`}
              className="flex items-center gap-3 text-xs font-semibold text-slate-600 hover:text-[#0F172A] transition-colors group"
            >
              <ArrowLeft className="size-4 group-hover:-translate-x-1 transition-transform" />
              <div>
                <span className="text-[10px] text-slate-400 font-normal uppercase block">Previous Feature</span>
                <span>{feature.prevSlug.title}</span>
              </div>
            </Link>

            <Link 
              href={`/features/${feature.nextSlug.slug}`}
              className="flex items-center gap-3 text-xs font-semibold text-slate-600 hover:text-[#0F172A] transition-colors group text-right"
            >
              <div>
                <span className="text-[10px] text-slate-400 font-normal uppercase block">Next Feature</span>
                <span>{feature.nextSlug.title}</span>
              </div>
              <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </section>
      </main>

      {/* Floating AI Chat Assistant Widget */}
      <MsesoAssistantWidget />

      {/* Global Footer */}
      <HomeFooter />
    </div>
  );
}
