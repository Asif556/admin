import React, { useState, useEffect } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Users, Zap, AlertCircle, TrendingUp, Moon, Sun, Sparkles } from 'lucide-react';
import UserAnalytics from './components/UserAnalytics';
import EndpointAnalytics from './components/EndpointAnalytics';
import './tailwind.css';
import './animations.css';
const API_BASE = 'http://localhost:8008';

// Types
interface KPIData {
  totalCalls: number;
  totalTokens: number;
  activeUsers: number;
  avgTokensPerCall: number;
  errorRate: number;
}

interface CallData {
  timestamp: string;
  count: number;
  time?: string;
}

interface TokenBucket {
  bucket: string;
  count: number;
}

interface ErrorData {
  total: number;
  rate: number;
  recent: Array<{ timestamp: string; count: number }>;
}

// Utility to fetch data
const fetchMetrics = async (endpoint: string) => {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`);
    if (!response.ok) throw new Error('Network error');
    return await response.json();
  } catch (error) {
    console.error(`Error fetching ${endpoint}:`, error);
    return null;
  }
};

// KPI Card Component
interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  trend?: string;
  isDark: boolean;
}

const KpiCard: React.FC<KpiCardProps> = ({ title, value, subtitle, icon: Icon, trend, isDark }) => {
  const gradients = [
    'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%)',
    'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(236, 72, 153, 0.2) 100%)',
    'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(6, 182, 212, 0.2) 100%)',
    'linear-gradient(135deg, rgba(251, 146, 60, 0.2) 0%, rgba(239, 68, 68, 0.2) 100%)'
  ];
  const gradient = gradients[Math.floor(Math.random() * gradients.length)];

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-6 hover-lift animate-fadeIn transition-all duration-300 min-h-[160px] flex flex-col justify-between ${isDark ? 'bg-gray-800/60 border-gray-700/50' : 'bg-white/80 border-gray-200/60'
        }`}
      style={{
        background: isDark
          ? `linear-gradient(135deg, rgba(31, 41, 55, 0.8) 0%, rgba(17, 24, 39, 0.9) 100%), ${gradient}`
          : `linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(249, 250, 251, 0.8) 100%), ${gradient}`,
        backdropFilter: 'blur(20px)'
      }}
    >
      {/* Glow effect */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full blur-3xl -z-10"></div>

      <div className="flex items-start justify-between relative z-10">
        <div className="flex-1">
          <p className={`text-xs font-semibold mb-3 uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            {title}
          </p>
          <h3 className={`text-4xl font-bold mb-2 bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent`}>
            {value}
          </h3>
          {subtitle && (
            <p className={`text-sm mt-1 font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{subtitle}</p>
          )}
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-3 rounded-xl shadow-lg hover-scale">
          <Icon className="w-7 h-7 text-white" />
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center text-sm pt-3 border-t border-gray-700/30">
          <TrendingUp className="w-4 h-4 text-green-500 mr-2" />
          <span className="text-green-500 font-semibold">{trend}</span>
          <span className={`ml-2 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>vs last week</span>
        </div>
      )}
    </div>
  );
};

// Main Dashboard Component
const App: React.FC = () => {
  const [isDark, setIsDark] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'endpoints'>('overview');
  const [kpis, setKpis] = useState<KPIData | null>(null);
  const [callsData, setCallsData] = useState<CallData[]>([]);
  const [tokensData, setTokensData] = useState<TokenBucket[]>([]);
  const [errorsData, setErrorsData] = useState<ErrorData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);

      const [kpisRes, callsRes, tokensRes, errorsRes] = await Promise.all([
        fetchMetrics('/metrics/kpis'),
        fetchMetrics('/metrics/calls'),
        fetchMetrics('/metrics/tokens/distribution'),
        fetchMetrics('/metrics/errors')
      ]);

      if (kpisRes) setKpis(kpisRes);
      if (callsRes) {
        const formatted = callsRes.map((item: CallData) => ({
          ...item,
          time: new Date(item.timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
          })
        }));
        setCallsData(formatted);
      }
      if (tokensRes) setTokensData(tokensRes);
      if (errorsRes) setErrorsData(errorsRes);

      setLoading(false);
    };

    loadData();

    const interval = setInterval(loadData, 300000);
    return () => clearInterval(interval);
  }, []);

  const formatNumber = (num: number | undefined | null): string => {
    if (num === undefined || num === null) return '0';
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toLocaleString();
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${isDark ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' : 'bg-gradient-to-br from-gray-50 via-white to-gray-50'} flex items-center justify-center`}>
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            <div className="absolute inset-0 w-20 h-20 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto" style={{ animationDirection: 'reverse', animationDuration: '1s' }}></div>
          </div>
          <div className="flex items-center gap-2 justify-center">
            <Sparkles className="w-5 h-5 text-blue-500 animate-pulse" />
            <p className={`text-lg font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Loading amazing metrics...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' : 'bg-gradient-to-br from-gray-50 via-white to-gray-50'} transition-all duration-500 relative overflow-x-hidden`}>
      {/* Animated background gradient */}
      <div className="fixed inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-0 -left-4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-floatUp"></div>
        <div className="absolute top-0 -right-4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-floatUp" style={{ animationDelay: '1s' }}></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-floatUp" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Header */}
      <header className={`relative ${isDark ? 'bg-gray-800/80 border-gray-700/50' : 'bg-white/80 border-gray-200/50'} border-b sticky top-0 z-50 backdrop-blur-xl transition-all`}>
        {/* Gradient accent line */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 animate-gradientShift"></div>

        <div className="max-w-full px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="animate-slideInRight">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    AI Browser Analytics
                  </h1>
                  <p className={`text-sm mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Real-time metrics dashboard
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 animate-slideInRight stagger-1">
              <button
                onClick={() => setIsDark(!isDark)}
                className={`p-3 rounded-xl transition-all hover-lift ${isDark
                  ? 'bg-gradient-to-br from-gray-700 to-gray-600 hover:from-gray-600 hover:to-gray-500'
                  : 'bg-gradient-to-br from-gray-100 to-gray-200 hover:from-gray-200 hover:to-gray-300'
                  }`}
              >
                {isDark ? (
                  <Sun className="w-5 h-5 text-yellow-400" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-700" />
                )}
              </button>
              <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${isDark ? 'bg-gray-700/50' : 'bg-gray-100/80'
                }`}>
                <div className="relative">
                  <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
                  <div className="absolute inset-0 w-2.5 h-2.5 bg-green-500 rounded-full animate-ping"></div>
                </div>
                <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Live</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className={`${isDark ? 'bg-gray-800/80 border-gray-700/50' : 'bg-white/80 border-gray-200/50'} border-b backdrop-blur-xl`}>
        <div className="max-w-full px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-8 relative">
            {['overview', 'users', 'endpoints'].map((tab) => {
              const labels = { overview: 'Overview', users: 'User Analytics', endpoints: 'Endpoint Analytics' };
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as typeof activeTab)}
                  className={`relative py-4 px-2 font-semibold text-sm transition-all ${isActive
                    ? 'text-transparent bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text'
                    : isDark
                      ? 'text-gray-400 hover:text-gray-200'
                      : 'text-gray-500 hover:text-gray-900'
                    }`}
                >
                  {labels[tab as keyof typeof labels]}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full animate-slideInRight"></span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'overview' && (
          <>
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <KpiCard
                title="Total API Calls"
                value={formatNumber(kpis?.totalCalls)}
                subtitle="All time"
                icon={Activity}
                trend="+12.5%"
                isDark={isDark}
              />
              <KpiCard
                title="Total Tokens Used"
                value={formatNumber(kpis?.totalTokens)}
                subtitle={`Avg: ${formatNumber(kpis?.avgTokensPerCall)} per call`}
                icon={Zap}
                isDark={isDark}
              />
              <KpiCard
                title="Active Users"
                value={formatNumber(kpis?.activeUsers)}
                subtitle="Last 24 hours"
                icon={Users}
                trend="+8.3%"
                isDark={isDark}
              />
              <KpiCard
                title="Error Rate"
                value={`${kpis?.errorRate || 0}%`}
                subtitle={`${errorsData?.total || 0} total errors`}
                icon={AlertCircle}
                isDark={isDark}
              />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
              {/* API Calls Over Time */}
              <div className={`lg:col-span-2 relative overflow-hidden rounded-2xl border p-6 hover-lift animate-fadeIn stagger-1 ${isDark ? 'bg-gray-800/50 border-gray-700/50' : 'bg-white/80 border-gray-200'
                }`} style={{ backdropFilter: 'blur(20px)' }}>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      API Calls Over Time
                    </h2>
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Last 24 Hours</p>
                  </div>
                  <div className="px-3 py-1 rounded-lg bg-blue-500/10 text-blue-500 text-sm font-medium">
                    Live
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={callsData}>
                    <defs>
                      <linearGradient id="colorCalls" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} opacity={0.3} />
                    <XAxis
                      dataKey="time"
                      stroke={isDark ? '#9ca3af' : '#6b7280'}
                      fontSize={12}
                      tickMargin={10}
                    />
                    <YAxis
                      stroke={isDark ? '#9ca3af' : '#6b7280'}
                      fontSize={12}
                      tickMargin={10}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? 'rgba(31, 41, 55, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                        border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
                        borderRadius: '12px',
                        padding: '12px 16px',
                        color: isDark ? '#fff' : '#000',
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)'
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="url(#lineGradient)"
                      strokeWidth={3}
                      dot={{ fill: '#3b82f6', r: 5, strokeWidth: 2, stroke: '#fff' }}
                      activeDot={{ r: 7, stroke: '#fff', strokeWidth: 2 }}
                      fill="url(#colorCalls)"
                    />
                    <defs>
                      <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                      </linearGradient>
                    </defs>
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Token Distribution */}
              <div className={`relative overflow-hidden rounded-2xl border p-6 hover-lift animate-fadeIn stagger-2 ${isDark ? 'bg-gray-800/50 border-gray-700/50' : 'bg-white/80 border-gray-200'
                }`} style={{ backdropFilter: 'blur(20px)' }}>
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-2xl"></div>
                <h2 className={`text-xl font-bold mb-4 relative z-10 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Token Distribution
                </h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={tokensData}>
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#ec4899" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} opacity={0.3} />
                    <XAxis
                      dataKey="bucket"
                      stroke={isDark ? '#9ca3af' : '#6b7280'}
                      fontSize={11}
                      angle={-45}
                      textAnchor="end"
                      height={70}
                    />
                    <YAxis
                      stroke={isDark ? '#9ca3af' : '#6b7280'}
                      fontSize={12}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? 'rgba(31, 41, 55, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                        border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
                        borderRadius: '12px',
                        padding: '12px 16px',
                        color: isDark ? '#fff' : '#000',
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)'
                      }}
                    />
                    <Bar
                      dataKey="count"
                      fill="url(#barGradient)"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Errors Table */}
            <div className={`mt-6 relative overflow-hidden rounded-2xl border p-6 animate-fadeIn stagger-3 ${isDark ? 'bg-gray-800/50 border-gray-700/50' : 'bg-white/80 border-gray-200'
              }`} style={{ backdropFilter: 'blur(20px)' }}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
                <div>
                  <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Recent Errors</h2>
                  <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Last 2 hours</p>
                </div>
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${isDark ? 'bg-red-500/10 text-red-400' : 'bg-red-50 text-red-600'
                  }`}>
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">{errorsData?.total || 0} Total</span>
                </div>
              </div>
              <div className="space-y-2">
                {errorsData?.recent && errorsData.recent.length > 0 ? (
                  errorsData.recent.map((error, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center justify-between py-4 px-4 rounded-xl transition-all hover:scale-[1.02] ${isDark ? 'bg-gray-700/30 hover:bg-gray-700/50' : 'bg-gray-50 hover:bg-gray-100'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-2.5 h-2.5 bg-red-500 rounded-full"></div>
                          <div className="absolute inset-0 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></div>
                        </div>
                        <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                          {new Date(error.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className={`px-3 py-1 rounded-lg text-sm font-semibold ${isDark ? 'bg-red-500/20 text-red-400' : 'bg-red-100 text-red-600'
                        }`}>
                        {error.count} errors
                      </div>
                    </div>
                  ))
                ) : (
                  <div className={`text-center py-12 rounded-xl ${isDark ? 'bg-gray-700/20' : 'bg-gray-50'
                    }`}>
                    <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-3">
                      <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className={`text-base font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      No errors in the last 2 hours
                    </p>
                    <p className={`text-sm mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                      System is running smoothly
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer Note */}
            <div className={`mt-8 text-center`}>
              <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-full ${isDark ? 'bg-gray-800/50 border border-gray-700/50' : 'bg-white/80 border border-gray-200'
                }`} style={{ backdropFilter: 'blur(20px)' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Last updated: {new Date().toLocaleTimeString()}
                  </span>
                </div>
                <div className={`w-px h-4 ${isDark ? 'bg-gray-700' : 'bg-gray-300'}`}></div>
                <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  Auto-refresh: 5m
                </span>
              </div>
            </div>
          </>
        )}

        {activeTab === 'users' && <UserAnalytics isDark={isDark} />}

        {activeTab === 'endpoints' && <EndpointAnalytics isDark={isDark} />}
      </main>
    </div>
  );
};

export default App;