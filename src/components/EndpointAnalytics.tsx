import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Clock, AlertTriangle, Zap } from 'lucide-react';
import '../animations.css';

const API_BASE = 'http://localhost:8008';

interface EndpointStat {
    endpoint: string;
    totalCalls: number;
    totalTokens: number;
    avgDuration: number;
    errorRate: number;
}

interface EndpointAnalyticsProps {
    isDark: boolean;
}

const EndpointAnalytics: React.FC<EndpointAnalyticsProps> = ({ isDark }) => {
    const [endpoints, setEndpoints] = useState<EndpointStat[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadEndpoints();
        const interval = setInterval(loadEndpoints, 300000); // Refresh every 5 minutes
        return () => clearInterval(interval);
    }, []);

    const loadEndpoints = async () => {
        try {
            const response = await fetch(`${API_BASE}/metrics/endpoints`);
            if (response.ok) {
                const data = await response.json();
                setEndpoints(data);
            }
        } catch (error) {
            console.error('Error loading endpoints:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatNumber = (num: number): string => {
        if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
        if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
        return num.toLocaleString();
    };

    if (loading) {
        return (
            <div className={`relative overflow-hidden rounded-2xl border p-8 animate-fadeIn ${isDark ? 'bg-gray-800/50 border-gray-700/50' : 'bg-white/80 border-gray-200'
                }`} style={{ backdropFilter: 'blur(20px)' }}>
                <div className="text-center">
                    <div className="relative inline-block">
                        <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
                        <div className="absolute inset-0 w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1s' }}></div>
                    </div>
                    <p className={`mt-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Loading endpoint analytics...</p>
                </div>
            </ div>
        );
    }

    // Prepare chart data
    const chartData = endpoints.slice(0, 10).map(ep => ({
        name: ep.endpoint.substring(0, 20) + (ep.endpoint.length > 20 ? '...' : ''),
        calls: ep.totalCalls,
    }));

    return (
        <div className="space-y-6">
            {/* Chart */}
            <div className={`relative overflow-hidden rounded-2xl border p-6 animate-fadeIn hover-lift ${isDark ? 'bg-gray-800/50 border-gray-700/50' : 'bg-white/80 border-gray-200'
                }`} style={{ backdropFilter: 'blur(20px)' }}>
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            API Endpoint Usage
                        </h2>
                        <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            Top {endpoints.length} endpoints by call volume
                        </p>
                    </div>
                    <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                        <Activity className="w-6 h-6 text-white" />
                    </div>
                </div>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                        <defs>
                            <linearGradient id="endpointGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#3b82f6" />
                                <stop offset="100%" stopColor="#8b5cf6" />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} opacity={0.3} />
                        <XAxis
                            dataKey="name"
                            stroke={isDark ? '#9ca3af' : '#6b7280'}
                            fontSize={11}
                            angle={-45}
                            textAnchor="end"
                            height={80}
                        />
                        <YAxis stroke={isDark ? '#9ca3af' : '#6b7280'} fontSize={12} />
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
                        <Bar dataKey="calls" fill="url(#endpointGradient)" radius={[8, 8, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Endpoint List */}
            <div className={`relative overflow-hidden rounded-2xl border p-6 animate-fadeIn stagger-1 hover-lift ${isDark ? 'bg-gray-800/50 border-gray-700/50' : 'bg-white/80 border-gray-200'
                }`} style={{ backdropFilter: 'blur(20px)' }}>
                <h3 className={`text-xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    Detailed Endpoint Statistics
                </h3>
                <div className="space-y-4">
                    {endpoints.length === 0 ? (
                        <div className={`text-center py-12 rounded-xl ${isDark ? 'bg-gray-700/30' : 'bg-gray-50'
                            }`}>
                            <Activity className={`w-12 h-12 mx-auto mb-2 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />
                            <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>No endpoint data available yet</p>
                        </div>
                    ) : (
                        endpoints.map((endpoint, idx) => (
                            <div
                                key={idx}
                                className={`rounded-xl p-5 transition-all hover-lift animate-fadeIn ${isDark ? 'bg-gray-700/40 hover:bg-gray-700/60' : 'bg-gray-50 hover:bg-gray-100'
                                    }`}
                                style={{ animationDelay: `${idx * 0.05}s` }}
                            >
                                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                                    {/* Endpoint Name */}
                                    <div className="flex-1">
                                        <h4 className={`font-mono text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                            {endpoint.endpoint}
                                        </h4>
                                    </div>

                                    {/* Stats Grid */}
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                        {/* Total Calls */}
                                        <div className="flex items-center gap-3">
                                            <Activity className="text-blue-500" size={18} />
                                            <div>
                                                <p className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Calls</p>
                                                <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                    {formatNumber(endpoint.totalCalls)}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Total Tokens */}
                                        <div className="flex items-center gap-3">
                                            <Zap className="text-yellow-500" size={18} />
                                            <div>
                                                <p className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Tokens</p>
                                                <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                    {formatNumber(endpoint.totalTokens)}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Avg Duration */}
                                        <div className="flex items-center gap-3">
                                            <Clock className="text-green-500" size={18} />
                                            <div>
                                                <p className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Avg Time</p>
                                                <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                    {Math.round(endpoint.avgDuration)}ms
                                                </p>
                                            </div>
                                        </div>

                                        {/* Error Rate */}
                                        <div className="flex items-center gap-3">
                                            <AlertTriangle className={endpoint.errorRate > 5 ? 'text-red-500' : 'text-gray-400'} size={18} />
                                            <div>
                                                <p className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Errors</p>
                                                <p className={`font-semibold ${endpoint.errorRate > 5 ? 'text-red-500' : isDark ? 'text-white' : 'text-gray-900'
                                                    }`}>
                                                    {endpoint.errorRate.toFixed(1)}%
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Progress Bar with Gradient */}
                                <div className="mt-4">
                                    <div className={`h-1.5 ${isDark ? 'bg-gray-600' : 'bg-gray-200'} rounded-full overflow-hidden`}>
                                        <div
                                            className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transition-all duration-300"
                                            style={{
                                                width: `${Math.min((endpoint.totalCalls / Math.max(...endpoints.map(e => e.totalCalls))) * 100, 100)}%`
                                            }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default EndpointAnalytics;
