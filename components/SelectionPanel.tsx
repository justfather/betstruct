import React, { useState } from 'react';
import { BusinessType } from '../types';
import { Layers, Dices, Trophy, CircleDollarSign, Globe, Search, ListOrdered, Key, Shield, ShieldCheck } from 'lucide-react';

interface SelectionPanelProps {
  selectedTypes: BusinessType[];
  onToggleType: (type: BusinessType) => void;
  brandTone: string;
  setBrandTone: (tone: string) => void;
  websiteName: string;
  setWebsiteName: (name: string) => void;
  targetKeyword: string;
  setTargetKeyword: (keyword: string) => void;
  maxPages: number;
  setMaxPages: (num: number) => void;
  onGenerate: () => void;
  isLoading: boolean;
  apiKey: string;
  setApiKey: (key: string) => void;
  isAdminMode: boolean;
  onAdminVerify: (pin: string) => boolean;
}

const SelectionPanel: React.FC<SelectionPanelProps> = ({
  selectedTypes,
  onToggleType,
  brandTone,
  setBrandTone,
  websiteName,
  setWebsiteName,
  targetKeyword,
  setTargetKeyword,
  maxPages,
  setMaxPages,
  onGenerate,
  isLoading,
  apiKey,
  setApiKey,
  isAdminMode,
  onAdminVerify,
}) => {
  const [showPinInput, setShowPinInput] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);

  const handlePinSubmit = () => {
    const success = onAdminVerify(pin);
    if (success) {
      setShowPinInput(false);
      setPin('');
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const typeConfig = [
    { type: BusinessType.LOTTERY, icon: <CircleDollarSign size={20} />, label: "Lottery (หวย)", color: "text-emerald-400 border-emerald-500/50 hover:bg-emerald-900/20" },
    { type: BusinessType.CASINO, icon: <Dices size={20} />, label: "Casino (คาสิโน)", color: "text-purple-400 border-purple-500/50 hover:bg-purple-900/20" },
    { type: BusinessType.SLOTS, icon: <Layers size={20} />, label: "Slots (สล็อต)", color: "text-amber-400 border-amber-500/50 hover:bg-amber-900/20" },
    { type: BusinessType.SPORTS, icon: <Trophy size={20} />, label: "Sports (กีฬา)", color: "text-blue-400 border-blue-500/50 hover:bg-blue-900/20" },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto bg-slate-800 rounded-xl p-6 shadow-xl border border-slate-700 mb-8">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-violet-500">
          1. Select Business Model
        </span>
      </h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {typeConfig.map(({ type, icon, label, color }) => {
          const isSelected = selectedTypes.includes(type);
          return (
            <button
              key={type}
              onClick={() => onToggleType(type)}
              className={`
                flex items-center justify-center gap-3 p-4 rounded-lg border transition-all duration-200
                ${isSelected 
                  ? `bg-slate-700 ${color} ring-1 ring-offset-1 ring-offset-slate-800 ring-white/20` 
                  : 'bg-slate-900/50 border-slate-700 text-slate-400 hover:border-slate-500'
                }
              `}
            >
              {icon}
              <span className="font-medium">{label.split('(')[0]}</span>
            </button>
          );
        })}
      </div>

      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2 pt-4 border-t border-slate-700">
        <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-cyan-400">
          2. Structure & SEO Details
        </span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="md:col-span-1">
            <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                <Globe size={16} className="text-indigo-400"/> Website Name
            </label>
            <input
                type="text"
                value={websiteName}
                onChange={(e) => setWebsiteName(e.target.value)}
                placeholder="e.g. rb7huay.com"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder-slate-500"
            />
        </div>
        <div className="md:col-span-1">
            <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                <Search size={16} className="text-indigo-400"/> Target Keyword
            </label>
            <input
                type="text"
                value={targetKeyword}
                onChange={(e) => setTargetKeyword(e.target.value)}
                placeholder="e.g. หวยรัฐบาล"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder-slate-500"
            />
        </div>
        <div className="md:col-span-1">
            <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                <ListOrdered size={16} className="text-indigo-400"/> Max Pages
            </label>
            <input
                type="number"
                min="5"
                max="100"
                value={maxPages}
                onChange={(e) => setMaxPages(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder-slate-500"
            />
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Brand Tone / Focus (Optional)
        </label>
        <input
          type="text"
          value={brandTone}
          onChange={(e) => setBrandTone(e.target.value)}
          placeholder="e.g. Premium, Fast & Easy, Trusted, Fun & Exciting..."
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder-slate-500"
        />
      </div>

      {/* API Key Section */}
      <div className="mb-6 pt-4 border-t border-slate-700">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-400 to-orange-400">
            3. API Configuration
          </span>
        </h2>

        {isAdminMode ? (
          <div className="flex items-center gap-3 p-4 bg-green-900/20 border border-green-800 rounded-lg">
            <ShieldCheck className="text-green-400" size={24} />
            <div>
              <p className="text-green-300 font-medium">Admin Mode Active</p>
              <p className="text-green-400/70 text-sm">Using system API key</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
                <Key size={16} className="text-amber-400"/> Gemini API Key
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your Gemini API key..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all placeholder-slate-500"
              />
              <p className="text-xs text-slate-500 mt-2">
                Get your free API key at{' '}
                <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">
                  Google AI Studio
                </a>
              </p>
            </div>

            {/* Admin PIN Toggle */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPinInput(!showPinInput)}
                className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1 transition-colors"
              >
                <Shield size={14} />
                {showPinInput ? 'Hide Admin Login' : 'Admin Login'}
              </button>
            </div>

            {showPinInput && (
              <div className="flex gap-2">
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    setPinError(false);
                  }}
                  placeholder="Enter admin PIN..."
                  className={`flex-1 bg-slate-900 border rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:ring-2 transition-all placeholder-slate-500 ${
                    pinError ? 'border-red-500 focus:ring-red-500' : 'border-slate-700 focus:ring-indigo-500'
                  }`}
                  onKeyDown={(e) => e.key === 'Enter' && handlePinSubmit()}
                />
                <button
                  type="button"
                  onClick={handlePinSubmit}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Verify
                </button>
              </div>
            )}
            {pinError && (
              <p className="text-red-400 text-xs">Invalid PIN. Please try again.</p>
            )}
          </div>
        )}
      </div>

      <button
        onClick={onGenerate}
        disabled={selectedTypes.length === 0 || isLoading || (!isAdminMode && !apiKey)}
        className={`
          w-full py-4 rounded-lg font-bold text-lg uppercase tracking-wider transition-all
          ${selectedTypes.length === 0 || isLoading || (!isAdminMode && !apiKey)
            ? 'bg-slate-700 text-slate-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-500/25'
          }
        `}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Analyzing & Generating...
          </span>
        ) : (
          "Generate Site Structure"
        )}
      </button>

      {selectedTypes.length === 0 && (
        <p className="text-center text-red-400 text-sm mt-3">Please select at least one business type.</p>
      )}
      {selectedTypes.length > 0 && !isAdminMode && !apiKey && (
        <p className="text-center text-amber-400 text-sm mt-3">Please enter your API key or login as admin.</p>
      )}
    </div>
  );
};

export default SelectionPanel;