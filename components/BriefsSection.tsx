import React from 'react';
import { FileText, AlertCircle, RefreshCw } from 'lucide-react';
import { SiteStructure, GeneratedBrief } from '../types';
import BriefCard from './BriefCard';
import ExportMenu from './ExportMenu';

interface BriefsSectionProps {
  briefs: GeneratedBrief[];
  structure: SiteStructure;
  websiteName: string;
  onRetryFailed?: () => void;
}

const BriefsSection: React.FC<BriefsSectionProps> = ({
  briefs,
  structure,
  websiteName,
  onRetryFailed
}) => {
  const successCount = briefs.filter(b => b.status === 'success').length;
  const errorCount = briefs.filter(b => b.status === 'error').length;
  const loadingCount = briefs.filter(b => b.status === 'loading').length;
  const totalCount = briefs.length;

  return (
    <div className="mt-12 border-t border-slate-800 pt-12">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 max-w-6xl mx-auto px-4">
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-r from-violet-600 to-indigo-600 p-3 rounded-xl shadow-lg shadow-indigo-500/25">
            <FileText className="text-white h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">SEO Briefs</h2>
            <p className="text-sm text-slate-400 mt-1">
              Detailed keyword strategy for each page
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Progress Badge */}
          <div className="flex items-center gap-2">
            <div className={`text-xs font-mono px-3 py-1.5 rounded-full border ${
              loadingCount > 0
                ? 'bg-indigo-900/30 border-indigo-800 text-indigo-300'
                : errorCount > 0
                ? 'bg-amber-900/30 border-amber-800 text-amber-300'
                : 'bg-green-900/30 border-green-800 text-green-300'
            }`}>
              {loadingCount > 0 ? (
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></span>
                  {successCount}/{totalCount} Generating...
                </span>
              ) : (
                <span>{successCount}/{totalCount} Complete</span>
              )}
            </div>

            {/* Retry Failed Button */}
            {errorCount > 0 && loadingCount === 0 && onRetryFailed && (
              <button
                onClick={onRetryFailed}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-amber-300 bg-amber-900/30 border border-amber-800 rounded-full hover:bg-amber-900/50 transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                Retry {errorCount} Failed
              </button>
            )}
          </div>

          {/* Export Menu */}
          <ExportMenu
            structure={structure}
            briefs={briefs}
            websiteName={websiteName}
          />
        </div>
      </div>

      {/* Error Summary */}
      {errorCount > 0 && loadingCount === 0 && (
        <div className="max-w-6xl mx-auto px-4 mb-6">
          <div className="flex items-center gap-3 p-4 bg-amber-900/20 border border-amber-900/50 rounded-lg">
            <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
            <p className="text-sm text-amber-300">
              {errorCount} brief{errorCount > 1 ? 's' : ''} failed to generate.
              {onRetryFailed && ' Click "Retry Failed" to try again.'}
            </p>
          </div>
        </div>
      )}

      {/* Brief Cards */}
      <div className="max-w-6xl mx-auto px-4 space-y-6">
        {briefs.map((brief) => (
          <BriefCard key={brief.id} brief={brief} />
        ))}
      </div>
    </div>
  );
};

export default BriefsSection;
