/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Languages, Send, Loader2, Copy, Check, Construction, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const INITIAL_TEXT = `Managing complexity before it reaches site is critical for modern construction.

Building Information Modeling integrates architectural, structural, and building services systems into a single coordinated digital model.

Potential conflicts are identified and resolved digitally before construction begins, this reduces rework, prevent delays, maintain quality and control costs enabling CMED to manage complex projects with precision and control.`;

export default function App() {
  const [inputText, setInputText] = useState(INITIAL_TEXT);
  const [translatedText, setTranslatedText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const model = "gemini-3.1-pro-preview";
      
      const prompt = `Translate the following English text related to construction and Building Information Modeling (BIM) into natural, professional Khmer. Ensure technical terms are translated accurately for a professional construction context.
      
      Text:
      ${inputText}`;

      const response = await ai.models.generateContent({
        model: model,
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          systemInstruction: "You are a professional translator specializing in construction, engineering, and BIM (Building Information Modeling). Your translations into Khmer should be formal, accurate, and use appropriate industry terminology used in Cambodia.",
        }
      });

      setTranslatedText(response.text || 'Translation failed.');
    } catch (err) {
      console.error("Translation error:", err);
      setError("Failed to translate. Please check your connection or API key.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setInputText('');
    setTranslatedText('');
    setError(null);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Auto-translate on initial load if we have initial text
  useEffect(() => {
    handleTranslate();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600 rounded-lg text-white">
              <Construction size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Khmer Translator</h1>
              <p className="text-sm text-slate-500 font-medium">Construction & BIM Khmer Translation</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-sm font-medium">
            <span>English</span>
            <Languages size={16} />
            <span>Khmer</span>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Input Section */}
          <div className="flex flex-col gap-4">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[400px]">
              <div className="px-4 py-3 border-bottom border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Source (English)</span>
              </div>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Enter construction text to translate..."
                className="flex-1 p-4 resize-none focus:outline-none text-slate-700 leading-relaxed text-sm"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleTranslate}
                disabled={isLoading || !inputText.trim()}
                className="flex-1 py-4 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2 shadow-md active:scale-[0.98]"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    <span>Translate to Khmer</span>
                    <Send size={18} />
                  </>
                )}
              </button>
              <button
                onClick={handleClear}
                disabled={isLoading || (!inputText && !translatedText)}
                className="px-6 py-4 bg-white hover:bg-slate-50 disabled:bg-slate-50 border border-slate-200 text-slate-600 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] disabled:text-slate-300"
                title="Clear all"
              >
                <Trash2 size={18} />
                <span className="hidden sm:inline">Clear</span>
              </button>
            </div>
          </div>

          {/* Output Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[400px] relative">
            <div className="px-4 py-3 border-bottom border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Translation (Khmer)</span>
              {translatedText && (
                <button 
                  onClick={copyToClipboard}
                  className="p-1.5 hover:bg-slate-200 rounded-md transition-colors text-slate-500"
                  title="Copy to clipboard"
                >
                  {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                </button>
              )}
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto">
              <AnimatePresence mode="wait">
                {isLoading ? (
                  <motion.div 
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full flex flex-col items-center justify-center gap-3 text-slate-400"
                  >
                    <Loader2 className="animate-spin" size={32} />
                    <p className="text-sm font-medium italic">Translating technical terms...</p>
                  </motion.div>
                ) : error ? (
                  <motion.div 
                    key="error"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-red-500 text-sm p-4 bg-red-50 rounded-lg border border-red-100"
                  >
                    {error}
                  </motion.div>
                ) : (
                  <motion.div 
                    key="content"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-slate-800 leading-loose text-lg font-medium"
                    style={{ fontFamily: "'Khmer OS Content', 'Inter', sans-serif" }}
                  >
                    {translatedText || <span className="text-slate-300 italic text-sm font-normal">Translation will appear here...</span>}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-12 pt-8 border-t border-slate-200 text-center">
          <p className="text-xs text-slate-400 max-w-2xl mx-auto leading-relaxed">
            This tool uses AI to provide high-quality translations for construction-specific terminology. 
            Always verify critical technical documentation with a certified translator.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
