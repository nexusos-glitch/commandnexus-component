/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Cpu, Terminal, Shield, Zap, Circle } from 'lucide-react';

interface HeaderProps {
  onRefresh: () => void;
  isUpdating: boolean;
}

export default function Header({ onRefresh, isUpdating }: HeaderProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatUtc = (date: Date) => {
    return date.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
  };

  return (
    <header className="border-b border-cyan-500/20 bg-slate-950/80 p-4 backdrop-blur-md" id="nexus_header">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Branding & Logo */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-950/30 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
            <Cpu className="h-5 w-5 animate-pulse" />
            <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full border border-slate-950 bg-emerald-500 animate-ping" />
            <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full border border-slate-950 bg-emerald-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-mono text-lg font-bold tracking-wider text-slate-100 uppercase">
                CommandNexus
              </h1>
              <span className="rounded border border-cyan-500/30 bg-cyan-950/40 px-1.5 py-0.5 font-mono text-[10px] text-cyan-400 uppercase">
                Core v3.8
              </span>
            </div>
            <p className="font-mono text-xs text-slate-400">
              Network Brain & Master Database Router
            </p>
          </div>
        </div>

        {/* Live System Indicators */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
          {/* Active Operator */}
          <div className="hidden rounded-md border border-slate-800 bg-slate-900/50 px-3 py-1.5 md:block">
            <span className="text-slate-500">Operator: </span>
            <span className="text-cyan-400 font-medium">nexusos@commandnexus.net</span>
          </div>

          {/* Database Router Node Status */}
          <div className="rounded-md border border-slate-800 bg-slate-900/50 px-3 py-1.5 flex items-center gap-2">
            <div className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </div>
            <span className="text-slate-300">CORE NODE 3000: </span>
            <span className="text-emerald-400 font-medium uppercase">Online</span>
          </div>

          {/* Clock */}
          <div className="rounded-md border border-slate-800 bg-slate-900/50 px-3 py-1.5 text-slate-300">
            <span className="text-slate-500">Timestamp: </span>
            <span className="text-cyan-400 font-medium">{formatUtc(time)}</span>
          </div>

          {/* Refresh Action */}
          <button
            onClick={onRefresh}
            disabled={isUpdating}
            className={`flex items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-950/20 px-3.5 py-1.5 font-mono text-cyan-400 transition hover:bg-cyan-500/20 disabled:opacity-50 cursor-pointer`}
            id="btn_refresh_system"
          >
            <Zap className={`h-3 w-3 ${isUpdating ? 'animate-spin' : ''}`} />
            {isUpdating ? 'SYNCING...' : 'SYNC FEED'}
          </button>
        </div>
      </div>
    </header>
  );
}
