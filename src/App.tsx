/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, ApiKeyConfig, LedgerTransaction, AdCampaign, ApiLog } from './types';
import Header from './components/Header';
import DashboardStats from './components/DashboardStats';
import SecurityConsole from './components/SecurityConsole';
import AccountManager from './components/AccountManager';
import LedgerLedger from './components/LedgerLedger';
import AdManager from './components/AdManager';
import ClientPreview from './components/ClientPreview';
import ApiLogsPanel from './components/ApiLogsPanel';
import { Shield, Key, Users, Coins, Megaphone, Monitor, Terminal, Database, ServerCrash } from 'lucide-react';

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [apiKeys, setApiKeys] = useState<ApiKeyConfig[]>([]);
  const [transactions, setTransactions] = useState<LedgerTransaction[]>([]);
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([]);
  const [logs, setLogs] = useState<ApiLog[]>([]);

  const [activeTab, setActiveTab] = useState<'security' | 'accounts' | 'ledger' | 'ads' | 'preview'>('security');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch complete backend server state
  const fetchSystemState = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/state');
      if (!res.ok) throw new Error('Unresponsive network router interface.');
      const data = await res.json();
      setUsers(data.users || []);
      setApiKeys(data.apiKeys || []);
      setTransactions(data.ledgerTransactions || []);
      setCampaigns(data.adCampaigns || []);
      setLogs(data.apiLogs || []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Server connection issue. Please verify Node process on port 3000.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSystemState();
  }, []);

  // Action: Toggle API key status
  const handleToggleKey = async (key: string) => {
    try {
      const res = await fetch('/api/keys/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key }),
      });
      if (res.ok) {
        await fetchSystemState();
      }
    } catch (err) {
      console.error('Failed to toggle API credentials:', err);
    }
  };

  // Action: Provision new API key
  const handleProvisionKey = async (appName: string, origin: string, rateLimit: number) => {
    try {
      const res = await fetch('/api/keys/provision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appName, origin, rateLimit }),
      });
      if (res.ok) {
        await fetchSystemState();
      }
    } catch (err) {
      console.error('Failed to provision credentials:', err);
    }
  };

  // Action: Toggle subscriber account tier
  const handleToggleTier = async (userId: string) => {
    try {
      const res = await fetch('/api/users/tier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      if (res.ok) {
        await fetchSystemState();
      }
    } catch (err) {
      console.error('Failed to mutate account tier:', err);
    }
  };

  // Action: Atomic Ledger balance transfer (State A)
  const handleExecuteTransfer = async (fromHandle: string, toHandle: string, amount: number, asset: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/ledger/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromHandle, toHandle, amount, asset }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Ledger transaction validation failed.');
      }
      await fetchSystemState();
      return true;
    } catch (err: any) {
      alert(`Ledger Validation Error:\n${err.message}`);
      return false;
    }
  };

  // Action: Monitor and poll Web3 deposits (State B)
  const handlePollWeb3 = async (userId: string, asset: string) => {
    try {
      const res = await fetch('/api/ledger/poll-web3', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, asset }),
      });
      if (res.ok) {
        await fetchSystemState();
      }
    } catch (err) {
      console.error('Web3 aggregator poll failure:', err);
    }
  };

  // Action: Upload programmatically serving ad campaigns
  const handleUploadCampaign = async (advertiserHandle: string, title: string, desc: string, link: string, bid: number, budget: number) => {
    try {
      const res = await fetch('/api/ads/campaign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ advertiserHandle, title, description: desc, targetLink: link, bidAmount: bid, budget }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to authorize ad placement budget.');
      }
      await fetchSystemState();
    } catch (err: any) {
      alert(`Programmatic Ad Server Error:\n${err.message}`);
      throw err;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200" id="nexus_core_root">
      {/* Dynamic Header */}
      <Header onRefresh={fetchSystemState} isUpdating={isLoading} />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 space-y-6">
        
        {/* Router connectivity failures warning banner */}
        {errorMsg && (
          <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-4 text-xs font-mono text-red-400 flex items-start gap-2.5" id="server_crash_alert">
            <ServerCrash className="h-5 w-5 shrink-0 animate-bounce" />
            <div>
              <span className="font-bold uppercase">System Error Blocked:</span>
              <p className="mt-1 leading-relaxed text-slate-300">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* Global Live Statistics */}
        <DashboardStats
          users={users}
          apiKeys={apiKeys}
          transactions={transactions}
          campaigns={campaigns}
        />

        {/* Navigation Tabs Bar */}
        <div className="border-b border-slate-800 bg-slate-900/10 p-1.5 rounded-xl border flex flex-wrap items-center gap-1.5" id="nexus_tabs_bar">
          <button
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 font-mono text-xs font-bold transition cursor-pointer ${
              activeTab === 'security'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
            id="tab_btn_security"
          >
            <Key className="h-3.5 w-3.5" />
            Security & Credentials
          </button>

          <button
            onClick={() => setActiveTab('accounts')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 font-mono text-xs font-bold transition cursor-pointer ${
              activeTab === 'accounts'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
            id="tab_btn_accounts"
          >
            <Users className="h-3.5 w-3.5" />
            Tenant Tiers
          </button>

          <button
            onClick={() => setActiveTab('ledger')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 font-mono text-xs font-bold transition cursor-pointer ${
              activeTab === 'ledger'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
            id="tab_btn_ledger"
          >
            <Coins className="h-3.5 w-3.5" />
            Dual-State Ledger
          </button>

          <button
            onClick={() => setActiveTab('ads')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 font-mono text-xs font-bold transition cursor-pointer ${
              activeTab === 'ads'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
            id="tab_btn_ads"
          >
            <Megaphone className="h-3.5 w-3.5" />
            Programmatic Ad bidding
          </button>

          <button
            onClick={() => setActiveTab('preview')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 font-mono text-xs font-bold transition cursor-pointer ${
              activeTab === 'preview'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
            id="tab_btn_preview"
          >
            <Monitor className="h-3.5 w-3.5" />
            Client Portal Simulator
          </button>
        </div>

        {/* Dynamic Display Panel */}
        <div className="transition-all duration-300" id="tab_contents_container">
          {activeTab === 'security' && (
            <SecurityConsole
              apiKeys={apiKeys}
              onToggleKey={handleToggleKey}
              onProvisionKey={handleProvisionKey}
              onAddSystemLog={fetchSystemState}
            />
          )}

          {activeTab === 'accounts' && (
            <AccountManager
              users={users}
              onToggleTier={handleToggleTier}
            />
          )}

          {activeTab === 'ledger' && (
            <LedgerLedger
              users={users}
              transactions={transactions}
              onExecuteTransfer={handleExecuteTransfer}
              onPollWeb3={handlePollWeb3}
            />
          )}

          {activeTab === 'ads' && (
            <AdManager
              users={users}
              campaigns={campaigns}
              onUploadCampaign={handleUploadCampaign}
            />
          )}

          {activeTab === 'preview' && (
            <ClientPreview
              users={users}
              apiKeys={apiKeys}
              onTriggerImpression={fetchSystemState}
            />
          )}
        </div>

        {/* Real-time Scrolling Logs Terminal Console (Always visible below for instant diagnostics) */}
        <ApiLogsPanel logs={logs} />
      </main>

      <footer className="border-t border-slate-800/60 bg-slate-950 p-4 text-center font-mono text-[10px] text-slate-500 mt-auto">
        <p>© 2026 CommandNexus Core Routing Network. Authenticated under SHA-256 standard protocols.</p>
        <p className="mt-1 text-slate-600">All data transactions on commandnexus.net are atomically processed on-chip.</p>
      </footer>
    </div>
  );
}
