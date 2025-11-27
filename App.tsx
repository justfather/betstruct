import React, { useState, useCallback } from 'react';
import { BusinessType, SiteStructure, GeneratedBrief, PageStructure } from './types';
import { generateSiteStructure } from './services/geminiService';
import { generateBrief } from './services/briefService';
import SelectionPanel from './components/SelectionPanel';
import StructureView from './components/StructureView';
import BriefsSection from './components/BriefsSection';
import { structureToPageStructures } from './utils/transformers';
import { Bot, Network } from 'lucide-react';

// Admin PIN (hashed in real app, but simple for this use case)
const ADMIN_PIN = '472900';

const App: React.FC = () => {
  // Configuration state
  const [selectedTypes, setSelectedTypes] = useState<BusinessType[]>([]);
  const [brandTone, setBrandTone] = useState<string>("");
  const [websiteName, setWebsiteName] = useState<string>("");
  const [targetKeyword, setTargetKeyword] = useState<string>("");
  const [maxPages, setMaxPages] = useState<number>(25);

  // API Key state
  const [apiKey, setApiKey] = useState<string>("");
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);

  // Structure generation state
  const [structure, setStructure] = useState<SiteStructure | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Brief generation state
  const [briefs, setBriefs] = useState<GeneratedBrief[]>([]);
  const [isBriefLoading, setIsBriefLoading] = useState<boolean>(false);
  const [briefProgress, setBriefProgress] = useState({ current: 0, total: 0 });

  const handleToggleType = (type: BusinessType) => {
    setSelectedTypes(prev => {
      if (prev.includes(type)) {
        return prev.filter(t => t !== type);
      }
      return [...prev, type];
    });
  };

  // Admin PIN verification
  const handleAdminVerify = useCallback((pin: string): boolean => {
    if (pin === ADMIN_PIN) {
      setIsAdminMode(true);
      return true;
    }
    return false;
  }, []);

  // Get the API key to use (admin uses env, user uses their own)
  const getActiveApiKey = useCallback((): string | undefined => {
    if (isAdminMode) {
      return process.env.API_KEY || process.env.GEMINI_API_KEY;
    }
    return apiKey || undefined;
  }, [isAdminMode, apiKey]);

  // Generate all briefs sequentially
  const generateAllBriefs = useCallback(async (pages: PageStructure[], siteName: string) => {
    const activeKey = getActiveApiKey();
    const initialBriefs: GeneratedBrief[] = pages.map((page, index) => ({
      id: `brief-${index}-${Date.now()}`,
      pageData: page,
      content: '',
      status: 'idle' as const
    }));

    setBriefs(initialBriefs);
    setIsBriefLoading(true);
    setBriefProgress({ current: 0, total: pages.length });

    for (let i = 0; i < pages.length; i++) {
      // Update status to loading
      setBriefs(prev => prev.map((b, idx) =>
        idx === i ? { ...b, status: 'loading' as const } : b
      ));

      try {
        const content = await generateBrief(pages[i], siteName, activeKey);
        setBriefs(prev => prev.map((b, idx) =>
          idx === i ? { ...b, content, status: 'success' as const } : b
        ));
      } catch (err: any) {
        setBriefs(prev => prev.map((b, idx) =>
          idx === i ? { ...b, status: 'error' as const, errorMessage: err.message } : b
        ));
      }

      setBriefProgress(prev => ({ ...prev, current: i + 1 }));
    }

    setIsBriefLoading(false);
  }, [getActiveApiKey]);

  // Retry failed briefs
  const handleRetryFailed = useCallback(async () => {
    const failedBriefs = briefs.filter(b => b.status === 'error');
    if (failedBriefs.length === 0) return;

    const activeKey = getActiveApiKey();
    setIsBriefLoading(true);
    const siteName = structure?.siteName || websiteName;

    for (const brief of failedBriefs) {
      // Update status to loading
      setBriefs(prev => prev.map(b =>
        b.id === brief.id ? { ...b, status: 'loading' as const, errorMessage: undefined } : b
      ));

      try {
        const content = await generateBrief(brief.pageData, siteName, activeKey);
        setBriefs(prev => prev.map(b =>
          b.id === brief.id ? { ...b, content, status: 'success' as const } : b
        ));
      } catch (err: any) {
        setBriefs(prev => prev.map(b =>
          b.id === brief.id ? { ...b, status: 'error' as const, errorMessage: err.message } : b
        ));
      }
    }

    setIsBriefLoading(false);
  }, [briefs, structure, websiteName, getActiveApiKey]);

  // Main generate handler
  const handleGenerate = useCallback(async () => {
    if (selectedTypes.length === 0) return;

    const activeKey = getActiveApiKey();
    if (!activeKey) {
      setError("Please enter your API key or login as admin.");
      return;
    }

    // Reset all state
    setIsLoading(true);
    setError(null);
    setStructure(null);
    setBriefs([]);
    setBriefProgress({ current: 0, total: 0 });

    try {
      // Phase 1: Generate structure
      const result = await generateSiteStructure(selectedTypes, brandTone, websiteName, targetKeyword, maxPages, activeKey);
      setStructure(result);
      setIsLoading(false);

      // Phase 2: Auto-generate briefs
      const pages = structureToPageStructures(result.nodes, websiteName);
      await generateAllBriefs(pages, result.siteName);

    } catch (err: any) {
      setError(err.message || "An unexpected error occurred while generating the structure.");
      setIsLoading(false);
    }
  }, [selectedTypes, brandTone, websiteName, targetKeyword, maxPages, generateAllBriefs, getActiveApiKey]);

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans selection:bg-indigo-500/30">

      {/* Navigation / Header */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-indigo-600 to-purple-600 p-2 rounded-lg shadow-lg shadow-indigo-500/20">
                <Network className="text-white h-6 w-6" />
              </div>
              <span className="font-bold text-xl tracking-tight text-white">
                BetStruct <span className="text-indigo-400">AI</span>
              </span>
            </div>
            <div className="flex items-center gap-4">
               <div className="hidden md:flex items-center gap-1 text-xs font-mono text-slate-500 bg-slate-900 border border-slate-800 px-2 py-1 rounded">
                  <Bot size={14} />
                  <span>Powered by Gemini 2.5</span>
               </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Header Hero */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">
            Structure Your <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">Empire</span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            AI-driven sitemap generator optimized for Thai gambling markets.
            Select your business verticals, and we'll engineer the perfect user journey & SEO structure.
          </p>
        </div>

        <SelectionPanel
          selectedTypes={selectedTypes}
          onToggleType={handleToggleType}
          brandTone={brandTone}
          setBrandTone={setBrandTone}
          websiteName={websiteName}
          setWebsiteName={setWebsiteName}
          targetKeyword={targetKeyword}
          setTargetKeyword={setTargetKeyword}
          maxPages={maxPages}
          setMaxPages={setMaxPages}
          onGenerate={handleGenerate}
          isLoading={isLoading || isBriefLoading}
          apiKey={apiKey}
          setApiKey={setApiKey}
          isAdminMode={isAdminMode}
          onAdminVerify={handleAdminVerify}
        />

        {error && (
          <div className="max-w-4xl mx-auto bg-red-900/20 border border-red-500/50 text-red-200 p-4 rounded-lg mb-8 text-center flex items-center justify-center gap-2">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Structure View */}
        {structure && (
          <div className="mt-12 border-t border-slate-800 pt-12">
            <StructureView data={structure} websiteName={websiteName} />
          </div>
        )}

        {/* Brief Generation Progress Bar (Sticky) */}
        {isBriefLoading && briefProgress.total > 0 && (
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
            <div className="bg-slate-800/95 backdrop-blur-sm border border-indigo-500/50 rounded-xl px-6 py-4 shadow-2xl shadow-indigo-500/20">
              <div className="flex items-center gap-4">
                <div className="relative w-8 h-8">
                  <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-900 rounded-full"></div>
                  <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <div>
                  <div className="flex items-center justify-between gap-8 mb-1">
                    <span className="text-sm font-medium text-white">Generating SEO Briefs...</span>
                    <span className="text-sm font-mono text-indigo-300">
                      {briefProgress.current}/{briefProgress.total}
                    </span>
                  </div>
                  <div className="w-64 h-2 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-300 ease-out"
                      style={{ width: `${(briefProgress.current / briefProgress.total) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SEO Briefs Section */}
        {briefs.length > 0 && structure && (
          <BriefsSection
            briefs={briefs}
            structure={structure}
            websiteName={websiteName}
            onRetryFailed={handleRetryFailed}
          />
        )}
      </main>

      <footer className="border-t border-slate-800 mt-20 bg-slate-900 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} BetStruct AI. Generated structures are suggestions based on market best practices.</p>
        </div>
      </footer>
    </div>
  );
};

// Helper icon component for error display
function AlertCircle({ size, className }: { size: number, className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
  );
}

export default App;
