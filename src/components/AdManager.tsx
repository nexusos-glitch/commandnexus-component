/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, AdCampaign } from '../types';
import { Megaphone, Plus, Percent, Link, DollarSign, Image, Flame, CheckCircle, Sparkles } from 'lucide-react';

interface AdManagerProps {
  users: User[];
  campaigns: AdCampaign[];
  onUploadCampaign: (advertiser: string, title: string, desc: string, link: string, bid: number, budget: number) => Promise<void>;
}

export default function AdManager({ users, campaigns, onUploadCampaign }: AdManagerProps) {
  // New campaign form state
  const [advertiser, setAdvertiser] = useState('@cybermerchant');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [link, setLink] = useState('');
  const [bid, setBid] = useState(1.5);
  const [budget, setBudget] = useState(100);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Find users with advertiser-role capabilities
  const advertisers = users.filter(u => u.role === 'ADVERTISER' || u.role === 'ADMIN');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    
    if (!title || !desc || !link || bid <= 0 || budget <= 0) {
      setErrorMsg('All fields are required.');
      return;
    }

    const matchedUser = users.find(u => `@${u.handle}` === advertiser || u.handle === advertiser);
    if (matchedUser && matchedUser.balanceNexus < budget) {
      setErrorMsg(`Insufficient token balance to escrow budget. Merchant @${matchedUser.handle} has ${matchedUser.balanceNexus} NEXUS.`);
      return;
    }

    setIsSubmitting(true);
    try {
      await onUploadCampaign(advertiser, title, desc, link, bid, budget);
      setTitle('');
      setDesc('');
      setLink('');
      setBid(1.5);
      setBudget(100);
      setSuccessMsg('Ad campaign launched successfully! Atomic escrow transaction recorded on ledger.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to authorize ad placement.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3" id="ad_manager_section">
      {/* 1. Creative Creator Portal */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-sm" id="ad_creator_col">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <Megaphone className="h-5 w-5 text-cyan-400" />
          <h2 className="font-mono text-sm font-bold tracking-wider text-slate-100 uppercase">
            Programmatic Ad Portal
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 font-mono text-xs">
          <p className="text-slate-400 text-[11px] leading-relaxed">
            Create programmatic ads that stream via `/api/v1/ads` to our network of 8 digital apps. High bids instantly outrank competitors.
          </p>

          <div>
            <label className="block text-slate-500 mb-1">FUNDING ADVERTISER PROFILE</label>
            <select
              value={advertiser}
              onChange={(e) => setAdvertiser(e.target.value)}
              className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-300 outline-none"
              id="select_ad_advertiser"
            >
              {advertisers.map(a => (
                <option key={a.id} value={`@${a.handle}`}>@{a.handle} ({a.balanceNexus} NEXUS)</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-500 mb-1">CREATIVE TITLE HEADER</label>
            <input
              type="text"
              placeholder="e.g., Secure Hardware Wallet Launch"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 outline-none focus:border-cyan-500/50"
              required
              id="input_ad_title"
            />
          </div>

          <div>
            <label className="block text-slate-500 mb-1">AD DESCRIPTION TEXT (PITCH)</label>
            <textarea
              placeholder="e.g., Get 20% off all physical wallets today. Completely unhackable ledger security..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              rows={2}
              className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 outline-none focus:border-cyan-500/50 resize-none"
              required
              id="input_ad_desc"
            />
          </div>

          <div>
            <label className="block text-slate-500 mb-1">TARGET CALLBACK HYPERLINK</label>
            <input
              type="url"
              placeholder="https://whispertech.net/promotions"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 outline-none focus:border-cyan-500/50"
              required
              id="input_ad_link"
            />
          </div>

          <div className="grid gap-2 grid-cols-2">
            <div>
              <label className="block text-slate-500 mb-1">BID / IMPRESSION</label>
              <input
                type="number"
                min={0.1}
                step="0.1"
                value={bid}
                onChange={(e) => setBid(Number(e.target.value))}
                className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200 outline-none"
                required
                id="input_ad_bid"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">ESCROW BUDGET</label>
              <input
                type="number"
                min={1}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-200 outline-none"
                required
                id="input_ad_budget"
              />
            </div>
          </div>

          {errorMsg && <p className="text-[11px] text-rose-400 bg-rose-950/20 p-2 rounded border border-rose-500/20">{errorMsg}</p>}
          {successMsg && <p className="text-[11px] text-emerald-400 bg-emerald-950/20 p-2 rounded border border-emerald-500/20">{successMsg}</p>}

          <button
            type="submit"
            disabled={isSubmitting || !title || !desc || !link}
            className="w-full flex items-center justify-center gap-2 rounded bg-pink-500/10 border border-pink-500/40 py-2.5 font-bold text-pink-400 hover:bg-pink-500/20 disabled:opacity-40 cursor-pointer text-xs uppercase"
            id="btn_submit_ad"
          >
            {isSubmitting ? 'Escrowing and initializing...' : 'Authorize Campaign Placement'}
          </button>
        </form>
      </div>

      {/* 2. Active campaigns & Smart Bidding state */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-sm lg:col-span-2" id="ad_listing_col">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-pink-400" />
            <h2 className="font-mono text-sm font-bold tracking-wider text-slate-100 uppercase">
              Programmatic Ad Auctions Register
            </h2>
          </div>
          <span className="font-mono text-[10px] text-slate-500">
            Smart Bid Algorithm Active
          </span>
        </div>

        <div className="mt-4 space-y-4 font-mono text-xs max-h-[460px] overflow-y-auto pr-1">
          {campaigns.map((ad) => {
            const isDepleted = ad.status === 'DEPLETED';
            return (
              <div
                key={ad.id}
                className={`flex flex-col sm:flex-row gap-4 rounded-xl border p-4 transition ${
                  isDepleted ? 'border-slate-900 bg-slate-950/20 opacity-60' : 'border-slate-800 bg-slate-950/60'
                }`}
                id={`ad_campaign_card_${ad.id}`}
              >
                {/* Simulated Thumbnail */}
                <div className="h-24 w-24 shrink-0 rounded-lg overflow-hidden border border-slate-800 relative bg-slate-900">
                  <img
                    src={ad.imageUrl}
                    alt={ad.title}
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-1 left-1 rounded bg-slate-950/80 px-1 py-0.5 text-[8px] font-bold text-pink-400">
                    ID: {ad.id}
                  </div>
                </div>

                {/* Info and statistics */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-slate-200 text-xs sm:text-sm">{ad.title}</h3>
                      <span className={`rounded-full px-2 py-0.5 text-[8px] font-bold ${
                        ad.status === 'ACTIVE' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/20' : 'bg-slate-900 text-slate-500'
                      }`}>
                        {ad.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{ad.description}</p>
                    <a
                      href={ad.targetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1 mt-1.5"
                    >
                      <Link className="h-3 w-3" />
                      {ad.targetLink}
                    </a>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-900 pt-2 text-[10px] text-slate-400">
                    <div>
                      <p className="text-slate-500">BID PRICE</p>
                      <span className="font-bold text-pink-400">{ad.bidPerImpression} NEXUS</span>
                    </div>
                    <div>
                      <p className="text-slate-500">ESCROW ESCAPED</p>
                      <span className="font-bold text-slate-300">{ad.budgetRemaining} NEXUS</span>
                    </div>
                    <div>
                      <p className="text-slate-500 font-mono">IMPRESSIONS</p>
                      <span className="font-bold text-cyan-400">{ad.totalImpressions.toLocaleString()} views</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
