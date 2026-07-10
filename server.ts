/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import crypto from 'crypto';
import { User, ApiKeyConfig, LedgerTransaction, AdCampaign, ApiLog } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory master state database
let users: User[] = [
  {
    id: 'usr_1',
    name: 'Nexus Core Operator',
    handle: 'nexusos',
    tier: 'PREMIUM',
    email: 'nexusos@utubemail.com',
    adSupported: false,
    storageProfile: 'Elastic Multi-Terabyte Secure Cloud',
    encryptionLevel: 'E2EE Private Client-Pair',
    e2ePublicKey: '04a6217dfbc088...',
    e2ePrivateKey: 'hidden_client_decryption_key',
    walletEth: '0x3Fd5A2c1B40428e97c6F634A7d3A8E0F1Cd4bFE1',
    walletSol: 'D1XpYwEaG3Qz7F6V9mNpRtZyK5vSwX8gNqT6C4u7b1mP',
    walletBtc: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    walletPol: '0x7e29FdCa3EFE89d7dB8B7b4F8D9EAEB9fE896791',
    balanceNexus: 125000,
    balanceBtc: 0.45,
    balanceEth: 4.2,
    balanceSol: 88.0,
    balanceMat: 500.0,
    role: 'ADMIN',
  },
  {
    id: 'usr_2',
    name: 'Alice Vance',
    handle: 'alice',
    tier: 'STANDARD',
    email: 'alice@gmail.com',
    adSupported: true,
    storageProfile: 'Standard 5GB Encrypted Disk Quota',
    encryptionLevel: 'AES-256 Server',
    walletEth: '0x9E8Bd35Fd40428a2a78B634Ad42Cd3B9f2C4E0A1',
    walletSol: 'H78kLaZyE1Qp9W4v8cXnTyF7mNpRt6u2vSg9B4K7dB3e',
    walletBtc: 'bc1q9d7e34kfhw69sl40shvty6lhgejk88eha7s9g',
    walletPol: '0x32A4BdfCd89c7dB83eF8e932C4AEEB99E8F9e120',
    balanceNexus: 450,
    balanceBtc: 0.0,
    balanceEth: 0.05,
    balanceSol: 2.5,
    balanceMat: 12.0,
    role: 'USER',
  },
  {
    id: 'usr_3',
    name: 'Bob Sterling',
    handle: 'bob',
    tier: 'STANDARD',
    email: 'bob@yahoo.com',
    adSupported: true,
    storageProfile: 'Standard 5GB Encrypted Disk Quota',
    encryptionLevel: 'AES-256 Server',
    walletEth: '0x6eFdCA2c89BFE9D73b4F4d14E0FAEB9fE8967AEE',
    walletSol: 'M9nPtyK4SwX8u7b1R2v6G3Qz5Vb9S4wEaG7NqT6CfdKe',
    walletBtc: 'bc1q88hskw92kdygjrsq6lhgert0sh6dfjhx9k7ldf',
    walletPol: '0x1A2BdEfb8CDe89d7dBAF8D79EE9fE8934CDE192e',
    balanceNexus: 15,
    balanceBtc: 0.0,
    balanceEth: 0.0,
    balanceSol: 0.1,
    balanceMat: 0.0,
    role: 'USER',
  },
  {
    id: 'usr_4',
    name: 'Cyber Ads Inc.',
    handle: 'cybermerchant',
    tier: 'PREMIUM',
    email: 'merchant@cyberads.org',
    adSupported: false,
    storageProfile: 'Advanced Enterprise Cloud Storage',
    encryptionLevel: 'AES-256 Server',
    walletEth: '0xFdB4C0A19E8Bd35Fd78B634Ad42Cd3B9f2C4E09E',
    walletSol: 'K5vSwX8gNqT6C4u7b1mPD1XpYwEaG3Qz7F6V9mNpRtZy',
    walletBtc: 'bc1qdygjrsqtzq2n0yrf2493p83kkfjhx0wlhxy2kg',
    walletPol: '0xEB9fE8967917e29FdCa3EFE89d7dB8B7b4F8D9EAE',
    balanceNexus: 8200,
    balanceBtc: 1.2,
    balanceEth: 14.5,
    balanceSol: 240.0,
    balanceMat: 1850.0,
    role: 'ADVERTISER',
  }
];

