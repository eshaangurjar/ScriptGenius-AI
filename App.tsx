import React, { useState } from 'react';
import { generateEnglishContent, generateTranslatedContent } from './services/geminiService';
import { AppData, GenerationState } from './types';
import { TabButton } from './components/TabButton';
import { SEOCard } from './components/SEOCard';
import { AudioPlayer } from './components/AudioPlayer';
import { BookOpenIcon, YoutubeIcon, LoaderIcon, SparklesIcon } from './components/Icon';

const App = () => {
  const [bookName, setBookName] = useState('');
  const [generationState, setGenerationState] = useState<GenerationState>({ status: 'idle', progress: 0 });
  const [data, setData] = useState<AppData>({
    bookName: '',
    english: null,
    hindi: null,
    marathi: null,
  });

  const [activeLang, setActiveLang] = useState<'English' | 'Hindi' | 'Marathi'>('English');
  const [activeTab, setActiveTab] = useState<'audio' | 'seo'>('audio');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookName.trim()) return;

    // Reset state
    setData({ bookName, english: null, hindi: null, marathi: null });
    setActiveLang('English');
    setActiveTab('audio'); // Default to audio now
    
    try {
      // Step 1: English
      setGenerationState({ status: 'generating_english', progress: 10 });
      const englishContent = await generateEnglishContent(bookName);
      setData(prev => ({ ...prev, english: englishContent }));
      setGenerationState({ status: 'generating_hindi', progress: 40 });

      // Step 2: Hindi (using English script as base)
      const hindiContent = await generateTranslatedContent(englishContent.script, 'Hindi');
      setData(prev => ({ ...prev, hindi: hindiContent }));
      setGenerationState({ status: 'generating_marathi', progress: 70 });

      // Step 3: Marathi (using English script as base)
      const marathiContent = await generateTranslatedContent(englishContent.script, 'Marathi');
      setData(prev => ({ ...prev, marathi: marathiContent }));
      
      setGenerationState({ status: 'complete', progress: 100 });
    } catch (error) {
      console.error(error);
      setGenerationState({ status: 'error', error: 'Something went wrong. Please check your API key and try again.', progress: 0 });
    }
  };

  const isLoading = generationState.status.startsWith('generating');
  const hasData = generationState.status === 'complete' || !!data.english;

  const getStatusText = () => {
    switch (generationState.status) {
      case 'generating_english': return 'Analyzing book & Writing Master Script...';
      case 'generating_hindi': return 'Translating to Hindi...';
      case 'generating_marathi': return 'Translating to Marathi...';
      default: return 'Processing...';
    }
  };

  const getCurrentScript = () => {
    if (activeLang === 'English') return data.english?.script;
    if (activeLang === 'Hindi') return data.hindi?.script;
    if (activeLang === 'Marathi') return data.marathi?.script;
    return '';
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-20">
      
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <BookOpenIcon className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              ScriptGenius AI
            </h1>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
             <span className="hidden sm:inline">Powered by Gemini 3 Flash</span>
             <SparklesIcon className="w-4 h-4 text-amber-400" />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Input Section */}
        <section className="mb-12 text-center">
          <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl mb-4">
            Transform Books into <br />
            <span className="text-indigo-600">Viral Audio Docs</span>
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
            Enter a book title to generate a deep-dive audio narration and SEO suite in English, Hindi, and Marathi.
          </p>
          
          <form onSubmit={handleGenerate} className="max-w-xl mx-auto relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-200"></div>
            <div className="relative z-10 flex shadow-xl bg-white rounded-lg overflow-hidden border border-gray-100 p-1">
              <input 
                type="text" 
                value={bookName}
                onChange={(e) => setBookName(e.target.value)}
                placeholder="e.g. Atomic Habits, Sapiens, The Psychology of Money..." 
                className="w-full px-5 py-4 text-lg text-gray-700 placeholder-gray-400 focus:outline-none bg-transparent"
                disabled={isLoading}
              />
              <button 
                type="submit" 
                disabled={isLoading || !bookName.trim()}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium px-8 py-3 rounded-md transition-colors flex items-center gap-2"
              >
                {isLoading ? <LoaderIcon className="animate-spin w-5 h-5" /> : <YoutubeIcon className="w-5 h-5" />}
                <span>Generate</span>
              </button>
            </div>
          </form>

          {/* Progress Bar */}
          {isLoading && (
            <div className="max-w-xl mx-auto mt-6">
              <div className="flex justify-between text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-2">
                <span>{getStatusText()}</span>
                <span>{generationState.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full transition-all duration-500 ease-out" 
                  style={{ width: `${generationState.progress}%` }}
                ></div>
              </div>
            </div>
          )}

          {generationState.error && (
            <div className="mt-6 p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg max-w-xl mx-auto text-sm">
              {generationState.error}
            </div>
          )}
        </section>

        {/* Results Section */}
        {hasData && data.english && (
          <section className="animate-fade-in-up">
            
            {/* Language Tabs */}
            <div className="flex items-center border-b border-gray-200 mb-6 space-x-2">
              <TabButton 
                label="English Audio" 
                isActive={activeLang === 'English'} 
                onClick={() => setActiveLang('English')} 
              />
              <TabButton 
                label="Hindi (हिंदी)" 
                isActive={activeLang === 'Hindi'} 
                onClick={() => setActiveLang('Hindi')} 
                disabled={!data.hindi}
              />
              <TabButton 
                label="Marathi (मराठी)" 
                isActive={activeLang === 'Marathi'} 
                onClick={() => setActiveLang('Marathi')} 
                disabled={!data.marathi}
              />
            </div>

            {/* Content Type Toggles */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden min-h-[600px] flex flex-col">
              <div className="bg-gray-50/80 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                   <h3 className="text-lg font-bold text-gray-800">
                    {activeLang === 'English' ? 'The Audio Experience' : `Narration: ${activeLang}`}
                   </h3>
                   <p className="text-sm text-gray-500">
                    {data.bookName} • {activeLang}
                   </p>
                </div>
                
                <div className="flex bg-gray-200/50 p-1 rounded-lg">
                  <button
                    onClick={() => setActiveTab('audio')}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                      activeTab === 'audio' 
                        ? 'bg-white text-indigo-600 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Audio
                  </button>
                  <button
                    onClick={() => setActiveTab('seo')}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                      activeTab === 'seo' 
                        ? 'bg-white text-indigo-600 shadow-sm' 
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    SEO Suite
                  </button>
                </div>
              </div>

              <div className="p-6 bg-gray-50/30 flex-1">
                {activeTab === 'audio' ? (
                  <AudioPlayer 
                    script={getCurrentScript() || 'Loading script...'} 
                    language={activeLang}
                  />
                ) : (
                  <SEOCard 
                    data={
                      activeLang === 'English' ? data.english.seo :
                      activeLang === 'Hindi' ? (data.hindi?.seo || data.english.seo) :
                      (data.marathi?.seo || data.english.seo)
                    } 
                  />
                )}
              </div>
            </div>

          </section>
        )}

      </main>
    </div>
  );
};

export default App;
