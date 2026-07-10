/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User } from '../types';
import { Users, Shield, Zap, Sparkles, HardDrive, Lock, Mail, Key } from 'lucide-react';

interface AccountManagerProps {
  users: User[];
  onToggleTier: (userId: string) => void;
}

export default function AccountManager({ users, onToggleTier }: AccountManagerProps) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-sm" id="account_manager_section">
      <div className="flex flex-col gap-2 border-b border-slate-800 pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-cyan-400" />
          <h2 className="font-mono text-sm font-bold tracking-wider text-slate-100 uppercase">
            Multi-Tenant Account Status Segregator
          </h2>
        </div>
        <span className="font-mono text-[10px] text-cyan-400 bg-cyan-950/40 border border-cyan-500/20 px-2 py-0.5 rounded">
          4 Master Node Slots Connected
        </span>
      </div>

      <p className="mt-3 font-mono text-xs text-slate-400 leading-relaxed">
        Toggle any user's subscription tier. Watch how the core router dynamically shifts storage quotas, email domain identities, and injects private end-to-end keys (E2EE) on-the-fly. This updates the user state globally across all 8 applications.
      </p>

      {/* User Bento Layout */}
      <div className="mt-5 grid gap-4 md:grid-cols-2" id="user_grid_containers">
        {users.map((user) => {
          const isPremium = user.tier === 'PREMIUM';
          return (
            <div
              key={user.id}
              className={`relative overflow-hidden rounded-xl border p-5 font-mono text-xs transition duration-300 ${
                isPremium
                  ? 'border-cyan-500/30 bg-slate-900/90 shadow-[0_0_15px_rgba(6,182,212,0.05)]'
                  : 'border-slate-800 bg-slate-950/40'
              }`}
              id={`user_card_${user.handle}`}
            >
              {/* Premium Glow effect */}
              {isPremium && (
                <div className="absolute top-0 right-0 rounded-bl-lg bg-cyan-500/10 border-l border-b border-cyan-500/20 px-2 py-1 text-[9px] font-bold text-cyan-400 flex items-center gap-1">
                  <Sparkles className="h-2.5 w-2.5" />
                  PREMIUM CORE ACTIVE
                </div>
              )}

              {/* Basic Meta */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-200">{user.name}</h3>
                  <p className="text-slate-400 text-[11px] font-medium">@{user.handle}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold tracking-wider ${
                    isPremium ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-500/20' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {user.tier}
                  </span>
                  <span className="text-[10px] text-slate-500 uppercase">{user.role}</span>
                </div>
              </div>

              {/* Technical Specifications list */}
              <div className="mt-4 grid gap-2.5 border-t border-slate-800/60 pt-3.5 text-[11px]">
                {/* Email (Standard vs Premium utubemail) */}
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" />
                    Identity Alias:
                  </span>
                  <span className={`font-semibold ${isPremium ? 'text-cyan-400' : 'text-slate-300'}`}>
                    {user.email}
                  </span>
                </div>

                {/* Storage Profile */}
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <HardDrive className="h-3.5 w-3.5" />
                    Storage Allotment:
                  </span>
                  <span className="text-slate-300 text-right">{user.storageProfile}</span>
                </div>

                {/* Ad supported flag */}
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Ad Suppression:</span>
                  <span className={`font-bold ${isPremium ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {isPremium ? 'ENABLED (ZERO ADS)' : 'DISABLED (AD INJECTED)'}
                  </span>
                </div>

                {/* Encryption Level & cryptographic state */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5" />
                    Encryption Matrix:
                  </span>
                  <span className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                    isPremium ? 'bg-cyan-950/60 border border-cyan-500/30 text-cyan-400' : 'bg-slate-900 text-slate-400'
                  }`}>
                    {user.encryptionLevel}
                  </span>
                </div>

                {/* Private Cryptographic Key Pairs */}
                {isPremium ? (
                  <div className="bg-slate-950 p-2 rounded border border-slate-800 text-[10px] space-y-1">
                    <p className="text-[9px] text-slate-500 flex items-center gap-1">
                      <Key className="h-3 w-3 text-cyan-400" />
                      Client E2E Cryptographic Key Pairs:
                    </p>
                    <p className="truncate text-cyan-500 font-mono">
                      <span className="text-slate-500">PUB:</span> {user.e2ePublicKey}
                    </p>
                    <p className="truncate text-emerald-500 font-mono">
                      <span className="text-slate-500">PVT:</span> client_decryption_secret_key_loaded
                    </p>
                  </div>
                ) : (
                  <div className="text-slate-500 text-[10px] leading-relaxed italic bg-slate-950/30 p-2 rounded border border-slate-900">
                    * Client-side end-to-end keys are deactivated. All message streams are encrypted at rest on the server utilizing standard AES-256 blocks.
                  </div>
                )}
              </div>

              {/* Interactive Upgrade Trigger */}
              <div className="mt-4 flex items-center justify-between border-t border-slate-800/40 pt-3">
                <span className="text-[10px] text-slate-500">
                  Click to cycle subscriptions
                </span>
                <button
                  onClick={() => onToggleTier(user.id)}
                  className={`rounded px-3.5 py-1.5 font-bold cursor-pointer transition uppercase text-[10px] ${
                    isPremium
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                      : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                  }`}
                  id={`btn_toggle_tier_${user.handle}`}
                >
                  {isPremium ? 'Downgrade to Free' : 'Upgrade to Premium'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
