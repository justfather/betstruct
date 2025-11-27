import React, { useState, useRef, useEffect } from 'react';
import { Download, Copy, FileJson, FileText, Table, Check, ChevronDown } from 'lucide-react';
import { SiteStructure, GeneratedBrief } from '../types';
import { exportAsMarkdown, exportAsJSON, exportAsCSV, downloadFile, copyToClipboard } from '../utils/exporters';

interface ExportMenuProps {
  structure: SiteStructure;
  briefs: GeneratedBrief[];
  websiteName: string;
}

const ExportMenu: React.FC<ExportMenuProps> = ({ structure, briefs, websiteName }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const domain = websiteName.replace(/^https?:\/\//, '').replace(/\/$/, '') || 'export';

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopyMarkdown = async () => {
    const markdown = exportAsMarkdown(structure, briefs, websiteName);
    const success = await copyToClipboard(markdown);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
    setIsOpen(false);
  };

  const handleDownloadJSON = () => {
    const json = exportAsJSON(structure, briefs, websiteName);
    const content = JSON.stringify(json, null, 2);
    downloadFile(content, `${domain}-seo-brief.json`, 'application/json');
    setIsOpen(false);
  };

  const handleDownloadCSV = () => {
    const csv = exportAsCSV(briefs);
    downloadFile(csv, `${domain}-seo-brief.csv`, 'text/csv');
    setIsOpen(false);
  };

  const successCount = briefs.filter(b => b.status === 'success').length;

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={successCount === 0}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
          successCount === 0
            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-500 hover:to-indigo-500 shadow-lg shadow-indigo-500/25'
        }`}
      >
        <Download className="w-4 h-4" />
        Export All
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-slate-800 border border-slate-700 rounded-xl shadow-xl z-50 overflow-hidden">
          <div className="py-1">
            {/* Copy Markdown */}
            <button
              onClick={handleCopyMarkdown}
              className="flex items-center gap-3 w-full px-4 py-3 text-sm text-slate-200 hover:bg-slate-700 transition-colors"
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-400" />
              ) : (
                <Copy className="w-4 h-4 text-slate-400" />
              )}
              <div className="text-left">
                <div className="font-medium">{copied ? 'Copied!' : 'Copy as Markdown'}</div>
                <div className="text-xs text-slate-400">For documentation</div>
              </div>
            </button>

            {/* Download JSON */}
            <button
              onClick={handleDownloadJSON}
              className="flex items-center gap-3 w-full px-4 py-3 text-sm text-slate-200 hover:bg-slate-700 transition-colors"
            >
              <FileJson className="w-4 h-4 text-amber-400" />
              <div className="text-left">
                <div className="font-medium">Download JSON</div>
                <div className="text-xs text-slate-400">For developers</div>
              </div>
            </button>

            {/* Download CSV */}
            <button
              onClick={handleDownloadCSV}
              className="flex items-center gap-3 w-full px-4 py-3 text-sm text-slate-200 hover:bg-slate-700 transition-colors"
            >
              <Table className="w-4 h-4 text-green-400" />
              <div className="text-left">
                <div className="font-medium">Download CSV</div>
                <div className="text-xs text-slate-400">For spreadsheets</div>
              </div>
            </button>
          </div>

          <div className="px-4 py-2 bg-slate-900/50 border-t border-slate-700">
            <p className="text-xs text-slate-500">
              {successCount} briefs ready for export
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExportMenu;
