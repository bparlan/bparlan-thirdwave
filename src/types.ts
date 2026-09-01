export interface ConsultTier {
  title: string;
  duration: string;
  description: string;
  cta: string;
}

export interface OnChainAddressInfo {
  address: string;
  label: string;
}

export interface ConsultServiceData {
  title: string;
  intro: string;
  tiers: ConsultTier[];
  onChainSupport: Record<string, OnChainAddressInfo>;
}

export interface SocialLink {
  name: string;
  url: string;
  category: 'Social' | 'Writing' | 'Formality' | 'Community' | 'Aggregator';
  description?: string;
  icon?: string;
}

export interface ActiveEngagement {
  title: string;
  url: string;
  description: string;
  category: 'The Engine' | 'The Fortress' | 'The Vault';
  problem: string;
  architecture: string;
  repository: string;
}

export interface EducationalOffer {
  title: string;
  url: string;
  description: string;
  annotation?: string;
}

export interface Web3ResearchItem {
  title: string;
  summary: string;
  url: string;
  date?: string;
}

export interface TimelineEvent {
  period: string;
  role: string;
  location: string;
  description: string;
}

export interface WalletAddress {
  chain: string;
  symbol: string;
  address: string;
  label: string;
}

export interface CollaborationPartner {
  name: string;
  role: string;
  description: string;
  url?: string;
}
