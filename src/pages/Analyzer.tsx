import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  Scan, 
  Sparkles, 
  Trash2, 
  RefreshCw, 
  FileText, 
  Download, 
  Copy, 
  Check, 
  Share2, 
  MessageSquare, 
  Image as ImageIcon, 
  Maximize2, 
  Palette, 
  ShieldCheck, 
  HelpCircle, 
  Send, 
  Layers, 
  Eye, 
  CheckCircle,
  AlertCircle,
  Brain
} from 'lucide-react';
import { AnalysisData, HistoryItem, ChatMessage } from '../types';

interface AnalyzerProps {
  currentImageBase64: string | null;
  currentMimeType: string | null;
  currentFileName: string | null;
  setUploadedImage: (base64: string | null, mimeType: string | null, fileName: string | null) => void;
  onSaveToHistory: (item: HistoryItem) => void;
}

export const Analyzer: React.FC<AnalyzerProps> = ({
  currentImageBase64,
  currentMimeType,
  currentFileName,
  setUploadedImage,
  onSaveToHistory
}) => {
  const [imageDimensions, setImageDimensions] = useState<string>('Analyzing dimensions...');
  const [fileSizeStr, setFileSizeStr] = useState<string>('Unknown size');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisProgress, setAnalysisProgress] = useState<number>(0);
  const [analysisStatusText, setAnalysisStatusText] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  // Prompt Generator state
  const [editablePrompt, setEditablePrompt] = useState<string>('');
  const [editableNegativePrompt, setEditableNegativePrompt] = useState<string>('');
  const [promptCopied, setPromptCopied] = useState<boolean>(false);
  const [negativePromptCopied, setNegativePromptCopied] = useState<boolean>(false);
  const [isRegeneratingPrompt, setIsRegeneratingPrompt] = useState<boolean>(false);

  useEffect(() => {
    if (analysisResult?.promptData) {
      setEditablePrompt(analysisResult.promptData.generatedPrompt || '');
      setEditableNegativePrompt(analysisResult.promptData.negativePrompt || '');
    }
  }, [analysisResult]);

  // Chat state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isChatting, setIsChatting] = useState<boolean>(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // When image changes, calculate dimensions and file size
  useEffect(() => {
    if (currentImageBase64) {
      // Calculate file size approximately from base64
      const base64Len = currentImageBase64.length - (currentImageBase64.indexOf(',') + 1);
      const sizeBytes = (base64Len * 3) / 4;
      if (sizeBytes > 1024 * 1024) {
        setFileSizeStr((sizeBytes / (1024 * 1024)).toFixed(2) + ' MB');
      } else {
        setFileSizeStr((sizeBytes / 1024).toFixed(1) + ' KB');
      }

      // Calculate dimensions
      const img = new Image();
      img.onload = () => {
        setImageDimensions(`${img.naturalWidth} × ${img.naturalHeight} px`);
      };
      img.src = currentImageBase64;
    }
  }, [currentImageBase64]);

  // Scroll chat to bottom
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setErrorMsg('Please upload a valid JPG, PNG, or WEBP image file.');
      return;
    }

    // Validate size (max 20MB)
    if (file.size > 20 * 1024 * 1024) {
      setErrorMsg('Image file size exceeds 20MB limit.');
      return;
    }

    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setUploadedImage(result, file.type, file.name);
      setAnalysisResult(null);
      setChatMessages([]);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setErrorMsg('Please drop a valid JPG, PNG, or WEBP image.');
      return;
    }
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setUploadedImage(result, file.type, file.name);
      setAnalysisResult(null);
      setChatMessages([]);
    };
    reader.readAsDataURL(file);
  };

  const prepareApiImagePayload = async (
    dataUrl: string,
    mimeType: string | null
  ): Promise<{ imageBase64: string; mimeType: string }> => {
    const normalizedMime = mimeType === 'image/jpg' ? 'image/jpeg' : (mimeType || 'image/jpeg');
    // Keep small images (< 2.5MB base64 payload) untouched to preserve original quality
    if (dataUrl.length <= 2.5 * 1024 * 1024) {
      return { imageBase64: dataUrl, mimeType: normalizedMime };
    }

    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const MAX_DIM = 1600;
        let { naturalWidth: width, naturalHeight: height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          const scale = Math.min(MAX_DIM / width, MAX_DIM / height);
          width = Math.max(1, Math.round(width * scale));
          height = Math.max(1, Math.round(height * scale));
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ imageBase64: dataUrl, mimeType: normalizedMime });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.85);
        resolve({ imageBase64: compressed, mimeType: 'image/jpeg' });
      };
      img.onerror = () => resolve({ imageBase64: dataUrl, mimeType: normalizedMime });
      img.src = dataUrl;
    });
  };

  const handleRunAnalysis = async () => {
    if (!currentImageBase64) return;

    setIsAnalyzing(true);
    setAnalysisProgress(15);
    setAnalysisStatusText('Preprocessing image and encoding multi-modal tensor...');
    setErrorMsg(null);

    let progressInterval: ReturnType<typeof setInterval> | null = null;
    try {
      progressInterval = setInterval(() => {
        setAnalysisProgress((prev) => {
          if (prev >= 85) return prev;
          return prev + 15;
        });
      }, 400);

      setAnalysisStatusText('Running Gemini Vision AI 12-point comprehensive audit...');

      const apiPayload = await prepareApiImagePayload(currentImageBase64, currentMimeType);
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiPayload),
      });

      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      setAnalysisProgress(95);
      setAnalysisStatusText('Finalizing visual observations and formatting report...');

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const text = await response.text();
        if (text.trim().startsWith('<')) {
          throw new Error('Server returned an HTML error page instead of JSON. Please check server configuration.');
        }
        throw new Error(`Unexpected server response (${response.status}): ${text.slice(0, 100)}`);
      }

      const json = await response.json();
      if (!response.ok || !json.success) {
        throw new Error(json.error || 'Failed to analyze image');
      }

      setAnalysisProgress(100);
      setAnalysisResult(json.data);

      // Save to history
      const historyItem: HistoryItem = {
        id: 'hist_' + Date.now(),
        timestamp: Date.now(),
        fileName: currentFileName || 'Uploaded Image',
        fileSize: fileSizeStr,
        dimensions: imageDimensions,
        thumbnail: currentImageBase64,
        category: json.data.categoryClassification || 'General',
        analysis: json.data,
      };
      onSaveToHistory(historyItem);

      // Add welcoming chat message
      setChatMessages([
        {
          id: 'msg_1',
          sender: 'ai',
          text: `Hello! I have completed analyzing "${currentFileName || 'your image'}". Feel free to ask me any questions about objects, background, text, or quality!`,
          timestamp: Date.now(),
        },
      ]);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'An error occurred during AI analysis. Please check your connection or API configuration.');
    } finally {
      if (progressInterval) {
        clearInterval(progressInterval);
      }
      setIsAnalyzing(false);
    }
  };

  const handleSendChat = async (questionText?: string) => {
    const q = questionText || chatInput;
    if (!q.trim() || !currentImageBase64) return;

    const userMsg: ChatMessage = {
      id: 'msg_' + Date.now(),
      sender: 'user',
      text: q,
      timestamp: Date.now(),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    if (!questionText) setChatInput('');
    setIsChatting(true);

    try {
      const apiPayload = await prepareApiImagePayload(currentImageBase64, currentMimeType);
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...apiPayload,
          question: q,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(`Unexpected server response (${response.status})`);
      }

      const json = await response.json();
      if (!response.ok || !json.success) {
        throw new Error(json.error || 'Failed to get chat response');
      }

      const aiMsg: ChatMessage = {
        id: 'msg_ai_' + Date.now(),
        sender: 'ai',
        text: json.answer,
        timestamp: Date.now(),
      };
      setChatMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      const errorMsgItem: ChatMessage = {
        id: 'msg_err_' + Date.now(),
        sender: 'ai',
        text: err?.message || 'Sorry, I encountered an error answering your question. Please try again.',
        timestamp: Date.now(),
      };
      setChatMessages((prev) => [...prev, errorMsgItem]);
    } finally {
      setIsChatting(false);
    }
  };

  const handleCopyReport = () => {
    if (!analysisResult) return;
    const reportText = `--- VISIONAI PRO ANALYSIS REPORT ---
File: ${currentFileName}
Dimensions: ${imageDimensions}
Category: ${analysisResult.categoryClassification}

1. General Description:
${analysisResult.generalDescription}

2. Objects Detected:
${analysisResult.objectsDetection.join(', ')}

3. People & Subject:
${analysisResult.peopleAndSubject}

4. Colors & Combination:
${analysisResult.colorsAndCombination.description} (Dominant: ${analysisResult.colorsAndCombination.dominantColors.join(', ')})

5. Background Analysis:
${analysisResult.backgroundAnalysis}

6. Quality Assessment:
Score: ${analysisResult.qualityAssessment.score}/100
Clarity: ${analysisResult.qualityAssessment.clarity}
Lighting: ${analysisResult.qualityAssessment.lighting}
Composition: ${analysisResult.qualityAssessment.composition}

7. Text Detection (OCR):
${analysisResult.textDetection}

8. Scene & Environment:
${analysisResult.sceneAndEnvironment}

9. Visual Observations:
${analysisResult.detailedObservations.map((o, i) => `- ${o}`).join('\n')}

10. Improvement Suggestions:
${analysisResult.improvementSuggestions.map((s, i) => `- ${s}`).join('\n')}
`;

    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleDownloadTxt = () => {
    if (!analysisResult) return;
    const reportText = `=== VISIONAI PRO ANALYSIS REPORT ===
File Name: ${currentFileName}
Resolution: ${imageDimensions}
File Size: ${fileSizeStr}
Category: ${analysisResult.categoryClassification}
Date: ${new Date().toLocaleString()}

--------------------------------------------------
1. GENERAL DESCRIPTION:
${analysisResult.generalDescription}

2. OBJECTS DETECTED:
${analysisResult.objectsDetection.join(', ')}

3. PEOPLE & SUBJECT IDENTIFICATION:
${analysisResult.peopleAndSubject}

4. COLORS & COMBINATION:
${analysisResult.colorsAndCombination.description}
Dominant Colors: ${analysisResult.colorsAndCombination.dominantColors.join(', ')}

5. BACKGROUND ANALYSIS:
${analysisResult.backgroundAnalysis}

6. QUALITY ASSESSMENT:
Score: ${analysisResult.qualityAssessment.score}/100
Clarity: ${analysisResult.qualityAssessment.clarity}
Lighting: ${analysisResult.qualityAssessment.lighting}
Composition: ${analysisResult.qualityAssessment.composition}

7. RESOLUTION & DIMENSIONS:
${imageDimensions} (${analysisResult.resolutionAndDimensions})

8. TEXT DETECTION (OCR):
${analysisResult.textDetection}

9. SCENE & ENVIRONMENT:
${analysisResult.sceneAndEnvironment}

10. DETAILED VISUAL OBSERVATIONS:
${analysisResult.detailedObservations.map((o, i) => `${i + 1}. ${o}`).join('\n')}

11. IMPROVEMENT SUGGESTIONS:
${analysisResult.improvementSuggestions.map((s, i) => `${i + 1}. ${s}`).join('\n')}
==================================================
Generated by VisionAI Pro Analyzer
`;

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentFileName ? currentFileName.replace(/\.[^/.]+$/, '') : 'image'}_analysis_report.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(editablePrompt);
    setPromptCopied(true);
    setTimeout(() => setPromptCopied(false), 3000);
  };

  const handleCopyNegativePrompt = () => {
    navigator.clipboard.writeText(editableNegativePrompt);
    setNegativePromptCopied(true);
    setTimeout(() => setNegativePromptCopied(false), 3000);
  };

  const handleDownloadPromptTxt = () => {
    if (!analysisResult?.promptData) return;
    const content = `=== AI IMAGE GENERATION PROMPT PACKAGE ===
File Name: ${currentFileName || 'Image'}
Generated: ${new Date().toLocaleString()}

[PROMPT]
${editablePrompt}

[NEGATIVE PROMPT]
${editableNegativePrompt}

[ATTRIBUTES]
- Image Style: ${analysisResult.promptData.imageStyle}
- Lighting: ${analysisResult.promptData.lightingDescription}
- Camera & Composition: ${analysisResult.promptData.cameraAndComposition}
- Aspect Ratio: ${analysisResult.promptData.aspectRatio}
==========================================`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${currentFileName ? currentFileName.replace(/\.[^/.]+$/, '') : 'image'}_ai_prompt.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleRegeneratePrompt = async (variant: string = 'default') => {
    if (!currentImageBase64) return;
    setIsRegeneratingPrompt(true);
    setErrorMsg(null);
    try {
      const apiPayload = await prepareApiImagePayload(currentImageBase64, currentMimeType);
      const response = await fetch('/api/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...apiPayload,
          styleVariant: variant,
        }),
      });
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(`Unexpected server response (${response.status}): Please check deployment API configuration.`);
      }
      const json = await response.json();
      if (!response.ok || !json.success) {
        throw new Error(json.error || 'Failed to regenerate prompt');
      }
      if (analysisResult) {
        const updated = {
          ...analysisResult,
          promptData: json.promptData,
        };
        setAnalysisResult(updated);
        setEditablePrompt(json.promptData.generatedPrompt);
        setEditableNegativePrompt(json.promptData.negativePrompt);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to regenerate prompt.');
    } finally {
      setIsRegeneratingPrompt(false);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 text-xs font-semibold border border-indigo-500/20">
            <Scan className="w-4 h-4" />
            <span>VisionAI Pro Workspace</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            AI Image Analyzer & Auditor
          </h1>
          <p className="text-slate-400 text-base">
            Upload any photo, inspect granular metadata, run a 12-point AI audit, and chat with AI about the image content.
          </p>
        </div>

        {/* Upload & Preview Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Upload Dropzone & Image Preview */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-white flex items-center space-x-2">
                  <ImageIcon className="w-5 h-5 text-indigo-400" />
                  <span>Image Source</span>
                </h2>
                {currentImageBase64 && (
                  <button
                    onClick={() => {
                      setUploadedImage(null, null, null);
                      setAnalysisResult(null);
                      setChatMessages([]);
                    }}
                    className="flex items-center space-x-1.5 text-xs text-rose-400 hover:text-rose-300 bg-rose-500/10 px-3 py-1.5 rounded-xl border border-rose-500/20 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove Image</span>
                  </button>
                )}
              </div>

              {!currentImageBase64 ? (
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-700 hover:border-indigo-500/80 rounded-2xl p-8 text-center cursor-pointer bg-slate-950/50 hover:bg-slate-900/50 transition-all duration-300 group"
                >
                  <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="w-8 h-8 text-indigo-400" />
                  </div>
                  <h3 className="text-white font-bold text-base mb-1">
                    Click to upload or drag & drop
                  </h3>
                  <p className="text-xs text-slate-400 mb-4">
                    Supports JPG, JPEG, PNG, WEBP (Max 20MB)
                  </p>
                  <button className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-colors">
                    Browse Files
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 max-h-[360px] flex items-center justify-center group">
                    <img
                      src={currentImageBase64}
                      alt="Uploaded preview"
                      className="max-h-[350px] w-auto object-contain"
                    />
                    <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 rounded-xl bg-slate-900/90 text-white text-xs font-semibold border border-slate-700 shadow-lg flex items-center space-x-2"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Replace Image</span>
                      </button>
                    </div>
                  </div>

                  {/* Image Metadata Box */}
                  <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">File Name:</span>
                      <span className="text-white font-medium truncate max-w-[200px]">{currentFileName || 'Uploaded Image'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Dimensions:</span>
                      <span className="text-indigo-400 font-mono font-semibold">{imageDimensions}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">File Size:</span>
                      <span className="text-slate-300 font-mono">{fileSizeStr}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Format:</span>
                      <span className="text-slate-300 uppercase">{currentMimeType?.split('/')[1] || 'IMAGE'}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleRunAnalysis}
                    disabled={isAnalyzing}
                    className="w-full flex items-center justify-center space-x-2 py-4 rounded-2xl font-bold text-sm bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white shadow-xl shadow-indigo-600/30 transition-all duration-300 disabled:opacity-50"
                  >
                    {isAnalyzing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Analyzing with AI ({analysisProgress}%)</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        <span>Analyze Image with AI</span>
                      </>
                    )}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
              )}

              {errorMsg && (
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>

            {/* Analysis Progress Loading State */}
            {isAnalyzing && (
              <div className="bg-slate-900 border border-indigo-500/30 rounded-3xl p-6 shadow-xl space-y-4 animate-pulse">
                <div className="flex justify-between text-xs text-indigo-300 font-semibold">
                  <span>AI Vision Processing</span>
                  <span>{analysisProgress}%</span>
                </div>
                <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-indigo-500 to-pink-500 h-full transition-all duration-300"
                    style={{ width: `${analysisProgress}%` }}
                  />
                </div>
                <p className="text-xs text-slate-400 text-center">{analysisStatusText}</p>
              </div>
            )}
          </div>

          {/* Right Column: Analysis Results or Empty State */}
          <div className="lg:col-span-7 space-y-6">
            {!analysisResult ? (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center flex flex-col items-center justify-center space-y-6 min-h-[500px]">
                <div className="w-20 h-20 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Brain className="w-10 h-10 animate-pulse" />
                </div>
                <div className="space-y-2 max-w-md">
                  <h3 className="text-xl font-bold text-white">No Analysis Report Generated Yet</h3>
                  <p className="text-sm text-slate-400">
                    Upload an image on the left and click <span className="text-indigo-300 font-semibold">"Analyze Image with AI"</span> to generate a comprehensive 12-point professional report.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6 animate-in fade-in duration-500">
                {/* Actions Toolbar */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center space-x-2">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {analysisResult.categoryClassification}
                    </span>
                    <span className="text-xs text-slate-400">Quality Score:</span>
                    <span className="text-xs font-bold text-emerald-400">{analysisResult.qualityAssessment.score}/100</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleCopyReport}
                      className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Copied!' : 'Copy'}</span>
                    </button>
                    <button
                      onClick={handleDownloadTxt}
                      className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Export TXT</span>
                    </button>
                    <button
                      onClick={handlePrintPdf}
                      className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Print / PDF</span>
                    </button>
                  </div>
                </div>

                {/* 12-Point Analysis Cards Grid */}
                <div className="space-y-6">
                  
                  {/* 1. General Description */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
                    <div className="flex items-center space-x-2 text-indigo-400 font-bold text-sm">
                      <Eye className="w-4 h-4" />
                      <span>1. General Description</span>
                    </div>
                    <p className="text-slate-200 text-sm leading-relaxed">
                      {analysisResult.generalDescription}
                    </p>
                  </div>

                  {/* 2. Objects Detection */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
                    <div className="flex items-center space-x-2 text-purple-400 font-bold text-sm">
                      <Scan className="w-4 h-4" />
                      <span>2. Objects Detection</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {analysisResult.objectsDetection.map((obj, idx) => (
                        <span key={idx} className="px-3 py-1 rounded-xl text-xs font-medium bg-purple-500/10 text-purple-300 border border-purple-500/20">
                          {obj}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 3. People & Subject Identification */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
                    <div className="flex items-center space-x-2 text-pink-400 font-bold text-sm">
                      <ShieldCheck className="w-4 h-4" />
                      <span>3. People & Subject Identification</span>
                    </div>
                    <p className="text-slate-200 text-sm leading-relaxed">
                      {analysisResult.peopleAndSubject}
                    </p>
                  </div>

                  {/* 4. Colors & Combination */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
                    <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
                      <Palette className="w-4 h-4" />
                      <span>4. Colors & Color Combination</span>
                    </div>
                    <p className="text-slate-200 text-sm mb-3">
                      {analysisResult.colorsAndCombination.description}
                    </p>
                    <div className="flex items-center space-x-3">
                      <span className="text-xs text-slate-400">Dominant Palette:</span>
                      <div className="flex space-x-2">
                        {analysisResult.colorsAndCombination.dominantColors.map((color, idx) => (
                          <div key={idx} className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300">
                            <span className="w-3 h-3 rounded-full border border-slate-700 shadow-sm" style={{ backgroundColor: color }} />
                            <span>{color}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 5. Background Analysis */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
                    <div className="flex items-center space-x-2 text-cyan-400 font-bold text-sm">
                      <Layers className="w-4 h-4" />
                      <span>5. Background Analysis</span>
                    </div>
                    <p className="text-slate-200 text-sm leading-relaxed">
                      {analysisResult.backgroundAnalysis}
                    </p>
                  </div>

                  {/* 6. Quality Assessment */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm">
                        <CheckCircle className="w-4 h-4" />
                        <span>6. Image Quality Assessment</span>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Score: {analysisResult.qualityAssessment.score}/100
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                      <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs">
                        <span className="text-slate-400 block mb-1">Clarity & Focus</span>
                        <span className="text-white font-medium">{analysisResult.qualityAssessment.clarity}</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs">
                        <span className="text-slate-400 block mb-1">Lighting & Exposure</span>
                        <span className="text-white font-medium">{analysisResult.qualityAssessment.lighting}</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-xs">
                        <span className="text-slate-400 block mb-1">Composition</span>
                        <span className="text-white font-medium">{analysisResult.qualityAssessment.composition}</span>
                      </div>
                    </div>
                  </div>

                  {/* 7. Resolution & Dimensions */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
                    <div className="flex items-center space-x-2 text-indigo-400 font-bold text-sm">
                      <Maximize2 className="w-4 h-4" />
                      <span>7. Resolution & Dimensions</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-300 font-mono font-bold text-base">{imageDimensions}</span>
                      <span className="text-slate-400 text-xs">{analysisResult.resolutionAndDimensions}</span>
                    </div>
                  </div>

                  {/* 8. Text Detection (OCR) */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
                    <div className="flex items-center space-x-2 text-rose-400 font-bold text-sm">
                      <FileText className="w-4 h-4" />
                      <span>8. Text Detection (OCR)</span>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-slate-200 text-sm font-mono">
                      {analysisResult.textDetection || 'No visible text or signboards detected in this image.'}
                    </div>
                  </div>

                  {/* 9. Scene & Environment */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
                    <div className="flex items-center space-x-2 text-teal-400 font-bold text-sm">
                      <Sparkles className="w-4 h-4" />
                      <span>9. Scene & Environment Analysis</span>
                    </div>
                    <p className="text-slate-200 text-sm leading-relaxed">
                      {analysisResult.sceneAndEnvironment}
                    </p>
                  </div>

                  {/* 10. Category Classification */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
                    <div className="flex items-center space-x-2 text-purple-400 font-bold text-sm">
                      <Layers className="w-4 h-4" />
                      <span>10. Image Category Classification</span>
                    </div>
                    <div className="inline-block px-4 py-1.5 rounded-full text-sm font-bold bg-indigo-600 text-white shadow-md">
                      {analysisResult.categoryClassification}
                    </div>
                  </div>

                  {/* 11. Detailed Visual Observations */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
                    <div className="flex items-center space-x-2 text-indigo-300 font-bold text-sm">
                      <Eye className="w-4 h-4" />
                      <span>11. Detailed Visual Observations</span>
                    </div>
                    <ul className="space-y-2">
                      {analysisResult.detailedObservations.map((obs, idx) => (
                        <li key={idx} className="flex items-start space-x-2 text-slate-300 text-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0" />
                          <span>{obs}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* 12. Suggestions for Improvement */}
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3">
                    <div className="flex items-center space-x-2 text-emerald-400 font-bold text-sm">
                      <Sparkles className="w-4 h-4" />
                      <span>12. Suggestions for Image Improvement</span>
                    </div>
                    <ul className="space-y-2">
                      {analysisResult.improvementSuggestions.map((sug, idx) => (
                        <li key={idx} className="flex items-start space-x-2 text-slate-300 text-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                          <span>{sug}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>

                {/* AI Image to Prompt Generator Section */}
                {analysisResult.promptData && (
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl mt-8">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-pink-500/20">
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white tracking-tight">AI Image to Prompt Generator</h3>
                          <p className="text-xs text-slate-400">Professional image-to-prompt reconstruction for Midjourney, Stable Diffusion & DALL-E</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => handleRegeneratePrompt('default')}
                          disabled={isRegeneratingPrompt}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors disabled:opacity-50 flex items-center space-x-1.5"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isRegeneratingPrompt ? 'animate-spin' : ''}`} />
                          <span>Regenerate</span>
                        </button>
                        <button
                          onClick={() => handleRegeneratePrompt('short')}
                          disabled={isRegeneratingPrompt}
                          className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                        >
                          Short
                        </button>
                        <button
                          onClick={() => handleRegeneratePrompt('cinematic')}
                          disabled={isRegeneratingPrompt}
                          className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                        >
                          Cinematic
                        </button>
                        <button
                          onClick={() => handleRegeneratePrompt('photorealistic')}
                          disabled={isRegeneratingPrompt}
                          className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                        >
                          Photorealistic
                        </button>
                      </div>
                    </div>

                    {/* Editable Prompt Textarea */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold uppercase tracking-wider text-indigo-300">Generated AI Prompt (Editable)</label>
                        <button
                          onClick={handleCopyPrompt}
                          className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 bg-indigo-500/10 px-2.5 py-1 rounded-lg border border-indigo-500/20"
                        >
                          {promptCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{promptCopied ? 'Copied Prompt!' : 'Copy Prompt'}</span>
                        </button>
                      </div>
                      <textarea
                        rows={4}
                        value={editablePrompt}
                        onChange={(e) => setEditablePrompt(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 leading-relaxed font-mono"
                        placeholder="Prompt generated from image..."
                      />
                    </div>

                    {/* Negative Prompt */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold uppercase tracking-wider text-rose-400">Negative Prompt</label>
                        <button
                          onClick={handleCopyNegativePrompt}
                          className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center space-x-1 bg-rose-500/10 px-2.5 py-1 rounded-lg border border-rose-500/20"
                        >
                          {negativePromptCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{negativePromptCopied ? 'Copied Negative!' : 'Copy Negative'}</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={editableNegativePrompt}
                        onChange={(e) => setEditableNegativePrompt(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-300 placeholder-slate-500 focus:outline-none focus:border-rose-500 font-mono"
                      />
                    </div>

                    {/* Metadata Badges & Attributes */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                      <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-1 text-xs">
                        <span className="text-slate-400 block font-semibold">Image Style</span>
                        <span className="text-white font-medium">{analysisResult.promptData.imageStyle}</span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-1 text-xs">
                        <span className="text-slate-400 block font-semibold">Lighting & Atmosphere</span>
                        <span className="text-white font-medium">{analysisResult.promptData.lightingDescription}</span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-1 text-xs">
                        <span className="text-slate-400 block font-semibold">Camera & Framing</span>
                        <span className="text-white font-medium">{analysisResult.promptData.cameraAndComposition}</span>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-1 text-xs">
                        <span className="text-slate-400 block font-semibold">Aspect Ratio</span>
                        <span className="text-indigo-400 font-mono font-bold">{analysisResult.promptData.aspectRatio}</span>
                      </div>
                    </div>

                    {/* Download Action */}
                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={handleDownloadPromptTxt}
                        className="flex items-center space-x-2 px-5 py-2.5 rounded-xl font-bold text-xs bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-lg shadow-indigo-600/25 transition-all"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Prompt Package (.txt)</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* AI Chat About Uploaded Image Section */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 mt-8">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-base">Ask AI About This Image</h3>
                        <p className="text-xs text-slate-400">Powered by Gemini Vision Q&A</p>
                      </div>
                    </div>
                  </div>

                  {/* Quick Preset Questions */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      onClick={() => handleSendChat("What are the most prominent objects in this image?")}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-950 hover:bg-slate-800 text-indigo-300 border border-slate-800 transition-colors"
                    >
                      What objects are present?
                    </button>
                    <button
                      onClick={() => handleSendChat("Describe the background and environment in detail.")}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-950 hover:bg-slate-800 text-indigo-300 border border-slate-800 transition-colors"
                    >
                      Describe the background
                    </button>
                    <button
                      onClick={() => handleSendChat("Extract and list all visible text in this image.")}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-950 hover:bg-slate-800 text-indigo-300 border border-slate-800 transition-colors"
                    >
                      Extract visible text
                    </button>
                    <button
                      onClick={() => handleSendChat("Give me tips to improve the lighting and composition.")}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-950 hover:bg-slate-800 text-indigo-300 border border-slate-800 transition-colors"
                    >
                      Improvement tips
                    </button>
                  </div>

                  {/* Chat Messages Container */}
                  <div 
                    ref={chatScrollRef}
                    className="h-72 overflow-y-auto space-y-4 pr-2 bg-slate-950/60 rounded-2xl p-4 border border-slate-800/80"
                  >
                    {chatMessages.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-center text-xs text-slate-500">
                        Ask a question about this image using the buttons above or type below.
                      </div>
                    ) : (
                      chatMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                            msg.sender === 'user'
                              ? 'bg-indigo-600 text-white shadow-md'
                              : 'bg-slate-900 text-slate-200 border border-slate-800'
                          }`}>
                            {msg.text}
                          </div>
                        </div>
                      ))
                    )}
                    {isChatting && (
                      <div className="flex justify-start">
                        <div className="bg-slate-900 text-slate-400 border border-slate-800 rounded-2xl px-4 py-3 text-xs flex items-center space-x-2">
                          <div className="w-3.5 h-3.5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                          <span>AI is examining the image...</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Chat Input Bar */}
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                      placeholder="Ask anything about this image..."
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                    <button
                      onClick={() => handleSendChat()}
                      disabled={isChatting || !chatInput.trim()}
                      className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-md transition-colors disabled:opacity-50 flex items-center space-x-1.5"
                    >
                      <span>Send</span>
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
