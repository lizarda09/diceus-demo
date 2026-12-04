export interface Account {
  id: number;
  name: string;
  status: string;
  segment: string;
  owner: string;
  lineOfBusiness: string;
  premium: number;
  ratedPremium: number;
  renewalDate: string;
  riskScore: number;
  lossRatio: number;
  appetite: string;
  triage: number;
  winnability: number;
  premiumGrowth: number;
  broker: string;
  underwriter: string;
  existingAccountNo: string;
  compliance: string;
  address: string;
}
export interface Policy {
  id: number;
  accountId: number;
  policyNo: string;
  lob: string;
  premium: number;
  status: string;
  effective: string;
  expiration: string;
  expiringTech?: number | null;
  expiringPremium?: number | null;
  renewalToTech?: number | null;
  renewalTech?: number | null;
  renewalPremium?: number | null;
  rateChange?: number | null;
  lossRatio?: number | null;
}
export interface WorkItem {
  id: number;
  originator: string;
  type: string;
  line: string;
  account: string;
  createdAt: string;
  initial: string;
  status: string;
  queueGroup: 'Assigned' | 'Pending' | 'Referral';
}
export interface NewsItem {
  id: number;
  title: string;
  source: string;
  publishedAt: string;
  category: string;
}
export interface PortfolioGoal {
  name: string;
  kind: 'loss-ratio' | 'retention' | 'financial';
  target: number;
  actual: number;
  progress: number;
  targetPosition?: number;
  actualPosition?: number;
  targetLabel: string;
  actualLabel: string;
  resultLabel: string;
}
export interface PerformancePoint {
  accountId: number;
  period: string;
  premium: number;
}
export interface Recommendation {
  id: number;
  accountId: number;
  kind: 'strength' | 'risk' | 'action';
  title: string;
  detail: string;
  impact: string;
}
export interface Message {
  id: number;
  accountId: number;
  author: string;
  initial: string;
  time: string;
  text: string;
  attachments: string[];
}
