import React from 'react';
import { 
  LayoutDashboard, 
  Scan, 
  History, 
  Sparkles, 
  TrendingUp, 
  Award, 
  Layers, 
  ArrowRight, 
  CheckCircle2,
  BarChart3,
  Clock
} from 'lucide-react';
import { HistoryItem } from '../types';

interface DashboardProps {
  history: HistoryItem[];
  setCurrentTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ history, setCurrentTab }) => {
  const totalAnalyzed = history.length;
  
  // Calculate average quality score
  const avgScore = totalAnalyzed > 0
    ? Math.round(history.reduce((acc, item) => acc + (item.analysis.qualityAssessment?.score || 80), 0) / totalAnalyzed)
    : 0;

  // Most common category
  const categoriesCount = history.reduce((acc: Record<string, number>, item) => {
    const cat = item.category || 'General';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  const topCategory = Object.entries(categoriesCount).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-8">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 text-xs font-semibold border border-indigo-500/20 mb-3">
              <LayoutDashboard className="w-4 h-4" />
              <span>VisionAI Pro Overview</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Professional Dashboard
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Monitor analysis statistics, recent audit reports, and category breakdowns.
            </p>
          </div>
          <button
            onClick={() => { setCurrentTab('analyzer'); window.scrollTo(0, 0); }}
            className="flex items-center space-x-2 px-5 py-3 rounded-2xl font-bold text-sm bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-xl shadow-indigo-600/25 transition-all"
          >
            <Scan className="w-4 h-4" />
            <span>New Image Analysis</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3 shadow-lg">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Scan className="w-6 h-6" />
            </div>
            <div>
              <div className="text-3xl font-extrabold text-white">{totalAnalyzed}</div>
              <div className="text-xs text-slate-400 font-medium">Total Images Analyzed</div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3 shadow-lg">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="text-3xl font-extrabold text-white">{avgScore > 0 ? `${avgScore}/100` : 'N/A'}</div>
              <div className="text-xs text-slate-400 font-medium">Average Quality Score</div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3 shadow-lg">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="text-3xl font-extrabold text-white truncate">{topCategory}</div>
              <div className="text-xs text-slate-400 font-medium">Primary Category</div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3 shadow-lg">
            <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="text-3xl font-extrabold text-white">Active</div>
              <div className="text-xs text-slate-400 font-medium">Gemini Vision Status</div>
            </div>
          </div>
        </div>

        {/* Recent Analyses & Categories Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Recent Analysis list (2 cols) */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                <Clock className="w-5 h-5 text-indigo-400" />
                <span>Recent Analyses</span>
              </h2>
              <button
                onClick={() => { setCurrentTab('history'); window.scrollTo(0, 0); }}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center space-x-1"
              >
                <span>View All History</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {history.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto text-slate-500">
                  <History className="w-8 h-8" />
                </div>
                <p className="text-slate-400 text-sm">No analysis history recorded yet.</p>
                <button
                  onClick={() => { setCurrentTab('analyzer'); window.scrollTo(0, 0); }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
                >
                  Analyze Your First Image
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {history.slice(0, 5).map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => { setCurrentTab('history'); window.scrollTo(0, 0); }}
                    className="flex items-center justify-between p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-indigo-500/50 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center space-x-4">
                      <img 
                        src={item.thumbnail} 
                        alt={item.fileName} 
                        className="w-12 h-12 rounded-xl object-cover border border-slate-800"
                      />
                      <div>
                        <h4 className="font-bold text-white text-sm group-hover:text-indigo-300 transition-colors">
                          {item.fileName}
                        </h4>
                        <p className="text-xs text-slate-400">
                          {new Date(item.timestamp).toLocaleDateString()} • {item.dimensions}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {item.category}
                      </span>
                      <span className="text-xs font-bold text-emerald-400">
                        {item.analysis.qualityAssessment?.score || 85}/100
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Categories Breakdown (1 col) */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-xl">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-purple-400" />
              <span>Category Distribution</span>
            </h2>

            {Object.keys(categoriesCount).length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-12">No category data available yet.</p>
            ) : (
              <div className="space-y-4">
                {Object.entries(categoriesCount).map(([cat, count]) => {
                  const percentage = Math.round((count / totalAnalyzed) * 100);
                  return (
                    <div key={cat} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-300 font-medium">{cat}</span>
                        <span className="text-slate-400">{count} ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                        <div 
                          className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300 space-y-2">
              <div className="font-bold flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Pro Tip</span>
              </div>
              <p className="leading-relaxed">
                Use the Image Analyzer to process diverse categories such as Landscapes, Architecture, Food, Technology, and Portraits.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
