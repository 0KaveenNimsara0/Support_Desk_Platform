import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LifeBuoy,
  Sparkles,
  ArrowRight,
  Shield,
  BookOpen,
  MessageSquare,
  Bot,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../hooks';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();

  // Interactive Live AI Demo State
  const sampleScenarios = [
    {
      id: 'scenario-1',
      title: 'Payment & Billing Inquiry',
      customerName: 'Sarah Jenkins',
      ticketTitle: 'Charged twice for monthly subscription',
      message:
        'Hi, I noticed two charges of $49 on my credit card statement this morning for the Pro plan. Can someone please check and refund the duplicate?',
      sentiment: 'Negative / Urgent',
      sentimentColor: 'bg-rose-50 text-rose-700 border-rose-200',
      matchedArticle: 'Understanding Your Bill & Duplicate Charges',
      aiReply:
        'Hello Sarah, thank you for reaching out. I have verified your account and confirmed the accidental duplicate charge of $49. A full refund has been initiated to your original payment method and will appear in 3–5 business days. Please accept our apologies for the inconvenience!',
    },
    {
      id: 'scenario-2',
      title: 'Login & Security Help',
      customerName: 'Marcus Vance',
      ticketTitle: 'Lost phone and cannot complete 2FA authentication',
      message:
        'I recently changed my phone number and lost access to my authenticator app. How can I regain access to my workspace?',
      sentiment: 'Neutral / Account Access',
      sentimentColor: 'bg-amber-50 text-amber-700 border-amber-200',
      matchedArticle: 'How to Reset Your Account Password & 2FA Recovery',
      aiReply:
        'Hi Marcus, we can help you regain access securely. We have sent a one-time identity verification link to your registered recovery email. Once verified, you can easily re-pair your authenticator app.',
    },
    {
      id: 'scenario-3',
      title: 'API & Technical Bug',
      customerName: 'Alex Rivera',
      ticketTitle: 'Webhook delivery timeout on high volume batch',
      message:
        'Our production webhook endpoint received timeout errors (HTTP 504) during our 2:00 PM batch sync. Are there rate limits or scheduled maintenance?',
      sentiment: 'Technical / Moderate',
      sentimentColor: 'bg-blue-50 text-blue-700 border-blue-200',
      matchedArticle: 'API Rate Limits, Webhook Retries & Best Practices',
      aiReply:
        'Hi Alex, thanks for the logs. Our webhooks have a standard 10-second timeout. If your endpoint takes longer during large batches, we recommend responding with HTTP 200 immediately and processing asynchronously. We also automatically retry 3 times with exponential backoff.',
    },
  ];

  const [activeScenario, setActiveScenario] = useState(sampleScenarios[0]);

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-slate-900 selection:text-white">
      {/* 1. TOP NAVBAR */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-sm">
              <LifeBuoy className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="text-base font-black tracking-wider text-slate-900 uppercase">
              SupportDesk
            </span>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-bold text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition-colors">
              Features
            </a>
            <a href="#ai-demo" className="hover:text-slate-900 transition-colors">
              AI Copilot
            </a>
            <a href="#knowledge-base" className="hover:text-slate-900 transition-colors">
              Knowledge Base
            </a>
            <a href="#workflow" className="hover:text-slate-900 transition-colors">
              Workflow
            </a>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-bold tracking-wide shadow-sm transition-all active:scale-[0.99]"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-slate-900 hover:bg-black text-white text-xs font-bold tracking-wide shadow-sm hover:shadow transition-all active:scale-[0.99]"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 overflow-hidden bg-gradient-to-b from-[#f8fbf9] via-white to-white">
        {/* Ambient subtle glow background */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-emerald-100/40 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100/80 border border-slate-200/60 text-slate-700 text-xs font-bold mb-6 shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Next-Gen Support — Powered by Groq Qwen AI</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1] mb-6">
            Instant Resolution with AI Support & Dynamic Knowledge Base
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-slate-500 font-medium max-w-2xl mx-auto mb-10 leading-relaxed">
            Resolve customer requests 3x faster with real-time sentiment analysis, automated draft replies grounded in your technical articles, and clean priority queues.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-14">
            <Link
              to={user ? '/dashboard' : '/register'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-slate-900 hover:bg-black text-white text-sm font-bold tracking-wide shadow-lg shadow-slate-900/10 hover:shadow-xl hover:shadow-slate-900/20 transition-all duration-200 active:scale-[0.99]"
            >
              <span>{user ? 'Open Dashboard' : 'Start Free Trial'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-bold shadow-2xs hover:shadow transition-all"
            >
              <UserCheck className="w-4 h-4 text-slate-400" />
              <span>Explore Demo Accounts</span>
            </Link>
          </div>

          {/* Key Metrics Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto pt-6 border-t border-slate-100 text-left">
            <div className="p-3">
              <span className="block text-2xl font-black text-slate-900">3x</span>
              <span className="text-xs text-slate-400 font-semibold">Faster First Response</span>
            </div>
            <div className="p-3">
              <span className="block text-2xl font-black text-slate-900">&lt; 15s</span>
              <span className="text-xs text-slate-400 font-semibold">AI Draft Generation</span>
            </div>
            <div className="p-3">
              <span className="block text-2xl font-black text-slate-900">100%</span>
              <span className="text-xs text-slate-400 font-semibold">Grounded in Knowledge</span>
            </div>
            <div className="p-3">
              <span className="block text-2xl font-black text-slate-900">3 Roles</span>
              <span className="text-xs text-slate-400 font-semibold">Customer, Agent, Admin</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE SIGNATURE: LIVE AI COPILOT PREVIEW */}
      <section id="ai-demo" className="py-16 sm:py-24 bg-[#fafbfa] border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-3.5 py-1 rounded-full uppercase tracking-wider">
              Interactive Preview
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-3">
              Watch the AI Copilot Analyze & Draft Replies
            </h2>
            <p className="text-sm text-slate-500 font-medium mt-2">
              Select a realistic customer ticket scenario below to see how our AI analyzes sentiment, matches your knowledge articles, and suggests accurate solutions.
            </p>
          </div>

          {/* Scenario Selector Pills */}
          <div className="flex items-center justify-center gap-2 flex-wrap mb-8">
            {sampleScenarios.map((scenario) => (
              <button
                key={scenario.id}
                type="button"
                onClick={() => setActiveScenario(scenario)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  activeScenario.id === scenario.id
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {scenario.title}
              </button>
            ))}
          </div>

          {/* The Live Interactive Showcase Card */}
          <div className="bg-white rounded-[36px] border border-slate-200/80 shadow-xl p-6 sm:p-10 max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left: Customer Ticket Input */}
            <div className="space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Customer Ticket
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${activeScenario.sentimentColor}`}
                  >
                    {activeScenario.sentiment}
                  </span>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug mb-2">
                  {activeScenario.ticketTitle}
                </h3>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  &ldquo;{activeScenario.message}&rdquo;
                </div>
              </div>

              {/* Matched Knowledge Base Article */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-100/80 flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-emerald-700 shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                    Grounded Knowledge Source
                  </span>
                  <span className="text-xs font-semibold text-emerald-950 truncate block">
                    {activeScenario.matchedArticle}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: AI Copilot Generated Reply */}
            <div className="p-6 rounded-3xl bg-slate-900 text-white flex flex-col justify-between shadow-md">
              <div>
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold tracking-wide text-white">
                      AI Generated Draft Reply
                    </span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-emerald-400 font-semibold">
                    Qwen-27B
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-normal whitespace-pre-wrap">
                  {activeScenario.aiReply}
                </p>
              </div>

              <div className="pt-5 mt-6 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Ready for 1-click agent review</span>
                <Link
                  to="/tickets"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-slate-900 font-bold hover:bg-slate-100 transition-colors"
                >
                  <span>Test in App</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. THREE PILLARS (DASHBOARD'S PASTEL CARD STYLE) */}
      <section id="features" className="py-20 sm:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-widest">
              Core Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
              Everything Needed for Modern Support Operations
            </h2>
            <p className="text-sm text-slate-500 font-medium mt-2">
              Designed from first principles with responsive layouts, instant feedback, and clean typography.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Pastel Amber - Ticket Queues */}
            <div className="bg-[#fef6e9] rounded-[36px] p-8 sm:p-10 border border-amber-200/50 flex flex-col justify-between hover:shadow-lg transition-all duration-300">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-amber-200/70 flex items-center justify-center text-amber-900 mb-6 font-bold shadow-xs">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  Unified Ticket Queue
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                  Real-time ticket tracking with status filters, priority flags, category mapping, and complete message audit trails.
                </p>
              </div>

              <div className="p-4 bg-white/70 rounded-2xl border border-amber-200/60 text-xs space-y-2">
                <div className="flex items-center justify-between font-semibold text-slate-700">
                  <span>Open Triage Queue</span>
                  <span className="text-amber-800 font-bold">Live Synced</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="h-2 flex-1 rounded-full bg-amber-400" />
                  <div className="h-2 w-16 rounded-full bg-amber-200" />
                </div>
              </div>
            </div>

            {/* Card 2: Pastel Coral - Knowledge Base */}
            <div className="bg-[#fdeeed] rounded-[36px] p-8 sm:p-10 border border-rose-200/50 flex flex-col justify-between hover:shadow-lg transition-all duration-300">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-rose-200/70 flex items-center justify-center text-rose-900 mb-6 font-bold shadow-xs">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  Living Knowledge Base
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                  Dynamic documentation with instant tag indexing. Knowledge articles directly ground the AI to prevent hallucinations.
                </p>
              </div>

              <div className="p-4 bg-white/70 rounded-2xl border border-rose-200/60 text-xs space-y-2">
                <div className="flex items-center justify-between font-semibold text-slate-700">
                  <span>Auto Tag Indexing</span>
                  <span className="text-rose-800 font-bold">RAG Ready</span>
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">
                    #billing
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">
                    #api
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold">
                    #security
                  </span>
                </div>
              </div>
            </div>

            {/* Card 3: Pastel Sage/Mint - AI Intelligence */}
            <div className="bg-[#ebf7f0] rounded-[36px] p-8 sm:p-10 border border-emerald-200/50 flex flex-col justify-between hover:shadow-lg transition-all duration-300">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-200/70 flex items-center justify-center text-emerald-900 mb-6 font-bold shadow-xs">
                  <Bot className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  AI Sentiment & Drafts
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                  Groq-powered high speed inference evaluates customer emotion, suggests priority escalation, and crafts human-like replies.
                </p>
              </div>

              <div className="p-4 bg-white/70 rounded-2xl border border-emerald-200/60 text-xs space-y-2">
                <div className="flex items-center justify-between font-semibold text-slate-700">
                  <span>Inference Latency</span>
                  <span className="text-emerald-800 font-bold">&lt; 800ms</span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-emerald-900 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Verified Safe Output</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WORKFLOW SECTION (ROLE BASED) */}
      <section id="workflow" className="py-20 sm:py-28 bg-[#fafbfa] border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold text-slate-500 uppercase tracking-widest">
              End-To-End Experience
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
              Built for Every Role in Your Organization
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1: Customer */}
            <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-xs hover:shadow-md transition-all">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full inline-block mb-4">
                Customer Persona
              </span>
              <h4 className="text-lg font-bold text-slate-900 mb-2">
                1. Effortless Ticket Creation
              </h4>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Customers submit issues with rich categories and priorities, tracking conversation updates in a real-time message thread.
              </p>
            </div>

            {/* Step 2: Support Staff */}
            <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-xs hover:shadow-md transition-all">
              <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full inline-block mb-4">
                Support Agent Persona
              </span>
              <h4 className="text-lg font-bold text-slate-900 mb-2">
                2. AI Assisted Resolution
              </h4>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Agents review AI sentiment insights and insert contextual draft replies with a single click, cutting handling time by 70%.
              </p>
            </div>

            {/* Step 3: Admin */}
            <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-xs hover:shadow-md transition-all">
              <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full inline-block mb-4">
                Admin Persona
              </span>
              <h4 className="text-lg font-bold text-slate-900 mb-2">
                3. Total Knowledge Governance
              </h4>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Admins publish, edit and categorize documentation articles that continuously enhance AI training and accuracy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SECURITY & ARCHITECTURE CALLOUT */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-900 rounded-[36px] p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
            <div className="space-y-3 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-emerald-400 text-xs font-bold">
                <Shield className="w-3.5 h-3.5" />
                <span>Enterprise Security Ready</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                HttpOnly JWT, RBAC & PostgreSQL Architecture
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Built with FastAPI and strict cookie-based auth protecting against XSS and CSRF. Clean layered service-repository backend pattern.
              </p>
            </div>

            <Link
              to="/register"
              className="px-6 py-3.5 rounded-full bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold tracking-wide shadow-md transition-all active:scale-[0.99] shrink-0"
            >
              Create Account Now
            </Link>
          </div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="py-12 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-slate-900 flex items-center justify-center text-white">
              <LifeBuoy className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <span className="font-bold text-slate-800">SupportDesk Platform</span>
            <span>&copy; {new Date().getFullYear()} All rights reserved.</span>
          </div>

          <div className="flex items-center gap-6 font-semibold">
            <Link to="/login" className="hover:text-slate-900 transition-colors">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-slate-900 transition-colors">
              Register
            </Link>
            <a href="#features" className="hover:text-slate-900 transition-colors">
              Features
            </a>
            <div className="flex items-center gap-1 text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>All Systems Operational</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