let apiKeys: ApiKeyConfig[] = [
  {
    key: 'nexus_key_utubechat_7f39a',
    appName: 'UTubeChat App',
    origin: 'utubechat.com',
    createdAt: '2026-06-01T12:00:00Z',
    status: 'ACTIVE',
    rateLimitPerMinute: 60,
    usageCount: 1420,
  },
  {
    key: 'nexus_key_canvaslab_bc120',
    appName: 'MyCanvasLab Designer',
    origin: 'mycanvaslab.com',
    createdAt: '2026-06-15T09:30:00Z',
    status: 'ACTIVE',
    rateLimitPerMinute: 120,
    usageCount: 894,
  },
  {
    key: 'nexus_key_whispertech_9d8e1',
    appName: 'WhisperTech Security Suite',
    origin: 'whispertech.net',
    createdAt: '2026-06-20T14:45:00Z',
    status: 'ACTIVE',
    rateLimitPerMinute: 30,
    usageCount: 3122,
  },
  {
    key: 'nexus_key_utubemail_e39aa',
    appName: 'UTubeMail Gateway',
    origin: 'utubemail.com',
    createdAt: '2026-06-25T11:15:00Z',
    status: 'ACTIVE',
    rateLimitPerMinute: 100,
    usageCount: 512,
  },
];

let ledgerTransactions: LedgerTransaction[] = [
  {
    id: 'tx_1001',
    timestamp: '2026-07-08T10:14:00Z',
    fromUser: '@cybermerchant',
    toUser: '@nexusos',
    amount: 1500,
    asset: 'NEXUS',
    type: 'LEDGER_TRANSFER',
    gasPaid: '0.0000 NEXUS (In-House)',
    status: 'SUCCESS',
  },
  {
    id: 'tx_1002',
    timestamp: '2026-07-08T11:32:00Z',
    fromUser: 'External Web3',
    toUser: '@nexusos',
    amount: 0.15,
    asset: 'BTC',
    type: 'WEB3_DEPOSIT',
    gasPaid: '0.00012 BTC (Bitcoin Network)',
    status: 'SUCCESS',
    blockHash: '00000000000000000001479abcf3e27161bce98df89c20a1bc7e8912eab3f01c',
  },
  {
    id: 'tx_1003',
    timestamp: '2026-07-08T13:45:00Z',
    fromUser: '@alice',
    toUser: 'Nexus Treasury',
    amount: 50,
    asset: 'NEXUS',
    type: 'PREMIUM_UPGRADE',
    gasPaid: '0.0000 NEXUS (In-House)',
    status: 'SUCCESS',
  },
];

let adCampaigns: AdCampaign[] = [
  {
    id: 'ad_1',
    advertiserName: '@cybermerchant',
    title: '🌐 Decentralized Hackathon Summer 2026',
    description: 'Build on Ethereum & Solana. $250,000 in prizes. Join the nexus dev ecosystem!',
    targetLink: 'https://commandnexus.net/hackathon',
    bidPerImpression: 1.5,
    budgetRemaining: 150,
    totalImpressions: 420,
    imageUrl: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=400&q=80',
    status: 'ACTIVE',
  },
  {
    id: 'ad_2',
    advertiserName: '@cybermerchant',
    title: '🔒 WhisperTech Enterprise Security Protocol',
    description: 'Zero-knowledge end-to-end encryption suites tailored for digital organizations. Guard your secrets today.',
    targetLink: 'https://whispertech.net/enterprise',
    bidPerImpression: 2.5,
    budgetRemaining: 320,
    totalImpressions: 180,
    imageUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=400&q=80',
    status: 'ACTIVE',
  },
  {
    id: 'ad_3',
    advertiserName: '@cybermerchant',
    title: '🎨 CanvasLab Pro: AI-Assisted Art Editor',
    description: 'Transform vector graphics instantly with high-performance rendering nodes. Exclusive discount inside.',
    targetLink: 'https://mycanvaslab.com/premium',
    bidPerImpression: 0.8,
    budgetRemaining: 40,
    totalImpressions: 710,
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80',
    status: 'ACTIVE',
  },
];

