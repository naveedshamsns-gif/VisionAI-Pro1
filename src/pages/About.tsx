import React from 'react';
import { Brain, Sparkles, Shield, Zap, CheckCircle2, Award } from 'lucide-react';

export const About: React.FC<{ setCurrentTab: (tab: string) => void }> = ({ setCurrentTab }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-16">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 text-indigo-300 text-xs font-semibold border border-indigo-500/20">
            <Brain className="w-4 h-4 text-indigo-400" />
            <span>About VisionAI Pro</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
            Redefining Visual Intelligence with AI
          </h1>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto leading-relaxed">
            VisionAI Pro is a professional-grade web application built to deliver deep, granular image analysis, OCR text extraction, and interactive visual auditing.
          </p>
        </div>

        {/* Mission Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-12 space-y-6 shadow-xl">
          <h2 className="text-2xl font-bold text-white">Our Mission</h2>
          <p className="text-slate-300 text-base leading-relaxed">
            We empower creators, developers, researchers, and enterprises with instant access to state-of-the-art multi-modal vision AI. By combining comprehensive 12-point auditing with secure local storage and report exports, VisionAI Pro simplifies visual comprehension and quality assessment.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
            <div className="flex items-center space-x-3 p-4 rounded-2xl bg-slate-950 border border-slate-800">
              <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" />
              <span className="text-sm font-medium text-slate-200">Advanced Gemini 3.5 Flash Lite Vision Engine</span>
            </div>
            <div className="flex items-center space-x-3 p-4 rounded-2xl bg-slate-950 border border-slate-800">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span className="text-sm font-medium text-slate-200">Secure Backend Proxy Architecture</span>
            </div>
            <div className="flex items-center space-x-3 p-4 rounded-2xl bg-slate-950 border border-slate-800">
              <CheckCircle2 className="w-5 h-5 text-purple-400 shrink-0" />
              <span className="text-sm font-medium text-slate-200">Interactive Image Q&A Chat</span>
            </div>
            <div className="flex items-center space-x-3 p-4 rounded-2xl bg-slate-950 border border-slate-800">
              <CheckCircle2 className="w-5 h-5 text-pink-400 shrink-0" />
              <span className="text-sm font-medium text-slate-200">PDF & TXT Report Exports</span>
            </div>
          </div>
        </div>

        {/* Technology Stack */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white text-center">Built With Modern Technologies</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold">
                R
              </div>
              <h3 className="font-bold text-white text-base">React & TypeScript</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Robust, type-safe frontend architecture ensuring snappy performance and responsive UI.
              </p>
            </div>
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold">
                E
              </div>
              <h3 className="font-bold text-white text-base">Express & Vite</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Full-stack development server with secure API routing for Gemini multimodal inference.
              </p>
            </div>
            <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold">
                G
              </div>
              <h3 className="font-bold text-white text-base">Google Gemini AI</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                State-of-the-art vision models providing detailed visual understanding and reasoning.
              </p>
            </div>
          </div>
        </div>

        {/* Call to action */}
        <div className="text-center pt-8">
          <button
            onClick={() => { setCurrentTab('analyzer'); window.scrollTo(0, 0); }}
            className="px-8 py-4 rounded-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-xl hover:scale-105 transition-all"
          >
            Start Analyzing Images Now
          </button>
        </div>

      </div>
    </div>
  );
};
