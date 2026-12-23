import React from 'react';
import { Brain, Heart, Sparkles, Shield, Lock, Zap } from 'lucide-react';

export const Footer: React.FC<{ setCurrentTab: (tab: string) => void }> = ({ setCurrentTab }) => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand Col */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md">
                <Brain className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg text-white tracking-tight">VisionAI Pro</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Professional-grade AI image analysis powered by advanced Google Gemini Vision technology. Get deep visual insights, object detection, OCR, and smart AI chat in seconds.
            </p>
            <div className="flex items-center space-x-4 text-xs text-slate-500">
              <span className="flex items-center space-x-1">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                <span>Secure & Private</span>
              </span>
              <span className="flex items-center space-x-1">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Lightning Fast</span>
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => { setCurrentTab('home'); window.scrollTo(0, 0); }} className="hover:text-indigo-400 transition-colors">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => { setCurrentTab('analyzer'); window.scrollTo(0, 0); }} className="hover:text-indigo-400 transition-colors">
                  Image Analyzer
                </button>
              </li>
              <li>
                <button onClick={() => { setCurrentTab('dashboard'); window.scrollTo(0, 0); }} className="hover:text-indigo-400 transition-colors">
                  Dashboard & Stats
                </button>
              </li>
              <li>
                <button onClick={() => { setCurrentTab('history'); window.scrollTo(0, 0); }} className="hover:text-indigo-400 transition-colors">
                  Analysis History
                </button>
              </li>
            </ul>
          </div>

          {/* Company & Support */}
          <div>
            <h3 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase">Support & Info</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button onClick={() => { setCurrentTab('about'); window.scrollTo(0, 0); }} className="hover:text-indigo-400 transition-colors">
                  About Us
                </button>
              </li>
              <li>
                <button onClick={() => { setCurrentTab('contact'); window.scrollTo(0, 0); }} className="hover:text-indigo-400 transition-colors">
                  Contact Support
                </button>
              </li>
              <li>
                <button onClick={() => { setCurrentTab('settings'); window.scrollTo(0, 0); }} className="hover:text-indigo-400 transition-colors">
                  Settings & Data
                </button>
              </li>
            </ul>
          </div>

          {/* Security & AI Badge */}
          <div className="space-y-4">
            <h3 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase">AI Powered</h3>
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center space-x-2 text-indigo-400 text-xs font-semibold">
                <Sparkles className="w-4 h-4" />
                <span>Gemini Vision AI Engine</span>
              </div>
              <p className="text-xs text-slate-400">
                Processed securely via encrypted backend API proxy. No sensitive image data is stored permanently without user consent.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-900 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} VisionAI Pro. All rights reserved.</p>
          <p className="flex items-center space-x-1 mt-4 sm:mt-0">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>for Professional Vision Analysis</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
