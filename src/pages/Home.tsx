import React from 'react';
import { 
  Sparkles, 
  Scan, 
  MessageSquare, 
  History, 
  Download, 
  ShieldCheck, 
  Zap, 
  ArrowRight, 
  CheckCircle2, 
  Image as ImageIcon,
  Layers,
  Cpu,
  Eye
} from 'lucide-react';
import { SAMPLE_IMAGES, fetchSampleAsBase64 } from '../utils/sampleImages';

interface HomeProps {
  setCurrentTab: (tab: string) => void;
  onSelectSampleImage: (base64: string, mimeType: string, title: string) => void;
}

export const Home: React.FC<HomeProps> = ({ setCurrentTab, onSelectSampleImage }) => {
  const [loadingSampleId, setLoadingSampleId] = React.useState<string | null>(null);

  const handleSampleClick = async (sample: typeof SAMPLE_IMAGES[0]) => {
    try {
      setLoadingSampleId(sample.id);
      const { base64, mimeType } = await fetchSampleAsBase64(sample.url);
      onSelectSampleImage(base64, mimeType, sample.title);
      setCurrentTab('analyzer');
    } catch (err) {
      console.error('Failed to load sample image:', err);
      alert('Could not load sample image. Please try uploading your own.');
    } finally {
      setLoadingSampleId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-28 border-b border-slate-900">
        {/* Background Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-purple-600/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-6 shadow-inner">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Powered by Advanced Gemini 3.5 Flash Lite Vision AI</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6 leading-[1.1]">
            Professional AI <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
              Image Analysis & Intelligence
            </span>
          </h1>

          <p className="max-w-3xl mx-auto text-lg sm:text-xl text-slate-300 mb-10 leading-relaxed">
            Upload any image to instantly get a 12-point comprehensive AI report—including object detection, color palettes, OCR text extraction, quality scoring, background analysis, and interactive AI chat.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <button
              onClick={() => { setCurrentTab('analyzer'); window.scrollTo(0, 0); }}
              className="w-full sm:w-auto flex items-center justify-center space-x-3 px-8 py-4 rounded-2xl font-bold text-base bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white shadow-xl shadow-indigo-600/25 transition-all duration-300 hover:scale-105"
            >
              <Scan className="w-5 h-5" />
              <span>Launch Image Analyzer</span>
              <ArrowRight className="w-5 h-5 ml-1" />
            </button>
            <button
              onClick={() => { setCurrentTab('dashboard'); window.scrollTo(0, 0); }}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 px-8 py-4 rounded-2xl font-semibold text-base bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-800 transition-all duration-300"
            >
              <Layers className="w-5 h-5 text-indigo-400" />
              <span>View Dashboard</span>
            </button>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-8 border-t border-slate-900/80">
            <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800/60 backdrop-blur-sm">
              <div className="text-2xl sm:text-3xl font-extrabold text-white mb-1">12-Point</div>
              <div className="text-xs sm:text-sm text-slate-400">Comprehensive AI Audit</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800/60 backdrop-blur-sm">
              <div className="text-2xl sm:text-3xl font-extrabold text-indigo-400 mb-1">Instant</div>
              <div className="text-xs sm:text-sm text-slate-400">Multi-Modal Vision AI</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800/60 backdrop-blur-sm">
              <div className="text-2xl sm:text-3xl font-extrabold text-purple-400 mb-1">Interactive</div>
              <div className="text-xs sm:text-sm text-slate-400">AI Chat & Q&A</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800/60 backdrop-blur-sm">
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 mb-1">Exportable</div>
              <div className="text-xs sm:text-sm text-slate-400">PDF, TXT & Reports</div>
            </div>
          </div>
        </div>
      </section>

      {/* Try Sample Images Section */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center space-x-2 text-indigo-400 text-sm font-semibold mb-2">
            <Sparkles className="w-4 h-4" />
            <span>Instant Demo</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
            Test With Professional Sample Images
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-base">
            Don't have an image ready? Click any sample below to instantly load and analyze it with our Vision AI.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {SAMPLE_IMAGES.map((sample) => (
            <div
              key={sample.id}
              className="group relative bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 hover:border-indigo-500/50 transition-all duration-300 flex flex-col shadow-lg hover:shadow-indigo-500/10"
            >
              <div className="relative h-48 overflow-hidden bg-slate-950">
                <img
                  src={sample.url}
                  alt={sample.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-950/80 backdrop-blur-md text-indigo-300 border border-slate-800">
                  {sample.category}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-bold text-white text-base mb-1 group-hover:text-indigo-300 transition-colors">
                    {sample.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2">
                    {sample.description}
                  </p>
                </div>
                <button
                  onClick={() => handleSampleClick(sample)}
                  disabled={loadingSampleId === sample.id}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-colors disabled:opacity-50"
                >
                  {loadingSampleId === sample.id ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Loading Sample...</span>
                    </>
                  ) : (
                    <>
                      <Scan className="w-4 h-4" />
                      <span>Analyze This Image</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-20 bg-slate-900/50 border-t border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
              Comprehensive Vision AI Capabilities
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-base">
              Designed for professionals, creators, developers, and researchers requiring precise image analysis.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800/80 hover:border-indigo-500/30 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
                <Scan className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">12-Point Deep Analysis</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Automatic breakdown of general summary, objects, subjects, color palettes, background depth, quality score, and scene classification.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800/80 hover:border-purple-500/30 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-6 group-hover:scale-110 transition-transform">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Interactive AI Chat</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Have a conversation about your uploaded image. Ask specific questions, extract visible text via OCR, or request composition tips.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800/80 hover:border-pink-500/30 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 mb-6 group-hover:scale-110 transition-transform">
                <Download className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Professional Report Export</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Instantly download formatted analysis reports as PDF/print documents, export as text files, or copy detailed insights to your clipboard.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800/80 hover:border-emerald-500/30 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-6 group-hover:scale-110 transition-transform">
                <History className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">LocalStorage History</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                All past analyses are saved securely in your browser history with search, filtering, and quick report recall capabilities.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800/80 hover:border-amber-500/30 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-6 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Enterprise Security</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Secure backend proxying ensures your API credentials remain safe while processing high-resolution images safely and reliably.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800/80 hover:border-cyan-500/30 transition-all group">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-6 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Lightning Speed</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Optimized image compression and fast model response times deliver complete visual audits in under 3 seconds.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Bottom Section */}
      <section className="py-24 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-950/20 to-slate-950 pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 relative z-10 space-y-8">
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white">
            Ready to Analyze Your Images?
          </h2>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto">
            Experience the power of professional AI vision intelligence today. No registration required.
          </p>
          <button
            onClick={() => { setCurrentTab('analyzer'); window.scrollTo(0, 0); }}
            className="inline-flex items-center space-x-3 px-10 py-5 rounded-2xl font-bold text-lg bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:scale-105 transition-all duration-300 text-white shadow-2xl shadow-indigo-600/40"
          >
            <Sparkles className="w-6 h-6" />
            <span>Get Started Now</span>
          </button>
        </div>
      </section>
    </div>
  );
};
