/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, ApiKeyConfig, AdCampaign } from '../types';
import { Globe, Monitor, ShieldAlert, ShieldCheck, Mail, Sparkles, HardDrive, RefreshCw, Key } from 'lucide-react';

interface ClientPreviewProps {
  users: User[];
  apiKeys: ApiKeyConfig[];
  onTriggerImpression: () => void; // Trigger root stats re-sync after impression
}

export default function ClientPreview({ users, apiKeys, onTriggerImpression }: ClientPreviewProps) {
  const [selectedAppOrigin, setSelectedAppOrigin] = useState('utubechat.com');
  const [currentUserHandle, setCurrentUserHandle] = useState('alice');
  const [activeAd, setActiveAd] = useState<any>(null);
  const [fetchError, setFetchError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Find user and key configuration
  const userObj = users.find(u => u.handle === currentUserHandle) || users[0];
  const apiKeyConfig = apiKeys.find(k => k.origin === selectedAppOrigin);

  // Fetch winning ad campaign programmatically from server
  const fetchClientAd = async () => {
    if (!apiKeyConfig) {
      setActiveAd(null);
      setFetchError('No active API Key configured for this client origin in core hub.');
      return;
    }

    setIsLoading(true);
    setFetchError('');
    try {
      // Simulate client calling server with authorization key and mock headers
      const res = await fetch(`/api/v1/ads?apiKey=${apiKeyConfig.key}&origin=${selectedAppOrigin}`);
      const data = await res.json();
      
      if (data.status === 'success') {
        setActiveAd(data.ad);
        onTriggerImpression(); // re-poll server to update budgets & impression counts in core stats
      } else if (data.error) {
        setFetchError(data.error);
        setActiveAd(null);
      } else {
        setActiveAd(null); // empty reserved canvas (no ads available)
      }
    } catch (err) {
      setFetchError('Failed to fetch from network router.');
    } finally {
      setIsLoading(false);
    }
  };

  // Re-fetch ad when application context or user tier changes
  useEffect(() => {
    if (userObj && !userObj.adSupported) {
      setActiveAd(null); // Suppress ad renders completely for premium accounts
    } else {
      fetchClientAd();
    }
  }, [selectedAppOrigin, currentUserHandle, userObj?.tier]);

  const appNameMap: Record<string, string> = {
    'utubechat.com': 'UTubeChat Messenger',
    'mycanvaslab.com': 'MyCanvasLab Designer',
    'whispertech.net': 'WhisperTech Secure Chat',
    'utubemail.com': 'UTubeMail Gateway',
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-sm" id="client_preview_section">
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <Monitor className="h-5 w-5 text-cyan-400" />
        <h2 className="font-mono text-sm font-bold tracking-wider text-slate-100 uppercase">
          Simulated Client Application Preview
        </h2>
      </div>

      {/* Selector controls */}
      <div className="mt-4 grid gap-4 font-mono text-xs sm:grid-cols-2 bg-slate-950 p-4 rounded border border-slate-900">
        <div>
          <label className="block text-slate-500 mb-1">SELECT WEB APPLICATION ENVIRONMENT</label>
          <select
            value={selectedAppOrigin}
            onChange={(e) => setSelectedAppOrigin(e.target.value)}
            className="w-full rounded border border-slate-800 bg-slate-900 px-3 py-2 text-slate-300 outline-none focus:border-cyan-500/50"
            id="select_preview_app"
          >
            <option value="utubechat.com">utubechat.com (UTubeChat App)</option>
            <option value="mycanvaslab.com">mycanvaslab.com (MyCanvasLab Designer)</option>
            <option value="whispertech.net">whispertech.net (WhisperTech Suite)</option>
            <option value="utubemail.com">utubemail.com (UTubeMail Gateway)</option>
          </select>
        </div>

        <div>
          <label className="block text-slate-500 mb-1">LOGGED-IN ACTIVE END-USER</label>
          <select
            value={currentUserHandle}
            onChange={(e) => setCurrentUserHandle(e.target.value)}
            className="w-full rounded border border-slate-800 bg-slate-900 px-3 py-2 text-slate-300 outline-none focus:border-cyan-500/50"
            id="select_preview_user"
          >
            {users.map(u => (
              <option key={u.id} value={u.handle}>
                @{u.handle} ({u.tier} Account)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Simulated Device Sandbox Frame */}
      <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950 p-4 shadow-inner relative overflow-hidden flex flex-col justify-between min-h-[380px]" id="simulated_viewport">
        
        {/* Ad Suppression Floating Bar / Top Injected Ad Banner */}
        {userObj?.adSupported ? (
          <div>
            {activeAd ? (
              <div className="bg-slate-900 border-b border-pink-500/30 p-2.5 rounded-lg flex items-center justify-between gap-3 animate-fade-in relative z-10" id="simulated_banner_ad">
                <div className="flex items-center gap-3">
                  <img
                    src={activeAd.imageUrl}
                    alt={activeAd.title}
                    className="h-10 w-10 shrink-0 rounded object-cover border border-slate-800"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <span className="bg-pink-500/10 border border-pink-500/30 text-pink-400 text-[8px] font-bold px-1 py-0.5 rounded uppercase tracking-wider">
                      Promoted ad banner
                    </span>
                    <h4 className="font-mono text-[11px] font-bold text-slate-100 line-clamp-1">{activeAd.title}</h4>
                    <p className="font-mono text-[10px] text-slate-400 line-clamp-1 leading-normal">{activeAd.description}</p>
                  </div>
                </div>
                <a
                  href={activeAd.targetLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded bg-pink-500 text-slate-950 font-bold px-3 py-1 font-mono text-[10px] uppercase hover:bg-pink-400 transition cursor-pointer shrink-0"
                >
                  VISIT SITE
                </a>
              </div>
            ) : (
              <div className="bg-slate-900/60 p-3 rounded border border-dashed border-slate-800 text-center font-mono text-[11px] text-slate-500">
                {fetchError ? (
                  <span className="text-rose-400">{fetchError}</span>
                ) : (
                  <span>Dynamic Ad stream loading... (No ads configured with remaining budget matching bid requirements)</span>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-emerald-950/20 border-b border-emerald-500/20 p-2 rounded-lg flex items-center justify-center gap-2 font-mono text-[10px] text-emerald-400 uppercase tracking-widest relative z-10" id="suppressed_banner_ad_notice">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Standard ad banner suppressed [PREMIUM STATUS ACTIVE]</span>
          </div>
        )}

        {/* Mock Application Interface Area */}
        <div className="flex-1 my-4 bg-slate-900/40 rounded-lg p-4 border border-slate-900 flex flex-col justify-between" id="mock_app_interface">
          {/* Mock Client Headers */}
          <div className="flex items-center justify-between border-b border-slate-950 pb-2 mb-3">
            <span className="font-mono text-[10px] text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Globe className="h-3 w-3 text-slate-600" />
              {selectedAppOrigin} preview
            </span>
            <span className="font-mono text-[9px] text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-900">
              User: @{userObj?.handle}
            </span>
          </div>

          {/* Core app simulated action based on selected app origin */}
          <div className="space-y-3 font-mono text-[11px]">
            {selectedAppOrigin === 'utubechat.com' && (
              <div className="space-y-2">
                <p className="text-slate-400 italic">Simulated Chat Messages:</p>
                <div className="bg-slate-950 p-2.5 rounded border border-slate-900 space-y-1.5">
                  <p className="text-slate-500"><span className="text-cyan-400">@alice:</span> Hey team, did the server patch launch safely?</p>
                  <p className="text-slate-500"><span className="text-indigo-400">@bob:</span> Yes! The core routing speeds look incredible.</p>
                  {userObj?.tier === 'PREMIUM' ? (
                    <div className="bg-cyan-950/20 p-1.5 rounded border border-cyan-500/10 text-cyan-400 text-[10px] leading-relaxed">
                      🔒 <span className="font-semibold text-emerald-400">E2EE Chat Active:</span> Local decrypted message: <span className="text-slate-300">"Nexus operator secret payload: 0x4a9fb2..."</span>
                    </div>
                  ) : (
                    <p className="text-slate-500 italic text-[10px]">* Message encryption active at rest. Upgrade account to enable end-to-end cryptographic key decoding.</p>
                  )}
                </div>
              </div>
            )}

            {selectedAppOrigin === 'mycanvaslab.com' && (
              <div className="space-y-2">
                <p className="text-slate-400 italic">Dynamic Canvas Nodes:</p>
                <div className="bg-slate-950 p-2.5 rounded border border-slate-900 flex items-center justify-between">
                  <span className="text-slate-300">Vector Render Engine:</span>
                  <span className={`font-bold uppercase ${userObj?.tier === 'PREMIUM' ? 'text-cyan-400' : 'text-slate-500'}`}>
                    {userObj?.tier === 'PREMIUM' ? '🚀 High-Performance GPU Nodes' : '🐌 Standard CPU Render (Restricted)'}
                  </span>
                </div>
              </div>
            )}

            {selectedAppOrigin === 'whispertech.net' && (
              <div className="space-y-2">
                <p className="text-slate-400 italic">WhisperTech Advanced Settings:</p>
                <div className="bg-slate-950 p-2.5 rounded border border-slate-900 space-y-1.5">
                  <p className="text-slate-300 flex justify-between">
                    <span>Tech Support Tier:</span>
                    <span className="font-bold">{userObj?.tier === 'PREMIUM' ? '⚡ Premium VIP (0-fee)' : 'Standard Queue'}</span>
                  </p>
                </div>
              </div>
            )}

            {selectedAppOrigin === 'utubemail.com' && (
              <div className="space-y-2">
                <p className="text-slate-400 italic">Simulated UTubeMail Inbox:</p>
                <div className="bg-slate-950 p-2.5 rounded border border-slate-900 space-y-1">
                  <p className="text-slate-300 flex justify-between">
                    <span>Assigned Handle:</span>
                    <span className="font-bold text-cyan-400">{userObj?.email}</span>
                  </p>
                  <p className="text-slate-300 flex justify-between">
                    <span>Encrypted Mailbox Capacity:</span>
                    <span className="font-bold">{userObj?.tier === 'PREMIUM' ? 'Elastic Unlimited' : 'Standard 5GB'}</span>
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* App Status Details Footer */}
          <div className="mt-4 border-t border-slate-950 pt-2 grid grid-cols-2 gap-2 text-[10px] text-slate-500">
            <div>
              <span>ENCRYPTION ARCHITECT:</span>
              <p className="font-semibold text-slate-400 uppercase">{userObj?.encryptionLevel}</p>
            </div>
            <div className="text-right">
              <span>STORAGE QUOTA:</span>
              <p className="font-semibold text-slate-400 max-w-[150px] truncate ml-auto">{userObj?.storageProfile}</p>
            </div>
          </div>
        </div>

        {/* Refresh Client action button */}
        <div className="flex items-center justify-between border-t border-slate-900 pt-2.5 mt-auto">
          <span className="font-mono text-[9px] text-slate-600">
            CORS Restrict: Allowed origin matches key domain list.
          </span>
          {userObj?.adSupported && (
            <button
              onClick={fetchClientAd}
              disabled={isLoading || !apiKeyConfig}
              className="flex items-center gap-1 rounded bg-slate-900 px-3 py-1 font-mono text-[10px] text-slate-300 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
              id="btn_client_reload"
            >
              <RefreshCw className={`h-3 w-3 ${isLoading ? 'animate-spin' : ''}`} />
              RELOAD PAGE
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
