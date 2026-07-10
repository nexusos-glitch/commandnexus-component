/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User, ApiKeyConfig, LedgerTransaction, AdCampaign } from '../types';
import { Globe, Database, DollarSign, Activity, Key, FileCode } from 'lucide-react';

interface StatsProps {
  users: User[];
  apiKeys: ApiKeyConfig[];
  transactions: LedgerTransaction[];
  campaigns: AdCampaign[];
}

export default function DashboardStats({ users, apiKeys, transactions, campaigns }: StatsProps) {
  // Calculations
  const totalApiHits = apiKeys.reduce((acc, key) => acc + key.usageCount, 0);
  const activeKeysCount = apiKeys.filter(k => k.status === 'ACTIVE').length;
  
  // Summing total in-house token supply represented inside databases
  const totalNexusInCirculation = users.reduce((acc, u) => acc + u.balanceNexus, 0);
  const totalEthCirculation = users.reduce((acc, u) => acc + u.balanceEth, 0);
  const totalSolCirculation = users.reduce((acc, u) => acc + u.balanceSol, 0);
  const totalBtcCirculation = users.reduce((acc, u) => acc + u.balanceBtc, 0);

  const activeCampaigns = campaigns.filter(c => c.status === 'ACTIVE').length;
  const premiumAccounts = users.filter(u => u.tier === 'PREMIUM').length;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" id="dashboard_stats">
      {/* API Traffic */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-md hover:border-cyan-500/30 transition duration-300" id="stat_traffic">
        <div className="flex items-center justify-between">
          <p className="font-mono text-xs text-slate-400">TOTAL ORCHESTRATION HITS</p>
          <div className="rounded-md bg-cyan-950/40 p-2 text-cyan-400 border border-cyan-500/20">
            <Activity className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-2">
          <h3 className="font-mono text-2xl font-bold text-slate-100">
            {totalApiHits.toLocaleString()}
          </h3>
          <p className="mt-1 font-mono text-[10px] text-cyan-400 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
            {activeKeysCount} Active App Credentials
          </p>
        </div>
      </div>

      {/* Ledger circulation */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-md hover:border-emerald-500/30 transition duration-300" id="stat_ledger">
        <div className="flex items-center justify-between">
          <p className="font-mono text-xs text-slate-400">NEXUS CIRCULATION</p>
          <div className="rounded-md bg-emerald-950/40 p-2 text-emerald-400 border border-emerald-500/20">
            <DollarSign className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-2">
          <h3 className="font-mono text-2xl font-bold text-slate-100">
            {totalNexusInCirculation.toLocaleString()} <span className="text-xs text-emerald-400">NEXUS</span>
          </h3>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            Web3 Assets: <span className="text-amber-500">{totalBtcCirculation.toFixed(2)} BTC</span> | <span className="text-indigo-400">{totalEthCirculation.toFixed(1)} ETH</span> | <span className="text-purple-400">{totalSolCirculation.toFixed(0)} SOL</span>
          </p>
        </div>
      </div>

      {/* Ecosystem Apps */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-md hover:border-purple-500/30 transition duration-300" id="stat_origins">
        <div className="flex items-center justify-between">
          <p className="font-mono text-xs text-slate-400">8 REGISTERED APP SPACES</p>
          <div className="rounded-md bg-purple-950/40 p-2 text-purple-400 border border-purple-500/20">
            <Globe className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-2">
          <h3 className="font-mono text-2xl font-bold text-slate-100">
            8 / 8 Domains
          </h3>
          <p className="mt-1 font-mono text-[10px] text-purple-400">
            CORS Enforced | TLS 1.3 Decryption active
          </p>
        </div>
      </div>

      {/* Programmatic Campaigns */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-md hover:border-pink-500/30 transition duration-300" id="stat_campaigns">
        <div className="flex items-center justify-between">
          <p className="font-mono text-xs text-slate-400">PROGRAMMATIC AD BIDS</p>
          <div className="rounded-md bg-pink-950/40 p-2 text-pink-400 border border-pink-500/20">
            <FileCode className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-2">
          <h3 className="font-mono text-2xl font-bold text-slate-100">
            {activeCampaigns} Campaigns
          </h3>
          <p className="mt-1 font-mono text-[10px] text-pink-400">
            Min Bid: 0.8 NEXUS/imp | {premiumAccounts} Premium Users Excluded
          </p>
        </div>
      </div>
    </div>
  );
}
