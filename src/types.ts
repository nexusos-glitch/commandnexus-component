/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type AccountTier = 'STANDARD' | 'PREMIUM';

export interface User {
  id: string;
  name: string;
  handle: string;
  tier: AccountTier;
  email: string;
  adSupported: boolean;
  storageProfile: string;
  encryptionLevel: 'AES-256 Server' | 'E2EE Private Client-Pair';
  e2ePublicKey?: string;
  e2ePrivateKey?: string;
  walletEth: string;
  walletSol: string;
  walletBtc: string;
  walletPol: string;
  balanceNexus: number;
  balanceBtc: number;
  balanceEth: number;
  balanceSol: number;
  balanceMat: number;
  role: 'USER' | 'ADVERTISER' | 'ADMIN';
}

export interface ApiKeyConfig {
  key: string;
  appName: string;
  origin: string;
  createdAt: string;
  status: 'ACTIVE' | 'REVOKED';
  rateLimitPerMinute: number;
  usageCount: number;
}

export interface LedgerTransaction {
  id: string;
  timestamp: string;
  fromUser: string;
  toUser: string;
  amount: number;
  asset: string;
  type: 'LEDGER_TRANSFER' | 'WEB3_DEPOSIT' | 'WEB3_WITHDRAWAL' | 'PREMIUM_UPGRADE' | 'AD_CAMPAIGN_BUY' | 'AD_IMPRESSION_DEDUCTION';
  gasPaid: string;
  status: 'SUCCESS' | 'FAILED';
  blockHash?: string;
}

export interface AdCampaign {
  id: string;
  advertiserName: string;
  title: string;
  description: string;
  targetLink: string;
  bidPerImpression: number;
  budgetRemaining: number;
  totalImpressions: number;
  imageUrl: string;
  status: 'ACTIVE' | 'PAUSED' | 'DEPLETED';
}

export interface ApiLog {
  id: string;
  timestamp: string;
  method: string;
  route: string;
  origin: string;
  apiKeyUsed: string;
  status: number;
  message: string;
  isCorsPassed: boolean;
}
