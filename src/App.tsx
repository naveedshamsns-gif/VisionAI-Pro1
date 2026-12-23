import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { Analyzer } from './pages/Analyzer';
import { Dashboard } from './pages/Dashboard';
import { History } from './pages/History';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { Settings } from './pages/Settings';
import { HistoryItem } from './types';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('home');
  
  // Uploaded image state
  const [currentImageBase64, setCurrentImageBase64] = useState<string | null>(null);
  const [currentMimeType, setCurrentMimeType] = useState<string | null>(null);
  const [currentFileName, setCurrentFileName] = useState<string | null>(null);

  // History state with LocalStorage persistence
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('visionai_pro_history');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load history from localStorage:', e);
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('visionai_pro_history', JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save history to localStorage:', e);
    }
  }, [history]);

  const handleSetUploadedImage = (base64: string | null, mimeType: string | null, fileName: string | null) => {
    setCurrentImageBase64(base64);
    setCurrentMimeType(mimeType);
    setCurrentFileName(fileName);
  };

  const handleSaveToHistory = (item: HistoryItem) => {
    setHistory((prev) => [item, ...prev]);
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  const handleRestoreHistory = (items: HistoryItem[]) => {
    setHistory(items);
  };

  const handleSelectHistoryItem = (item: HistoryItem) => {
    setCurrentImageBase64(item.thumbnail);
    setCurrentMimeType('image/jpeg');
    setCurrentFileName(item.fileName);
  };

  const handleSelectSampleImage = (base64: string, mimeType: string, title: string) => {
    setCurrentImageBase64(base64);
    setCurrentMimeType(mimeType);
    setCurrentFileName(`${title.toLowerCase().replace(/\s+/g, '_')}.jpg`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      <Navbar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        historyCount={history.length} 
      />

      <main className="flex-1">
        {currentTab === 'home' && (
          <Home 
            setCurrentTab={setCurrentTab} 
            onSelectSampleImage={handleSelectSampleImage} 
          />
        )}
        {currentTab === 'analyzer' && (
          <Analyzer 
            currentImageBase64={currentImageBase64}
            currentMimeType={currentMimeType}
            currentFileName={currentFileName}
            setUploadedImage={handleSetUploadedImage}
            onSaveToHistory={handleSaveToHistory}
          />
        )}
        {currentTab === 'dashboard' && (
          <Dashboard 
            history={history} 
            setCurrentTab={setCurrentTab} 
          />
        )}
        {currentTab === 'history' && (
          <History 
            history={history}
            onDeleteHistoryItem={handleDeleteHistoryItem}
            onClearHistory={handleClearHistory}
            onSelectHistoryItem={handleSelectHistoryItem}
            setCurrentTab={setCurrentTab}
          />
        )}
        {currentTab === 'about' && (
          <About setCurrentTab={setCurrentTab} />
        )}
        {currentTab === 'contact' && (
          <Contact />
        )}
        {currentTab === 'settings' && (
          <Settings 
            history={history}
            onClearHistory={handleClearHistory}
            onRestoreHistory={handleRestoreHistory}
          />
        )}
      </main>

      <Footer setCurrentTab={setCurrentTab} />
    </div>
  );
}
