/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ApiLog } from '../types';
import { Terminal, ShieldAlert, CheckCircle, HelpCircle, ArrowRight, ShieldCheck, Eye, Trash2 } from 'lucide-react';

interface ApiLogsPanelProps {
  logs: ApiLog[];
  onClearLogs?: () => void;
}

export default function ApiLogsPanel({ logs, onClearLogs }: ApiLogsPanelProps) {
  const [logFilter, setLogFilter] = useState<'ALL' | 'BLOCKED' | 'SUCCESS'>('ALL');

  const filteredLogs = logs.filter(log => {
    if (logFilter === 'BLOCKED') {
      return !log.isCorsPassed || log.status >= 400;
    }
    if (logFilter === 'SUCCESS') {
      return log.isCorsPassed && log.status < 400;
    }
    return true;
  });

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 font-mono text-xs shadow-inner" id="api_logs_panel">
      {/* Header logs console */}
      <div className="flex flex-col gap-3 border-b border-slate-900 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Terminal className="h-5 w-5 text-cyan-400 animate-pulse" />
            <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-cyan-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-wider text-slate-100 uppercase">
              Gateway Proxy API Streams Console
            </h2>
            <p className="text-[10px] text-slate-500 font-mono">
              Live HTTP traces executing on port 3000
            </p>
          </div>
        </div>

        {/* Filter controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setLogFilter('ALL')}
            className={`rounded px-2.5 py-1 text-[10px] font-bold tracking-wider transition cursor-pointer ${
              logFilter === 'ALL'
                ? 'bg-cyan-950 border border-cyan-500/30 text-cyan-400'
                : 'border border-slate-900 text-slate-500 hover:text-slate-300'
            }`}
            id="filter_logs_all"
          >
            ALL STREAMS
          </button>
          <button
            onClick={() => setLogFilter('SUCCESS')}
            className={`rounded px-2.5 py-1 text-[10px] font-bold tracking-wider transition cursor-pointer ${
              logFilter === 'SUCCESS'
                ? 'bg-emerald-950/40 border border-emerald-500/20 text-emerald-400'
                : 'border border-slate-900 text-slate-500 hover:text-slate-300'
            }`}
            id="filter_logs_success"
          >
            SUCCESS ONLY
          </button>
          <button
            onClick={() => setLogFilter('BLOCKED')}
            className={`rounded px-2.5 py-1 text-[10px] font-bold tracking-wider transition cursor-pointer ${
              logFilter === 'BLOCKED'
                ? 'bg-rose-950/40 border border-rose-500/20 text-rose-400'
                : 'border border-slate-900 text-slate-500 hover:text-slate-300'
            }`}
            id="filter_logs_blocked"
          >
            CORS BLOCKS
          </button>
        </div>
      </div>

      {/* Terminal logs list */}
      <div className="mt-4 max-h-[300px] min-h-[180px] overflow-y-auto space-y-2.5 pr-2" id="scrolling_logs_viewport">
        {filteredLogs.map((log) => {
          const isSuccess = log.isCorsPassed && log.status < 400;
          return (
            <div
              key={log.id}
              className={`rounded border p-3 font-mono text-[11px] leading-relaxed transition ${
                isSuccess
                  ? 'border-emerald-500/10 bg-emerald-950/5 text-slate-300 hover:bg-emerald-950/10'
                  : 'border-red-500/15 bg-red-950/5 text-rose-200/90 hover:bg-red-950/10'
              }`}
              id={`log_item_${log.id}`}
            >
              {/* Log meta */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/60 pb-1.5 mb-2 text-[10px] text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  <span className={`rounded-sm px-1 font-bold ${
                    isSuccess ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/20' : 'bg-red-950/80 text-red-400 border border-red-500/20'
                  }`}>
                    {log.method} {log.status}
                  </span>
                  <span className="text-slate-600">|</span>
                  <span className="text-cyan-500 font-medium">Origin: {log.origin}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-600">Key:</span>
                  <code className="text-cyan-600 bg-slate-950 px-1 py-0.5 rounded border border-slate-900">{log.apiKeyUsed}</code>
                </div>
              </div>

              {/* Log Message */}
              <div className="flex items-start gap-2 text-xs">
                {isSuccess ? (
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5 animate-pulse" />
                ) : (
                  <ShieldAlert className="h-4 w-4 text-red-400 shrink-0 mt-0.5 animate-bounce" />
                )}
                <p className="font-mono flex-1 text-slate-300">
                  {log.message}
                </p>
              </div>
            </div>
          );
        })}

        {filteredLogs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center text-slate-600">
            <Eye className="h-8 w-8 text-slate-700 mb-2" />
            <p className="font-mono">No active API request streams logged matching the selection filters.</p>
          </div>
        )}
      </div>

      {/* Console footer descriptor */}
      <div className="mt-4 border-t border-slate-900 pt-3 flex items-center justify-between text-[10px] text-slate-500">
        <p className="flex items-center gap-1.5 font-mono">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
          Gateway proxy listening for client sockets. Total logged buffer size: {logs.length}
        </p>
        <span className="uppercase text-slate-600">
          TLS 1.3 encrypted tunnel
        </span>
      </div>
    </div>
  );
}
