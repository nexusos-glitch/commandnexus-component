/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, LedgerTransaction } from '../types';
import { Landmark, ArrowRight, Layers, Coins, Globe, Search, RefreshCw, AlertCircle, ArrowUpRight } from 'lucide-react';

interface LedgerLedgerProps {
  users: User[];
  transactions: LedgerTransaction[];
  onExecuteTransfer: (from: string, to: string, amount: number, asset: string) => Promise<boolean>;
  onPollWeb3: (userId: string, asset: string) => Promise<void>;
}

export default function LedgerLedger({ users, transactions, onExecuteTransfer, onPollWeb3 }: LedgerLedgerProps) {
  // Transfer form state
  const [sender, setSender] = useState('');
  const [receiver, setReceiver] = useState('');
  const [amount, setAmount] = useState(10);
  const [asset, setAsset] = useState('NEXUS');
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferError, setTransferError] = useState('');

  // Web3 oracle polling state
  const [selectedUserWeb3, setSelectedUserWeb3] = useState('');
  const [selectedAssetWeb3, setSelectedAssetWeb3] = useState('BTC');
  const [isPollingWeb3, setIsPollingWeb3] = useState(false);

  // Search filter
  const [filterQuery, setFilterQuery] = useState('');

  const handleTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTransferError('');
    if (!sender || !receiver || amount <= 0 || !asset) {
      setTransferError('Complete all transfer arguments.');
      return;
    }
    if (sender === receiver) {
      setTransferError('Cannot transfer assets to the identical account.');
      return;
    }

    setIsTransferring(true);
    try {
      const success = await onExecuteTransfer(sender, receiver, amount, asset);
      if (success) {
        setAmount(10);
      }
    } catch (err: any) {
      setTransferError(err?.message || 'Transaction authorization failed.');
    } finally {
      setIsTransferring(false);
    }
  };

  const handleWeb3PollTrigger = async () => {
    if (!selectedUserWeb3 || !selectedAssetWeb3) return;
    setIsPollingWeb3(true);
    try {
      await onPollWeb3(selectedUserWeb3, selectedAssetWeb3);
    } catch (err) {
      console.error(err);
    } finally {
      setIsPollingWeb3(false);
    }
  };

  const filteredTxs = transactions.filter(tx => {
    if (!filterQuery) return true;
    const query = filterQuery.toLowerCase();
    return (
      tx.id.toLowerCase().includes(query) ||
      tx.fromUser.toLowerCase().includes(query) ||
      tx.toUser.toLowerCase().includes(query) ||
      tx.asset.toLowerCase().includes(query) ||
      tx.type.toLowerCase().includes(query)
    );
  });

  return (
    <div className="grid gap-6 lg:grid-cols-3" id="ledger_section">
      
      {/* 1. Wallet Status & Oracle Poller */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-sm" id="ledger_wallets_col">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <Coins className="h-5 w-5 text-cyan-400" />
          <h2 className="font-mono text-sm font-bold tracking-wider text-slate-100 uppercase">
            State B: Multi-Chain Web3 Wallets
          </h2>
        </div>

        {/* User Balance Overview */}
        <div className="mt-4 space-y-3.5 font-mono text-xs max-h-[300px] overflow-y-auto pr-1">
          {users.map((u) => (
            <div key={u.id} className="rounded border border-slate-800/60 bg-slate-950/60 p-3">
              <div className="flex items-center justify-between border-b border-slate-900 pb-1.5">
                <span className="font-bold text-slate-200">@{u.handle}</span>
                <span className="text-[10px] text-slate-500 uppercase">{u.role}</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-y-1.5 text-[11px]">
                <p className="text-emerald-400 font-bold">
                  {u.balanceNexus.toLocaleString()} <span className="text-[9px] text-slate-500">NEXUS</span>
                </p>
                <p className="text-amber-500 font-semibold text-right">
                  {u.balanceBtc.toFixed(4)} <span className="text-[9px] text-slate-500">BTC</span>
                </p>
                <p className="text-indigo-400 font-semibold">
                  {u.balanceEth.toFixed(3)} <span className="text-[9px] text-slate-500">ETH</span>
                </p>
                <p className="text-purple-400 font-semibold text-right">
                  {u.balanceSol.toFixed(1)} <span className="text-[9px] text-slate-500">SOL</span>
                </p>
                <p className="text-slate-300 font-semibold col-span-2 border-t border-slate-900/60 pt-1.5">
                  <span className="text-slate-500">Polygon:</span> {u.balanceMat.toFixed(1)} MATIC
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Oracle Poller Controls */}
        <div className="mt-5 border-t border-slate-800 pt-4 space-y-3 font-mono text-xs">
          <h3 className="font-bold text-slate-300 flex items-center gap-1">
            <RefreshCw className="h-3.5 w-3.5 text-cyan-400" />
            Oracle Inbound Aggregator
          </h3>
          <p className="text-[11px] text-slate-400">
            Simulate a real Web3 public address transaction block verification. Credit user wallets from mining blocks.
          </p>

          <div className="grid gap-2 grid-cols-2">
            <div>
              <label className="text-slate-500 text-[10px] block mb-1">TARGET HANDLE</label>
              <select
                value={selectedUserWeb3}
                onChange={(e) => setSelectedUserWeb3(e.target.value)}
                className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1.5 text-slate-300 outline-none"
                id="select_web3_user"
              >
                <option value="">-- Choose User --</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>@{u.handle}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-slate-500 text-[10px] block mb-1">MONITOR CHAIN</label>
              <select
                value={selectedAssetWeb3}
                onChange={(e) => setSelectedAssetWeb3(e.target.value)}
                className="w-full rounded border border-slate-800 bg-slate-950 px-2 py-1.5 text-slate-300 outline-none"
                id="select_web3_asset"
              >
                <option value="BTC">BTC (Bitcoin)</option>
                <option value="ETH">ETH (Ethereum)</option>
                <option value="SOL">SOL (Solana)</option>
                <option value="MATIC">MATIC (Polygon)</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleWeb3PollTrigger}
            disabled={isPollingWeb3 || !selectedUserWeb3}
            className="w-full flex items-center justify-center gap-2 rounded bg-cyan-500 text-slate-950 font-bold py-2 hover:bg-cyan-400 disabled:opacity-40 cursor-pointer text-xs"
            id="btn_trigger_oracle"
          >
            <Layers className={`h-3.5 w-3.5 ${isPollingWeb3 ? 'animate-spin' : ''}`} />
            {isPollingWeb3 ? 'MONITORING BLOCKCHAIN...' : 'POLL WEB3 INBOUND'}
          </button>
        </div>
      </div>

      {/* 2. In-house Ledger Balance Transfer (State A) */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-sm" id="ledger_transfer_col">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <Landmark className="h-5 w-5 text-cyan-400" />
          <h2 className="font-mono text-sm font-bold tracking-wider text-slate-100 uppercase">
            State A: Instant In-House Ledger
          </h2>
        </div>

        <form onSubmit={handleTransferSubmit} className="mt-4 space-y-4 font-mono text-xs">
          <p className="text-slate-400 leading-relaxed text-[11px]">
            Perform zero-gas in-house transfers of internal ecosystem currency. Operates inside our highly optimized transactional consensus state instantly.
          </p>

          <div>
            <label className="block text-slate-500 mb-1">DEBIT ACCOUNT SENDER</label>
            <select
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 outline-none focus:border-cyan-500/50"
              required
              id="select_ledger_sender"
            >
              <option value="">-- Choose Sender --</option>
              {users.map(u => (
                <option key={u.id} value={u.handle}>@{u.handle} ({u.balanceNexus} NEXUS)</option>
              ))}
            </select>
          </div>

          <div className="flex justify-center">
            <ArrowRight className="h-5 w-5 text-cyan-500/40 rotate-90 sm:rotate-0" />
          </div>

          <div>
            <label className="block text-slate-500 mb-1">CREDIT ACCOUNT RECEIVER</label>
            <select
              value={receiver}
              onChange={(e) => setReceiver(e.target.value)}
              className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 outline-none focus:border-cyan-500/50"
              required
              id="select_ledger_receiver"
            >
              <option value="">-- Choose Receiver --</option>
              {users.map(u => (
                <option key={u.id} value={u.handle}>@{u.handle}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-2 grid-cols-2">
            <div>
              <label className="block text-slate-500 mb-1">QUANTITY</label>
              <input
                type="number"
                min={0.0001}
                step="any"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200 outline-none"
                required
                id="input_ledger_amount"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">ASSET TYPE</label>
              <select
                value={asset}
                onChange={(e) => setAsset(e.target.value)}
                className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 outline-none"
                id="select_ledger_asset"
              >
                <option value="NEXUS">NEXUS</option>
                <option value="BTC">BTC</option>
                <option value="ETH">ETH</option>
                <option value="SOL">SOL</option>
                <option value="MATIC">MATIC</option>
              </select>
            </div>
          </div>

          {transferError && (
            <div className="rounded bg-rose-950/40 border border-rose-500/20 p-2.5 text-[11px] text-rose-400 flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{transferError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isTransferring || !sender || !receiver || amount <= 0}
            className="w-full flex items-center justify-center gap-2 rounded bg-cyan-500/10 border border-cyan-500/40 py-2.5 font-bold text-cyan-400 hover:bg-cyan-500/20 disabled:opacity-40 cursor-pointer text-xs uppercase"
            id="btn_submit_ledger_transfer"
          >
            {isTransferring ? 'Authorizing ACID consensus...' : 'Execute Instant Zero-Gas Transfer'}
          </button>
        </form>
      </div>

      {/* 3. Central Audit Registry logs list */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-sm lg:col-span-3 mt-4" id="ledger_audit_row">
        <div className="flex flex-col gap-2 border-b border-slate-800 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Landmark className="h-5 w-5 text-cyan-400" />
            <h2 className="font-mono text-sm font-bold tracking-wider text-slate-100 uppercase">
              Financial Audit Ledger & Blocks Trace
            </h2>
          </div>

          {/* Search audit logs */}
          <div className="relative max-w-xs">
            <Search className="absolute top-2 left-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search audit trail..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="rounded border border-slate-800 bg-slate-950 py-1.5 pr-2.5 pl-8 text-xs text-slate-300 font-mono outline-none focus:border-cyan-500/40"
              id="input_audit_search"
            />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2 font-medium">TRANSACTION ID</th>
                <th className="pb-2 font-medium">TYPE</th>
                <th className="pb-2 font-medium">DEBIT / CREDIT PATH</th>
                <th className="pb-2 font-medium">QUANTITY TRANSFERRED</th>
                <th className="pb-2 font-medium">CONSENSUS NETWORK FEE</th>
                <th className="pb-2 font-medium text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {filteredTxs.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-950/20 text-[11px]">
                  <td className="py-2.5 pr-2 font-medium">
                    <span className="text-cyan-400">{tx.id}</span>
                    <p className="text-[10px] text-slate-500">
                      {new Date(tx.timestamp).toLocaleTimeString()}
                    </p>
                  </td>
                  <td className="py-2.5 pr-2">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      tx.type === 'LEDGER_TRANSFER' ? 'bg-cyan-950 text-cyan-400' :
                      tx.type === 'WEB3_DEPOSIT' ? 'bg-amber-950 text-amber-500' :
                      tx.type === 'PREMIUM_UPGRADE' ? 'bg-purple-950 text-purple-400' :
                      tx.type === 'AD_CAMPAIGN_BUY' ? 'bg-pink-950 text-pink-400' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {tx.type}
                    </span>
                    {tx.blockHash && (
                      <p className="text-[9px] text-slate-500 font-mono mt-1 max-w-[150px] truncate" title={tx.blockHash}>
                        Block: {tx.blockHash}
                      </p>
                    )}
                  </td>
                  <td className="py-2.5 pr-2 text-slate-300">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-200">{tx.fromUser}</span>
                      <ArrowRight className="h-3 w-3 text-slate-600" />
                      <span className="text-emerald-400 font-medium">{tx.toUser}</span>
                    </div>
                  </td>
                  <td className="py-2.5 pr-2 font-semibold text-slate-100">
                    {tx.amount.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 6 })} {tx.asset}
                  </td>
                  <td className="py-2.5 pr-2 text-slate-400 text-[10px]">
                    {tx.gasPaid}
                  </td>
                  <td className="py-2.5 text-right">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400 bg-emerald-950/20 px-1.5 py-0.5 rounded">
                      <CheckCircle2 className="h-3 w-3" />
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredTxs.length === 0 && (
            <div className="text-center py-6 text-slate-600 font-mono">
              No transactions matches search parameters.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}

// Simple internal helper component
function CheckCircle2(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      style={{ width: '12px', height: '12px' }}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
