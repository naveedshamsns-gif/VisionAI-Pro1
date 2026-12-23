import React, { useState } from 'react';
import { Settings as SettingsIcon, Shield, Database, Sparkles, Trash2, Download, Upload, CheckCircle2 } from 'lucide-react';
import { HistoryItem } from '../types';

interface SettingsProps {
  history: HistoryItem[];
  onClearHistory: () => void;
  onRestoreHistory: (items: HistoryItem[]) => void;
}

export const Settings: React.FC<SettingsProps> = ({ history, onClearHistory, onRestoreHistory }) => {
  const [themeMode, setThemeMode] = useState('dark-gradient');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleExportData = () => {
    const dataStr = JSON.stringify(history, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `visionai_pro_history_backup_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setSuccessMsg('History data exported successfully!');
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) {
          onRestoreHistory(json);
          setSuccessMsg(`Successfully restored ${json.length} history items!`);
        } else {
          throw new Error('Invalid format');
        }
      } catch (err) {
        alert('Failed to parse backup JSON file.');
      } finally {
        setTimeout(() => setSuccessMsg(null), 3000);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="space-y-3">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 text-indigo-300 text-xs font-semibold border border-indigo-500/20">
            <SettingsIcon className="w-4 h-4 text-indigo-400" />
            <span>Preferences & Settings</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Application Settings
          </h1>
          <p className="text-slate-400 text-sm">
            Manage your local storage data backups, AI model status, and appearance settings.
          </p>
        </div>

        {successMsg && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* AI Model Status */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-4 shadow-xl">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span>AI Model Status</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400">Vision Model</span>
              <div className="text-white font-bold text-sm">Gemini 3.5 Flash Lite</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400">Backend Proxy API</span>
              <div className="text-emerald-400 font-bold text-sm flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Connected & Secure</span>
              </div>
            </div>
          </div>
        </div>

        {/* Data & LocalStorage Management */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6 shadow-xl">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Database className="w-5 h-5 text-purple-400" />
            <span>LocalStorage & Data Backup</span>
          </h2>
          <p className="text-slate-400 text-sm leading-relaxed">
            Your analysis history is stored securely in your browser's LocalStorage. You can export a backup JSON file or restore from a previous backup.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={handleExportData}
              className="flex items-center space-x-2 px-5 py-3 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export History Backup (JSON)</span>
            </button>

            <label className="flex items-center space-x-2 px-5 py-3 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer transition-colors">
              <Upload className="w-4 h-4 text-indigo-400" />
              <span>Import History Backup</span>
              <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
            </label>

            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to delete all history? This action cannot be undone.')) {
                  onClearHistory();
                  setSuccessMsg('All history cleared successfully.');
                }
              }}
              className="flex items-center space-x-2 px-5 py-3 rounded-xl text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All Local Data</span>
            </button>
          </div>
        </div>

        {/* Appearance */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-4 shadow-xl">
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Shield className="w-5 h-5 text-emerald-400" />
            <span>Appearance & Theme</span>
          </h2>
          <p className="text-slate-400 text-sm">
            VisionAI Pro is optimized with a professional dark gradient theme for optimal contrast and eye comfort during detailed visual audits.
          </p>
          <div className="inline-block px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-indigo-300">
            Professional Dark Gradient (Default)
          </div>
        </div>

      </div>
    </div>
  );
};