let apiLogs: ApiLog[] = [
  {
    id: 'log_1',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    method: 'GET',
    route: '/api/v1/ads?slot=sidebar_top',
    origin: 'utubechat.com',
    apiKeyUsed: 'nexus_key_utubechat_7f39a',
    status: 200,
    message: 'CORS verification OK. Served high-bid ad campaign [Decentralized Hackathon]. Deducted 1.5 NEXUS budget.',
    isCorsPassed: true,
  },
  {
    id: 'log_2',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    method: 'POST',
    route: '/api/v1/ledger/validate-tx',
    origin: 'mycanvaslab.com',
    apiKeyUsed: 'nexus_key_canvaslab_bc120',
    status: 200,
    message: 'API Signature OK. Verified ACID transfer compliance for @cybermerchant (Zero-gas consensus).',
    isCorsPassed: true,
  },
];

// Server Log helper
function addLog(method: string, route: string, origin: string, apiKeyUsed: string, status: number, message: string, isCorsPassed: boolean) {
  const newLog: ApiLog = {
    id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
    timestamp: new Date().toISOString(),
    method,
    route,
    origin,
    apiKeyUsed,
    status,
    message,
    isCorsPassed,
  };
  apiLogs.unshift(newLog);
  // Keep logs at max 100 entries
  if (apiLogs.length > 100) {
    apiLogs.pop();
  }
}

// REST GET Global state
app.get('/api/state', (req, res) => {
  res.json({
    users,
    apiKeys,
    ledgerTransactions,
    adCampaigns,
    apiLogs,
  });
});

// REST POST Provision API Key
app.post('/api/keys/provision', (req, res) => {
  const { appName, origin, rateLimit } = req.body;
  if (!appName || !origin) {
    return res.status(400).json({ error: 'AppName and Origin are required fields.' });
  }

  const generatedKey = 'nexus_key_' + appName.toLowerCase().replace(/[^a-z0-9]/g, '') + '_' + crypto.randomBytes(4).toString('hex');
  const newKey: ApiKeyConfig = {
    key: generatedKey,
    appName,
    origin,
    createdAt: new Date().toISOString(),
    status: 'ACTIVE',
    rateLimitPerMinute: Number(rateLimit) || 60,
    usageCount: 0,
  };

  apiKeys.unshift(newKey);
  addLog('POST', '/api/keys/provision', 'commandnexus.net (Core Portal)', 'System Root Admin', 201, `Provisioned new cryptographic credentials for [${appName}] targeting origin [${origin}].`, true);
  res.status(201).json(newKey);
});

// REST POST Toggle API Key Status
app.post('/api/keys/toggle', (req, res) => {
  const { key } = req.body;
  const existing = apiKeys.find(k => k.key === key);
  if (!existing) {
    return res.status(404).json({ error: 'API key not found.' });
  }

  existing.status = existing.status === 'ACTIVE' ? 'REVOKED' : 'ACTIVE';
  addLog('POST', `/api/keys/toggle?key=${key.slice(0, 15)}...`, 'commandnexus.net (Core Portal)', 'System Root Admin', 200, `Key status toggled to [${existing.status}] for [${existing.appName}].`, true);
  res.json(existing);
});

