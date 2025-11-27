import React, { useState, useRef } from 'react';
import { GeneratedBrief, BriefData } from '../types';

interface BriefCardProps {
  brief: GeneratedBrief;
}

const BriefCard: React.FC<BriefCardProps> = ({ brief }) => {
  const [copied, setCopied] = useState(false);
  const [jsonCopied, setJsonCopied] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleCopyTable = async () => {
    if (!contentRef.current) return;

    try {
      const blob = new Blob([contentRef.current.innerHTML], { type: 'text/html' });
      const item = new ClipboardItem({ 'text/html': blob });
      await navigator.clipboard.write([item]);

      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy table:', err);
      const range = document.createRange();
      range.selectNode(contentRef.current);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
      document.execCommand('copy');
      window.getSelection()?.removeAllRanges();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyJSON = async () => {
    if (brief.status === 'success' && brief.content) {
      try {
        await navigator.clipboard.writeText(brief.content);
        setJsonCopied(true);
        setTimeout(() => setJsonCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy JSON:', err);
      }
    }
  };

  const getBadgeColor = (category: string) => {
    const cat = category.toLowerCase();
    if (cat.includes('must-have') || cat.includes('critical')) return 'bg-rose-900/40 text-rose-300 border-rose-800';
    if (cat.includes('money') || cat.includes('vertical')) return 'bg-amber-900/40 text-amber-300 border-amber-800';
    if (cat.includes('core')) return 'bg-indigo-900/40 text-indigo-300 border-indigo-800';
    if (cat.includes('traffic')) return 'bg-green-900/40 text-green-300 border-green-800';
    if (cat.includes('trust')) return 'bg-cyan-900/40 text-cyan-300 border-cyan-800';
    if (cat.includes('niche')) return 'bg-purple-900/40 text-purple-300 border-purple-800';
    return 'bg-slate-800 text-slate-300 border-slate-700';
  };

  let data: BriefData | null = null;
  if (brief.status === 'success' && brief.content) {
    try {
      data = JSON.parse(brief.content);
      if (data) {
        data.url = brief.pageData.url;
      }
    } catch (e) {
      console.error("Failed to parse brief JSON", e);
    }
  }

  return (
    <div className={`rounded-xl border transition-all duration-300 ${
      brief.status === 'loading'
        ? 'bg-slate-900/50 border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.1)]'
        : brief.status === 'error'
        ? 'bg-slate-900/50 border-red-900/50'
        : 'bg-slate-900/50 border-slate-800 hover:border-slate-700 shadow-md'
    }`}>

      {/* Card Header */}
      <div className="flex justify-between items-start p-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${getBadgeColor(brief.pageData.category)}`}>
              {brief.pageData.category}
            </span>
            <span className="text-xs text-slate-500 font-mono truncate max-w-[300px]">{brief.pageData.url}</span>
          </div>
          <h3 className="text-lg font-bold text-white">{brief.pageData.pageTitle}</h3>
        </div>

        {brief.status === 'success' && (
          <div className="flex flex-col sm:flex-row gap-2">
            {/* Copy JSON Button */}
            <button
              onClick={handleCopyJSON}
              className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all border ${
                jsonCopied
                  ? 'bg-amber-900/30 border-amber-800 text-amber-400'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 shadow-sm'
              }`}
              title="Copy raw JSON for Google Apps Script"
            >
              {jsonCopied ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span>JSON Copied</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                  </svg>
                  <span>Copy JSON</span>
                </>
              )}
            </button>

            {/* Copy Table Button */}
            <button
              onClick={handleCopyTable}
              className={`flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all border ${
                copied
                  ? 'bg-green-900/30 border-green-800 text-green-400'
                  : 'bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-500/20'
              }`}
            >
              {copied ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M8 2a1 1 0 000 2h2a1 1 0 100-2H8z" />
                    <path d="M3 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v6h-4.586l1.293-1.293a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L10.414 13H15v3a2 2 0 01-2 2H5a2 2 0 01-2-2V5zM15 11h2a1 1 0 110 2h-2v-2z" />
                  </svg>
                  <span>Copy Table</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5">
        {brief.status === 'loading' && (
          <div className="flex flex-col items-center justify-center py-8 text-indigo-300/60">
            <div className="relative w-10 h-10 mb-3">
              <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-900 rounded-full"></div>
              <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
            </div>
            <p className="text-xs font-mono animate-pulse">Generating SEO Brief...</p>
          </div>
        )}

        {brief.status === 'error' && (
          <div className="text-red-400 bg-red-900/20 p-4 rounded-md border border-red-900/50 text-sm">
            <strong>Error:</strong> {brief.errorMessage}
          </div>
        )}

        {brief.status === 'success' && data && (
           <div className="overflow-x-auto bg-white p-4 rounded-lg shadow-inner">
             <div ref={contentRef}>
                <h2 style={{
                  fontFamily: 'Sarabun, sans-serif',
                  fontSize: '16pt',
                  fontWeight: 'bold',
                  marginBottom: '15px',
                  color: '#202124'
                }}>
                  {brief.pageData.mainKeyword}
                </h2>

                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontFamily: 'Sarabun, sans-serif',
                    fontSize: '11pt',
                    color: '#000000',
                    border: '1px solid #000000'
                  }}
                >
                 <tbody>
                   {/* Main Keywords */}
                   <tr>
                     <td style={{ backgroundColor: '#cfe2f3', border: '1px solid #000000', padding: '10px', width: '25%', fontWeight: 'bold', verticalAlign: 'top' }}>
                       Main Keyword<br/>
                       <span style={{ fontSize: '0.8em', fontWeight: 'normal', color: '#555' }}>(3 keywords)</span>
                     </td>
                     <td style={{ border: '1px solid #000000', padding: '10px', verticalAlign: 'top' }}>
                       <ul style={{ margin: 0, paddingLeft: '20px' }}>
                         {data.mainKeywords.map((kw, i) => (
                           <li key={i} style={{ marginBottom: '4px' }}>{kw}</li>
                         ))}
                       </ul>
                     </td>
                   </tr>

                   {/* Additional Keywords */}
                   <tr>
                     <td style={{ backgroundColor: '#cfe2f3', border: '1px solid #000000', padding: '10px', fontWeight: 'bold', verticalAlign: 'top' }}>
                       Additional Keyword<br/>
                       <span style={{ fontSize: '0.8em', fontWeight: 'normal', color: '#555' }}>(10 keywords)</span>
                     </td>
                     <td style={{ border: '1px solid #000000', padding: '10px', verticalAlign: 'top' }}>
                       <ul style={{ margin: 0, paddingLeft: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px' }}>
                         {data.additionalKeywords.map((kw, i) => (
                           <li key={i} style={{ marginBottom: '2px' }}>{kw}</li>
                         ))}
                       </ul>
                     </td>
                   </tr>

                   {/* URL */}
                   <tr>
                     <td style={{ backgroundColor: '#cfe2f3', border: '1px solid #000000', padding: '10px', fontWeight: 'bold', verticalAlign: 'top' }}>
                       URL
                     </td>
                     <td style={{ border: '1px solid #000000', padding: '10px', verticalAlign: 'top', color: '#1155cc', textDecoration: 'underline' }}>
                       {data.url}
                     </td>
                   </tr>

                   {/* Title */}
                   <tr>
                     <td style={{ backgroundColor: '#cfe2f3', border: '1px solid #000000', padding: '10px', fontWeight: 'bold', verticalAlign: 'top' }}>
                       Title<br/>
                       <span style={{ fontSize: '0.8em', fontWeight: 'normal' }}>{data.seoTitle.length}/70</span>
                     </td>
                     <td style={{ border: '1px solid #000000', padding: '10px', verticalAlign: 'top' }}>
                       {data.seoTitle}
                     </td>
                   </tr>

                   {/* Description */}
                   <tr>
                     <td style={{ backgroundColor: '#cfe2f3', border: '1px solid #000000', padding: '10px', fontWeight: 'bold', verticalAlign: 'top' }}>
                       Description<br/>
                       <span style={{ fontSize: '0.8em', fontWeight: 'normal' }}>{data.seoDescription.length}/150</span>
                     </td>
                     <td style={{ border: '1px solid #000000', padding: '10px', verticalAlign: 'top' }}>
                       {data.seoDescription}
                     </td>
                   </tr>

                   {/* Internal Links */}
                   <tr>
                      <td style={{ backgroundColor: '#cfe2f3', border: '1px solid #000000', padding: '10px', fontWeight: 'bold', verticalAlign: 'top' }}>
                       Internal Links
                     </td>
                     <td style={{ border: '1px solid #000000', padding: '10px', verticalAlign: 'top' }}>
                        <ul style={{ margin: 0, paddingLeft: '20px' }}>
                         {data.internalLinks.map((link, i) => (
                           <li key={i} style={{ marginBottom: '4px' }}>{link}</li>
                         ))}
                       </ul>
                     </td>
                   </tr>
                 </tbody>
               </table>
             </div>
           </div>
        )}
      </div>
    </div>
  );
};

export default BriefCard;
