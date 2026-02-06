
import React, { useState, useEffect, useCallback } from 'react';
import { AuthView, User, SecurityEvent, AIAnalysisResult } from './types';
import { Button, Input, Card, Badge, Modal } from './components/UI';
import { analyzeSecurityProfile, evaluatePasswordStrength } from './services/geminiService';

const MOCK_USER: User = {
  id: 'usr_1',
  name: 'Alex Rivera',
  email: 'alex.rivera@example.com',
  avatar: 'https://picsum.photos/seed/alex/128/128',
  createdAt: '2023-10-15T08:00:00Z',
  lastLogin: new Date().toISOString(),
  mfaEnabled: true,
  securityScore: 92
};

const MOCK_EVENTS: SecurityEvent[] = [
  { id: '1', type: 'login', status: 'success', timestamp: new Date(Date.now() - 3600000).toISOString(), location: 'San Francisco, CA', device: 'Chrome / macOS', details: 'Successful session initiation' },
  { id: '2', type: 'suspicious_activity', status: 'warning', timestamp: new Date(Date.now() - 86400000).toISOString(), location: 'Mumbai, IN', device: 'Firefox / Linux', details: 'Failed login attempt from unrecognized location' },
  { id: '3', type: 'password_change', status: 'success', timestamp: new Date(Date.now() - 604800000).toISOString(), location: 'San Francisco, CA', device: 'Chrome / macOS', details: 'Manual security update' },
];