// REST POST Toggle User Account Tier (ACID & Storage reconfiguration)
app.post('/api/users/tier', (req, res) => {
  const { userId } = req.body;
  const user = users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const prevTier = user.tier;
  if (user.tier === 'STANDARD') {
    user.tier = 'PREMIUM';
    user.adSupported = false;
    user.storageProfile = 'Elastic Multi-Terabyte Secure Cloud';
    user.encryptionLevel = 'E2EE Private Client-Pair';
    user.email = `${user.handle}@utubemail.com`; // Dynamic premium handle domain!
    user.e2ePublicKey = crypto.randomBytes(32).toString('hex');
    user.e2ePrivateKey = crypto.randomBytes(32).toString('hex');
  } else {
    user.tier = 'STANDARD';
    user.adSupported = true;
    user.storageProfile = 'Standard 5GB Encrypted Disk Quota';
    user.encryptionLevel = 'AES-256 Server';
    user.email = `${user.handle}@gmail.com`; // Falls back to standard email format
    user.e2ePublicKey = undefined;
    user.e2ePrivateKey = undefined;
  }

  addLog('POST', `/api/users/tier?userId=${userId}`, 'commandnexus.net (Core Portal)', 'System Root Admin', 200, `Migrated user [${user.name} / @${user.handle}] from [${prevTier}] to [${user.tier}]. Adjusted global encryption rules, storage thresholds, and programmatic ad visibility profile.`, true);
  res.json(user);
});

// REST POST In-House Ledger Transaction (ACID compliant server transfers)
app.post('/api/ledger/transfer', (req, res) => {
  const { fromHandle, toHandle, amount, asset } = req.body;
  
  if (!fromHandle || !toHandle || !amount || amount <= 0 || !asset) {
    return res.status(400).json({ error: 'Invalid transaction parameters. Fields are incomplete.' });
  }

  // Find sender and receiver
  const sender = users.find(u => `@${u.handle}` === fromHandle || u.handle === fromHandle);
  const receiver = users.find(u => `@${u.handle}` === toHandle || u.handle === toHandle);

  if (!sender) {
    return res.status(404).json({ error: `Sender handle [${fromHandle}] could not be found in active user registries.` });
  }
  if (!receiver) {
    return res.status(404).json({ error: `Receiver handle [${toHandle}] could not be found in active user registries.` });
  }

  if (sender.handle === receiver.handle) {
    return res.status(400).json({ error: 'Sender and receiver handles cannot be identical.' });
  }

  // Asset validation & balance verification (Atomic balance verification to prevent double spend)
  if (asset === 'NEXUS') {
    if (sender.balanceNexus < amount) {
      return res.status(400).json({ error: `Insufficient ledger balance. Sender @${sender.handle} has only ${sender.balanceNexus} NEXUS, requested transfer: ${amount} NEXUS.` });
    }
    // Transaction Atomicity (Both updates executed or none)
    sender.balanceNexus -= amount;
    receiver.balanceNexus += amount;
  } else if (asset === 'ETH') {
    if (sender.balanceEth < amount) return res.status(400).json({ error: `Insufficient ledger balance. Sender @${sender.handle} has only ${sender.balanceEth} ETH.` });
    sender.balanceEth -= amount;
    receiver.balanceEth += amount;
  } else if (asset === 'BTC') {
    if (sender.balanceBtc < amount) return res.status(400).json({ error: `Insufficient ledger balance. Sender @${sender.handle} has only ${sender.balanceBtc} BTC.` });
    sender.balanceBtc -= amount;
    receiver.balanceBtc += amount;
  } else if (asset === 'SOL') {
    if (sender.balanceSol < amount) return res.status(400).json({ error: `Insufficient ledger balance. Sender @${sender.handle} has only ${sender.balanceSol} SOL.` });
    sender.balanceSol -= amount;
    receiver.balanceSol += amount;
  } else if (asset === 'MATIC') {
    if (sender.balanceMat < amount) return res.status(400).json({ error: `Insufficient ledger balance. Sender @${sender.handle} has only ${sender.balanceMat} MATIC.` });
    sender.balanceMat -= amount;
    receiver.balanceMat += amount;
  } else {
    return res.status(400).json({ error: `Unsupported financial ledger asset: [${asset}].` });
  }

  const transaction: LedgerTransaction = {
    id: 'tx_' + (1000 + ledgerTransactions.length + 1),
    timestamp: new Date().toISOString(),
    fromUser: `@${sender.handle}`,
    toUser: `@${receiver.handle}`,
    amount: Number(amount),
    asset,
    type: 'LEDGER_TRANSFER',
    gasPaid: '0.0000 NEXUS (In-House Hub Bypass)',
    status: 'SUCCESS',
  };

  ledgerTransactions.unshift(transaction);
  addLog('POST', '/api/ledger/transfer', 'commandnexus.net (Financial Bridge)', 'Ledger Oracle Engine', 200, `Atomic ledger transfer authorized: @${sender.handle} transferred ${amount} ${asset} to @${receiver.handle}. Zero-Gas consensus bypass enabled. Balances updated successfully.`, true);
  res.json({ success: true, transaction, sender, receiver });
});

