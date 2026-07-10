/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ApiKeyConfig } from '../types';
import { ShieldAlert, Key, Plus, Lock, Globe, Server, CheckCircle2, RefreshCw } from 'lucide-react';

interface SecurityConsoleProps {
  apiKeys: ApiKeyConfig[];
  onToggleKey: (key: string) => void;
  onProvisionKey: (appName: string, origin: string, rateLimit: number) => void;
  onAddSystemLog: (log: any) => void;
}

export default function SecurityConsole({ apiKeys, onToggleKey, onProvisionKey, onAddSystemLog }: SecurityConsoleProps) {
  // Provisioning form state
  const [appName, setAppName] = useState('');
  const [origin, setOrigin] = useState('');
  const [rateLimit, setRateLimit] = useState(60);
  const [isProvisioning, setIsProvisioning] = useState(false);

  // Playground tester state
  const [testKey, setTestKey] = useState('');
  const [testOrigin, setTestOrigin] = useState('');
  const [testResult, setTestResult] = useState<any>(null);
  const [testLoading, setTestLoading] = useState(false);

  const handleSubmitProvision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName || !origin) return;
    setIsProvisioning(true);
    try {
      await onProvisionKey(appName, origin, rateLimit);
      setAppName('');
      setOrigin('');
      setRateLimit(60);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProvisioning(false);
    }
  };

  const handleTestKey = async () => {
    setTestLoading(true);
    setTestResult(null);
    try {
      const response = await fetch(`/api/v1/validate-key`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey: testKey, origin: testOrigin }),
      });
      const data = await response.json();
      setTestResult(data);
    } catch (err) {
      setTestResult({ error: 'Network failure communicating with router.' });
    } finally {
      setTestLoading(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3" id="security_console_section">
      {/* Left panel: Key Generator */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-sm" id="key_generator_block">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <Key className="h-5 w-5 text-cyan-400" />
          <h2 className="font-mono text-sm font-bold tracking-wider text-slate-100 uppercase">
            Provision API Key
          </h2>
        </div>

        <form onSubmit={handleSubmitProvision} className="mt-4 space-y-4 font-mono text-xs">
          <div>
            <label className="block text-slate-400 mb-1">CONNECTING APPLICATION NAME</label>
            <input
              type="text"
              placeholder="e.g., UTubeChat Messenger"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 outline-none focus:border-cyan-500/50"
              required
              id="input_app_name"
            />
          </div>

          <div>
            <label className="block text-slate-400 mb-1">ALLOWED INCOMING ORIGIN (CORS DOMAIN)</label>
            <input
              type="text"
              placeholder="e.g., utubechat.com"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 outline-none focus:border-cyan-500/50"
              required
              id="input_origin"
            />
            <p className="mt-1 text-[10px] text-slate-500">
              Only requests initiated from this domain will bypass CORS checks.
            </p>
          </div>

          <div>
            <label className="block text-slate-400 mb-1">RATE LIMIT (REQUESTS / MIN)</label>
            <select
              value={rateLimit}
              onChange={(e) => setRateLimit(Number(e.target.value))}
              className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 outline-none focus:border-cyan-500/50"
              id="input_rate_limit"
            >
              <option value={30}>30 req/min (Standard Profile)</option>
              <option value={60}>60 req/min (Premium Profile)</option>
              <option value={120}>120 req/min (High-Performance Core)</option>
              <option value={500}>500 req/min (Enterprise Bypass)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isProvisioning || !appName || !origin}
            className="w-full flex items-center justify-center gap-2 rounded bg-cyan-500/10 border border-cyan-500/40 py-2.5 font-bold text-cyan-400 hover:bg-cyan-500/20 disabled:opacity-40 cursor-pointer"
            id="btn_submit_key"
          >
            <Plus className="h-4 w-4" />
            {isProvisioning ? 'GENERATING SECURE TOKEN...' : 'AUTHORIZE CONNECTING APP'}
          </button>
        </form>
      </div>

      {/* Middle panel: Credentials Register list */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-sm lg:col-span-2" id="key_register_block">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-cyan-400" />
            <h2 className="font-mono text-sm font-bold tracking-wider text-slate-100 uppercase">
              API Credentials Registry
            </h2>
          </div>
          <span className="font-mono text-[10px] text-slate-500">
            Total Authorized: {apiKeys.length} keys
          </span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-2 font-medium">APPLICATION / DOMAIN</th>
                <th className="pb-2 font-medium">CRYPTOGRAPHIC SECRET KEY</th>
                <th className="pb-2 font-medium">RATE BOUNDS</th>
                <th className="pb-2 font-medium">API HITS</th>
                <th className="pb-2 font-medium text-right">CREDENTIAL STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {apiKeys.map((key) => (
                <tr key={key.key} className="hover:bg-slate-950/20">
                  <td className="py-3 pr-2">
                    <p className="font-medium text-slate-200">{key.appName}</p>
                    <p className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Globe className="h-2.5 w-2.5 text-slate-500" />
                      {key.origin}
                    </p>
                  </td>
                  <td className="py-3 font-mono text-[11px] pr-2">
                    <div className="flex items-center gap-1.5 bg-slate-950 px-2 py-1 rounded border border-slate-800 max-w-[200px] overflow-hidden truncate text-cyan-400">
                      <code>{key.key}</code>
                    </div>
                  </td>
                  <td className="py-3 text-slate-300 pr-2">
                    {key.rateLimitPerMinute} req/min
                  </td>
                  <td className="py-3 text-cyan-400 font-semibold pr-2">
                    {key.usageCount.toLocaleString()}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => onToggleKey(key.key)}
                      className={`rounded px-2 py-1 text-[10px] font-bold tracking-wider cursor-pointer transition ${
                        key.status === 'ACTIVE'
                          ? 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                          : 'bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-500/20'
                      }`}
                      id={`btn_toggle_key_${key.key.substring(key.key.length - 5)}`}
                    >
                      {key.status}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom sandbox panel: Router CORS simulator */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-5 backdrop-blur-sm lg:col-span-3 mt-4" id="router_sandbox_block">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Server className="h-5 w-5 text-cyan-400" />
            <h2 className="font-mono text-sm font-bold tracking-wider text-slate-100 uppercase">
              Interactive HTTP Header Sandbox & CORS Simulator
            </h2>
          </div>
          <span className="font-mono text-[10px] text-slate-400 flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Vite / Express Core Gateway Proxy Online
          </span>
        </div>

        <div className="mt-4 grid gap-6 md:grid-cols-2">
          {/* Header Input variables */}
          <div className="space-y-4 font-mono text-xs">
            <p className="text-slate-400 leading-relaxed">
              Test how the central system handles CORS and verifies application keys. Choose a key from the registry above, input any custom origin header, and send the request.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-slate-400 mb-1">X-COMMANDNEXUS-API-KEY</label>
                <select
                  value={testKey}
                  onChange={(e) => setTestKey(e.target.value)}
                  className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 outline-none focus:border-cyan-500/50"
                  id="select_sandbox_key"
                >
                  <option value="">-- Choose Key to Mimic --</option>
                  {apiKeys.map(k => (
                    <option key={k.key} value={k.key}>{k.appName} ({k.key.substring(0, 15)}...)</option>
                  ))}
                  <option value="invalid_cyber_key_999">INVALID_FAKE_KEY_0x112</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">SEC-FETCH-ORIGIN HEADER</label>
                <input
                  type="text"
                  placeholder="e.g., utubechat.com"
                  value={testOrigin}
                  onChange={(e) => setTestOrigin(e.target.value)}
                  className="w-full rounded border border-slate-800 bg-slate-950 px-3 py-2 text-slate-200 outline-none focus:border-cyan-500/50"
                  id="input_sandbox_origin"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const firstKey = apiKeys[0];
                  if (firstKey) {
                    setTestKey(firstKey.key);
                    setTestOrigin(firstKey.origin);
                  }
                }}
                className="rounded border border-slate-800 bg-slate-950 px-3 py-1.5 hover:bg-slate-900 text-[10px] text-slate-400"
              >
                Set Correct Match Case
              </button>
              <button
                type="button"
                onClick={() => {
                  const firstKey = apiKeys[0];
                  if (firstKey) {
                    setTestKey(firstKey.key);
                    setTestOrigin('roguehackerdomain.net');
                  }
                }}
                className="rounded border border-slate-800 bg-slate-950 px-3 py-1.5 hover:bg-slate-900 text-[10px] text-slate-400"
              >
                Set Rogue Origin Case
              </button>
              <button
                type="button"
                onClick={() => {
                  setTestKey('invalid_cyber_key_999');
                  setTestOrigin('utubechat.com');
                }}
                className="rounded border border-slate-800 bg-slate-950 px-3 py-1.5 hover:bg-slate-900 text-[10px] text-slate-400"
              >
                Set Malicious Key Case
              </button>
            </div>

            <button
              onClick={handleTestKey}
              disabled={testLoading || !testKey}
              className="flex items-center justify-center gap-1.5 rounded bg-cyan-500 px-4 py-2.5 font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-50 cursor-pointer w-full text-center"
              id="btn_execute_sandbox"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${testLoading ? 'animate-spin' : ''}`} />
              {testLoading ? 'VERIFYING CREDENTIAL SIGNATURES...' : 'SEND SANDBOX HTTP REQUEST'}
            </button>
          </div>

          {/* Sandbox Response Output */}
          <div className="rounded bg-slate-950 p-4 border border-slate-800 font-mono text-xs flex flex-col justify-between" id="sandbox_output_container">
            <div>
              <p className="text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-1.5 mb-2">
                Gateway HTTP Response Log
              </p>
              {testResult ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-400">Status:</span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${testResult.isValid ? 'bg-emerald-950 text-emerald-400' : 'bg-red-950 text-red-400'}`}>
                      {testResult.isValid ? '200 OK (CORS PASSED)' : '403 FORBIDDEN (CORS BLOCKED)'}
                    </span>
                  </div>
                  <pre className="text-slate-300 overflow-x-auto bg-slate-900 p-3 rounded text-[11px] border border-slate-800 max-h-[160px] whitespace-pre-wrap leading-relaxed">
                    {JSON.stringify(testResult, null, 2)}
                  </pre>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-center text-slate-600">
                  <ShieldAlert className="h-8 w-8 text-slate-700 mb-2 animate-bounce" />
                  <p>Send a request from the left to view simulated CORS router response & trace logging lines.</p>
                </div>
              )}
            </div>

            {testResult && (
              <p className="text-[10px] text-slate-500 pt-3 border-t border-slate-800 mt-2">
                * Real-time network trace sent from proxy. This action was broadcasted to system logs console.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