const App: React.FC = () => {
  const [view, setView] = useState<AuthView>('login');
  const [user, setUser] = useState<User | null>(null);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [events, setEvents] = useState<SecurityEvent[]>(MOCK_EVENTS);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-login for demo if persistent session was set (simulated)
  useEffect(() => {
    const saved = localStorage.getItem('titan_auth_user');
    if (saved) {
      const u = JSON.parse(saved);
      setUser(u);
      setView('dashboard');
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    // Simulate delay
    setTimeout(() => {
      if (loginEmail === 'demo@titan.ai' || loginEmail.includes('@')) {
        const loggedUser = { ...MOCK_USER, email: loginEmail || 'demo@titan.ai' };
        setUser(loggedUser);
        localStorage.setItem('titan_auth_user', JSON.stringify(loggedUser));
        setView('dashboard');
      } else {
        setError('Invalid credentials. Please try again.');
      }
      setIsLoading(false);
    }, 1200);
  };

  const handleLogout = () => {
    localStorage.removeItem('titan_auth_user');
    setUser(null);
    setView('login');
    setAiAnalysis(null);
  };

  const triggerSecurityAnalysis = useCallback(async () => {
    if (!user) return;
    setIsAiAnalyzing(true);
    const result = await analyzeSecurityProfile(user, events);
    setAiAnalysis(result);
    setIsAiAnalyzing(false);
  }, [user, events]);

  useEffect(() => {
    if (view === 'dashboard' && user && !aiAnalysis) {
      triggerSecurityAnalysis();
    }
  }, [view, user, aiAnalysis, triggerSecurityAnalysis]);

  const renderLogin = () => (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background blobs */}
      <div className="absolute top-0 -left-4 w-72 h-72 bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute top-0 -right-4 w-72 h-72 bg-purple-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-8 left-20 w-72 h-72 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

      <Card className="w-full max-w-md relative z-10 border-indigo-500/10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600/10 rounded-2xl mb-4 border border-indigo-500/20">
            <svg className="w-8 h-8 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8-0v4h8z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-500">TitanAuth AI</h1>
          <p className="text-zinc-500 mt-2">Intelligent Security Infrastructure</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <Input 
            label="Work Email" 
            placeholder="name@company.com" 
            type="email" 
            required
            value={loginEmail}
            onChange={(e) => setLoginEmail(e.target.value)}
          />
          <Input 
            label="Password" 
            placeholder="••••••••" 
            type="password" 
            required
            value={loginPass}
            onChange={(e) => setLoginPass(e.target.value)}
          />
          
          {error && <p className="text-sm text-red-400 text-center bg-red-500/10 py-2 rounded-lg border border-red-500/20">{error}</p>}

          <Button type="submit" className="w-full py-3" disabled={isLoading}>
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Authenticating...
              </>
            ) : 'Sign In'}
          </Button>
        </form>

        <div className="mt-8 pt-6 border-t border-zinc-800 flex flex-col gap-4 text-center">
          <button onClick={() => setView('forgot-password')} className="text-sm text-zinc-400 hover:text-indigo-400 transition-colors">
            Forgot your password?
          </button>
          <p className="text-sm text-zinc-500">
            Don't have an account? <button onClick={() => setView('register')} className="text-indigo-400 font-medium hover:underline">Request Access</button>
          </p>
        </div>
      </Card>
      
      <div className="mt-8 text-zinc-600 text-xs flex items-center gap-4">
        <span>Protected by Titan Sentinel v4.0</span>
        <span className="w-1 h-1 bg-zinc-800 rounded-full"></span>
        <span>256-bit Encryption</span>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div className="min-h-screen bg-zinc-950 flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 flex flex-col p-6 hidden md:flex">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8-0v4h8z" />
            </svg>
          </div>
          <span className="font-bold text-lg tracking-tight">TitanAuth</span>
        </div>

        <nav className="flex-1 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-indigo-600/10 text-indigo-400 font-medium border border-indigo-600/20">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
            Dashboard
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A10.003 10.003 0 0012 3m0 18a10.003 10.003 0 01-9.571-5.939l-.092-.054a10.003 10.003 0 019.663-5.939z" /></svg>
            Security Events
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            Profile
          </button>
        </nav>

        <div className="mt-auto pt-6 border-t border-zinc-800">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-8 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-30">
          <h2 className="text-xl font-semibold">Overview</h2>
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
               <img src={user?.avatar} alt="Avatar" className="w-8 h-8 rounded-full border-2 border-zinc-950 ring-1 ring-zinc-800" />
            </div>
            <span className="text-sm font-medium text-zinc-300 hidden sm:inline">{user?.name}</span>
          </div>
        </header>

        <div className="p-8 space-y-8 overflow-y-auto">
          {/* AI Security Alert Banner */}
          {aiAnalysis && (
            <div className={`relative overflow-hidden rounded-2xl border ${aiAnalysis.threatLevel === 'Low' ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-amber-500/20 bg-amber-500/5'} p-6`}>
              <div className="absolute top-0 right-0 p-4">
                <Badge variant={aiAnalysis.threatLevel === 'Low' ? 'success' : 'warning'}>AI ANALYSIS: {aiAnalysis.threatLevel.toUpperCase()}</Badge>
              </div>
              <div className="flex items-start gap-6">
                <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${aiAnalysis.threatLevel === 'Low' ? 'bg-emerald-500/10' : 'bg-amber-500/10'}`}>
                  <svg className={`w-6 h-6 ${aiAnalysis.threatLevel === 'Low' ? 'text-emerald-500' : 'text-amber-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-zinc-100">Intelligent Security Audit</h3>
                  <p className="text-zinc-400 text-sm max-w-2xl leading-relaxed">{aiAnalysis.summary}</p>
                  <div className="pt-4 flex flex-wrap gap-2">
                    {aiAnalysis.recommendations.map((rec, i) => (
                      <span key={i} className="px-3 py-1 bg-zinc-900 rounded-lg text-xs text-zinc-400 border border-zinc-800">
                        • {rec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Stats Column */}
            <div className="lg:col-span-1 space-y-8">
              <Card className="border-indigo-500/10">
                <div className="text-center">
                  <span className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Security Score</span>
                  <div className="mt-4 relative inline-flex items-center justify-center">
                    <svg className="w-32 h-32 transform -rotate-90">
                      <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-zinc-800" />
                      <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={364} strokeDashoffset={364 - (364 * (aiAnalysis?.score || 90)) / 100} className="text-indigo-500 transition-all duration-1000 ease-out" />
                    </svg>
                    <span className="absolute text-3xl font-bold mono">{aiAnalysis?.score || '--'}</span>
                  </div>
                  <p className="mt-4 text-xs text-zinc-500">Your profile is more secure than 88% of users.</p>
                  <Button variant="ghost" className="mt-6 w-full text-xs" onClick={triggerSecurityAnalysis} disabled={isAiAnalyzing}>
                    {isAiAnalyzing ? 'Running Audit...' : 'Re-run AI Diagnosis'}
                  </Button>
                </div>
              </Card>

              <Card>
                <h3 className="font-semibold mb-6 flex items-center gap-2">
                  <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8-0v4h8z" /></svg>
                  Quick Actions
                </h3>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full text-sm justify-start">Change Security Keys</Button>
                  <Button variant="outline" className="w-full text-sm justify-start">Rotate Recovery Codes</Button>
                  <Button variant="danger" className="w-full text-sm justify-start">De-authorize All Sessions</Button>
                </div>
              </Card>
            </div>

            {/* Activity Table */}
            <div className="lg:col-span-2">
              <Card className="h-full">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="font-semibold text-lg tracking-tight">Recent Security Activity</h3>
                  <Button variant="ghost" className="text-xs">Export CSV</Button>
                </div>
                <div className="space-y-6">
                  {events.map((event) => (
                    <div key={event.id} className="group flex items-center gap-4 p-3 rounded-xl hover:bg-zinc-800/30 transition-all border border-transparent hover:border-zinc-800">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        event.status === 'success' ? 'bg-emerald-500/10 text-emerald-500' : 
                        event.status === 'warning' ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-500'
                      }`}>
                        {event.type === 'login' && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>}
                        {event.type === 'password_change' && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>}
                        {event.type === 'suspicious_activity' && <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-zinc-100 truncate">{event.details}</p>
                          <span className="text-[10px] text-zinc-500 mono whitespace-nowrap">{new Date(event.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-xs text-zinc-500 mt-1">{event.device} • {event.location}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );

  return (
    <div className="selection:bg-indigo-500/30">
      {view === 'login' ? renderLogin() : 
       view === 'dashboard' ? renderDashboard() : 
       <div className="min-h-screen flex items-center justify-center text-zinc-500">
         View "{view}" is under construction. 
         <button onClick={() => setView('login')} className="ml-2 text-indigo-400">Go Back</button>
       </div>
      }
    </div>
  );
};

export default App;
