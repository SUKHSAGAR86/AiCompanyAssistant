import React, { useState } from 'react';
import { Bot, User, Volume2, VolumeX, Copy, Check, Wrench, Sparkles, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

export const ChatMessage = ({ message, onSpeak, isSpeaking = false }) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper to parse markdown table if present
  const renderFormattedContent = (content) => {
    if (!content) return null;

    // Check if content has markdown table
    const lines = content.split('\n');
    const tableLines = [];
    const beforeTable = [];
    const afterTable = [];
    let inTable = false;
    let tableFinished = false;

    for (const line of lines) {
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        inTable = true;
        tableLines.push(line.trim());
      } else {
        if (inTable) {
          tableFinished = true;
          inTable = false;
        }
        if (!tableFinished) {
          beforeTable.push(line);
        } else {
          afterTable.push(line);
        }
      }
    }

    if (tableLines.length >= 3) {
      // Parse table
      const headerCols = tableLines[0].split('|').map(c => c.trim()).filter(Boolean);
      // Skip line 1 (the separator |:---|---|)
      const rowLines = tableLines.slice(2);
      const rows = rowLines.map(rowStr => 
        rowStr.split('|').map(c => c.trim()).filter(Boolean)
      );

      return (
        <div className="space-y-3">
          {beforeTable.length > 0 && (
            <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-normal">
              {beforeTable.join('\n').trim()}
            </p>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/90 shadow-sm">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 font-semibold uppercase tracking-wider">
                  {headerCols.map((col, idx) => (
                    <th key={idx} className="px-3.5 py-2.5">
                      {col.replace(/\*\*/g, '')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((row, rIdx) => {
                  const isGrandTotal = row.some(cell => cell.toLowerCase().includes('grand total') || cell.toLowerCase().includes('total'));
                  return (
                    <tr 
                      key={rIdx} 
                      className={isGrandTotal 
                        ? 'bg-indigo-50 dark:bg-indigo-950/40 font-bold text-indigo-900 dark:text-indigo-200 border-t-2 border-indigo-200 dark:border-indigo-500/30' 
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-700 dark:text-slate-300 transition-colors'}
                    >
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3.5 py-2 whitespace-nowrap">
                          {cell.replace(/\*\*/g, '').replace(/`/g, '')}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {afterTable.length > 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400 italic">
              {afterTable.join('\n').trim().replace(/\*/g, '')}
            </p>
          )}
        </div>
      );
    }

    // Default line formatting
    return (
      <div className="space-y-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
        {lines.map((l, i) => (
          <p key={i} className={l.startsWith('#') ? 'font-bold text-base text-slate-900 dark:text-white pt-1' : ''}>
            {l.replace(/###/g, '').replace(/\*\*/g, '')}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className={`flex gap-3.5 ${isUser ? 'justify-end' : 'justify-start'} group mb-4`}>
      {/* Bot Icon */}
      {!isUser && (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center flex-shrink-0 shadow-md shadow-indigo-600/20 mt-1">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}

      {/* Message Box */}
      <div className={`max-w-2xl rounded-2xl p-4 shadow-sm transition-all ${
        isUser 
          ? 'bg-indigo-600 text-white rounded-br-sm' 
          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-sm shadow-sm'
      }`}>
        {/* Tool Call pill if assistant executed a tool */}
        {!isUser && message.toolCalls && message.toolCalls.name && (
          <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-mono text-cyan-700 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800/40 px-2.5 py-1 rounded-md w-fit">
            <Wrench className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
            <span>MSSQL Tool: <strong>{message.toolCalls.name}</strong></span>
          </div>
        )}

        {/* Grand Total Banner if available */}
        {!isUser && message.structured?.grandTotal !== null && message.structured?.grandTotal !== undefined && (
          <div className="mb-3 p-2.5 rounded-lg bg-gradient-to-r from-emerald-50 to-slate-50 dark:from-emerald-950/60 dark:to-slate-900 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-between">
            <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" /> Grand Total
            </span>
            <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
              ₹{Number(message.structured.grandTotal).toLocaleString('en-IN')}
            </span>
          </div>
        )}

        {/* Content */}
        {renderFormattedContent(message.content)}

        {/* Message Footer Actions */}
        {!isUser && (
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                title="Copy text"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="text-[11px]">{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                onClick={() => onSpeak(message.structured?.spokenSummary || message.content)}
                className="flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors"
                title="Speak response"
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
                    <span className="text-[11px] text-indigo-600 dark:text-indigo-400">Stop</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span className="text-[11px]">Listen</span>
                  </>
                )}
              </button>
            </div>

            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
              Live SQL Server
            </span>
          </div>
        )}
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-center flex-shrink-0 mt-1">
          <User className="w-4 h-4 text-slate-600 dark:text-slate-300" />
        </div>
      )}
    </div>
  );
  
};
