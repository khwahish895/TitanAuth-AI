
export type AuthView = 'login' | 'register' | 'forgot-password' | 'dashboard' | 'profile';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string;
  createdAt: string;
  lastLogin: string;
  mfaEnabled: boolean;
  securityScore: number;
}

export interface SecurityEvent {
  id: string;
  type: 'login' | 'password_change' | 'mfa_toggle' | 'suspicious_activity';
  status: 'success' | 'warning' | 'error';
  timestamp: string;
  location: string;
  device: string;
  details: string;
}

export interface AIAnalysisResult {
  score: number;
  threatLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  summary: string;
  recommendations: string[];
}