// REST POST Simulate Web3 Block Polling & Deposit (State B Bridge)
app.post('/api/ledger/poll-web3', (req, res) => {
  const { userId, asset } = req.body;
  const user = users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found in nexus registry.' });
  }

  // Simulate picking random deposit size
  let depositAmount = 0;
  let wallet = '';
  let blockHash = '00000000' + crypto.randomBytes(28).toString('hex');
  let networkName = '';

  if (asset === 'BTC') {
    depositAmount = Number((Math.random() * 0.1 + 0.01).toFixed(4));
    user.balanceBtc = Number((user.balanceBtc + depositAmount).toFixed(4));
    wallet = user.walletBtc;
    networkName = 'Bitcoin Mainnet';
  } else if (asset === 'ETH') {
    depositAmount = Number((Math.random() * 1.5 + 0.1).toFixed(3));
    user.balanceEth = Number((user.balanceEth + depositAmount).toFixed(3));
    wallet = user.walletEth;
    networkName = 'Ethereum Virtual Machine';
  } else if (asset === 'SOL') {
    depositAmount = Number((Math.random() * 15 + 1).toFixed(2));
    user.balanceSol = Number((user.balanceSol + depositAmount).toFixed(2));
    wallet = user.walletSol;
    networkName = 'Solana SVM Node';
  } else if (asset === 'MATIC') {
    depositAmount = Number((Math.random() * 100 + 10).toFixed(1));
    user.balanceMat = Number((user.balanceMat + depositAmount).toFixed(1));
    wallet = user.walletPol;
    networkName = 'Polygon POS Network';
  } else {
    return res.status(400).json({ error: 'Unsupported Web3 asset.' });
  }

  const transaction: LedgerTransaction = {
    id: 'tx_web3_' + crypto.randomBytes(4).toString('hex'),
    timestamp: new Date().toISOString(),
    fromUser: `Web3 Pool Node (Inbound)`,
    toUser: `@${user.handle}`,
    amount: depositAmount,
    asset,
    type: 'WEB3_DEPOSIT',
    gasPaid: `${(depositAmount * 0.001).toFixed(6)} ${asset} (${networkName} fee)`,
    status: 'SUCCESS',
    blockHash,
  };

  ledgerTransactions.unshift(transaction);
  addLog(
    'POST', 
    `/api/ledger/poll-web3?user=@${user.handle}`, 
    'public-rpc.web3aggregator.io', 
    'NEXUS Web3 Oracle', 
    200, 
    `Oracle polling success: Detected multi-chain ledger deposit of ${depositAmount} ${asset} on ${networkName} into deposit address [${wallet.slice(0, 8)}...]. Credited in-app balance dynamically. Block Hash: ${blockHash.slice(0, 20)}...`, 
    true
  );

  res.json({ success: true, user, depositAmount, transaction });
});

// REST POST Create Ad Campaign
app.post('/api/ads/campaign', (req, res) => {
  const { advertiserHandle, title, description, targetLink, bidAmount, budget } = req.body;
  if (!advertiserHandle || !title || !description || !targetLink || !bidAmount || !budget) {
    return res.status(400).json({ error: 'Missing campaign specification criteria.' });
  }

  const merchant = users.find(u => `@${u.handle}` === advertiserHandle || u.handle === advertiserHandle);
  if (!merchant) {
    return res.status(444).json({ error: `Advertiser account [${advertiserHandle}] does not exist.` });
  }

  if (merchant.balanceNexus < budget) {
    return res.status(400).json({ error: `Insufficient token balance to fund ad campaign. Merchant @${merchant.handle} has only ${merchant.balanceNexus} NEXUS, requested budget: ${budget} NEXUS.` });
  }

  // Deduct from advertiser atomically to escrow
  merchant.balanceNexus -= budget;

  const newCampaign: AdCampaign = {
    id: 'ad_' + (adCampaigns.length + 1),
    advertiserName: `@${merchant.handle}`,
    title,
    description,
    targetLink,
    bidPerImpression: Number(bidAmount),
    budgetRemaining: Number(budget),
    totalImpressions: 0,
    imageUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&q=80',
    status: 'ACTIVE',
  };

  adCampaigns.unshift(newCampaign);

  // Log campaign creation ledger line
  const transaction: LedgerTransaction = {
    id: 'tx_' + (1000 + ledgerTransactions.length + 1),
    timestamp: new Date().toISOString(),
    fromUser: `@${merchant.handle}`,
    toUser: 'Ad Campaign Escrow',
    amount: Number(budget),
    asset: 'NEXUS',
    type: 'AD_CAMPAIGN_BUY',
    gasPaid: '0.0000 NEXUS (In-House Network Fee)',
    status: 'SUCCESS',
  };
  ledgerTransactions.unshift(transaction);

  addLog('POST', '/api/ads/campaign', 'commandnexus.net (Ad Portal)', 'Programmatic Ad Manager', 201, `Advertiser @${merchant.handle} created new programmatic campaign [${title}] with a bidding rate of ${bidAmount} NEXUS/imp. Escrowed ${budget} NEXUS from advertiser wallet.`, true);
  res.status(201).json(newCampaign);
});

// REST GET Programmatic ad network server stream `/api/v1/ads`
// Requires API Key (CORS-checked rate-limited client request mock)
app.get('/api/v1/ads', (req, res) => {
  const apiKey = req.query.apiKey as string || req.headers['authorization'] as string;
  const originHeader = req.query.origin as string || req.headers['origin'] as string || 'unknown';

  if (!apiKey) {
    addLog('GET', '/api/v1/ads', originHeader, 'NONE', 401, `Blocked unauthorized fetch request. Client failed to supply standard COMMANDNEXUS_API_KEY.`, false);
    return res.status(401).json({ error: 'CORS Block: Unauthorized access request. Missing COMMANDNEXUS_API_KEY credentials.' });
  }

  const keyConfig = apiKeys.find(k => k.key === apiKey);
  if (!keyConfig) {
    addLog('GET', '/api/v1/ads', originHeader, apiKey.slice(0, 15) + '...', 403, `Blocked unauthorized access. Key token does not exist in registry.`, false);
    return res.status(403).json({ error: 'CORS Block: Invalid API Key token credentials provided.' });
  }

  if (keyConfig.status === 'REVOKED') {
    addLog('GET', '/api/v1/ads', originHeader, keyConfig.key.slice(0, 15) + '...', 403, `Blocked access. Cryptographic key [${keyConfig.appName}] has been suspended or revoked.`, false);
    return res.status(403).json({ error: 'CORS Block: This API Key has been revoked or suspended by root administrator.' });
  }

  // CORS check simulation
  if (originHeader !== 'unknown' && !originHeader.includes(keyConfig.origin)) {
    addLog('GET', '/api/v1/ads', originHeader, keyConfig.key.slice(0, 15) + '...', 403, `CORS Security violation! Application origin [${originHeader}] does not match API Key register bounds [${keyConfig.origin}].`, false);
    return res.status(403).json({ error: `CORS Policy Block: Origin domain mismatch. Active API Key scope bounds are strictly restricted to '${keyConfig.origin}' requests.` });
  }

  // Usage rate limit tracking
  keyConfig.usageCount += 1;

  // Smart bidding selection: Choose active campaigns with remaining budget, sorted by highest bid
  const candidateCampaigns = adCampaigns.filter(c => c.status === 'ACTIVE' && c.budgetRemaining >= c.bidPerImpression);

  if (candidateCampaigns.length === 0) {
    addLog('GET', '/api/v1/ads', originHeader, keyConfig.key.slice(0, 15) + '...', 200, `Programmatic request processed successfully. No active bids with sufficient budget available. Served empty reserve canvas.`, true);
    return res.json({ status: 'no_ads_available', ad: null });
  }

  // Sort by bid rate descending (Highest Bid wins slot)
  candidateCampaigns.sort((a, b) => b.bidPerImpression - a.bidPerImpression);
  const winningAd = candidateCampaigns[0];

  // Micro-transaction deduction (ACID budget reduction)
  winningAd.budgetRemaining = Number((winningAd.budgetRemaining - winningAd.bidPerImpression).toFixed(2));
  winningAd.totalImpressions += 1;

  // Let's identify the advertiser account to transfer from, and send it to the 'Network Treasury' or similar
  const advertiserUser = users.find(u => `@${u.handle}` === winningAd.advertiserName);

  if (winningAd.budgetRemaining < winningAd.bidPerImpression) {
    winningAd.status = 'DEPLETED';
  }

  // Log atomic micro-transaction
  const microTx: LedgerTransaction = {
    id: 'tx_micro_' + crypto.randomBytes(4).toString('hex'),
    timestamp: new Date().toISOString(),
    fromUser: winningAd.advertiserName,
    toUser: `Platform Network Earnings (${keyConfig.appName})`,
    amount: winningAd.bidPerImpression,
    asset: 'NEXUS',
    type: 'AD_IMPRESSION_DEDUCTION',
    gasPaid: '0.0000 NEXUS (Micro-Ledger)',
    status: 'SUCCESS',
  };
  ledgerTransactions.unshift(microTx);

  addLog(
    'GET', 
    '/api/v1/ads', 
    originHeader, 
    keyConfig.key.slice(0, 15) + '...', 
    200, 
    `CORS Validation OK. Client [${keyConfig.appName}] served ad campaign ID [${winningAd.id}] ("${winningAd.title.slice(0, 20)}..."). Winning bid of ${winningAd.bidPerImpression} NEXUS deducted from campaign balance. Impressions updated.`, 
    true
  );

  res.json({
    status: 'success',
    clientApp: keyConfig.appName,
    ad: {
      id: winningAd.id,
      title: winningAd.title,
      description: winningAd.description,
      imageUrl: winningAd.imageUrl,
      targetLink: winningAd.targetLink,
      bidPerImpression: winningAd.bidPerImpression,
    }
  });
});

// REST POST Validate Key Endpoint directly
app.post('/api/v1/validate-key', (req, res) => {
  const { apiKey, origin } = req.body;
  if (!apiKey) {
    return res.status(400).json({ error: 'Missing apiKey parameter.' });
  }

  const config = apiKeys.find(k => k.key === apiKey);
  if (!config) {
    return res.status(404).json({ error: 'API credential key could not be resolved.', isValid: false });
  }

  const isOriginMatch = !origin || origin.includes(config.origin) || config.origin.includes(origin);

  if (!isOriginMatch) {
    return res.json({
      isValid: false,
      reason: `CORS policy violation: Client origin domain does not match allowed key restriction [${config.origin}]`,
      appName: config.appName,
    });
  }

  if (config.status !== 'ACTIVE') {
    return res.json({
      isValid: false,
      reason: `Key status code error: The selected credential key is currently marked as [${config.status}]`,
      appName: config.appName,
    });
  }

  res.json({
    isValid: true,
    appName: config.appName,
    originAllowed: config.origin,
    rateLimitPerMinute: config.rateLimitPerMinute,
  });
});

// Start routing setup
async function startServer() {
  // Vite middleware for dev mode
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
