import React, { useState, useEffect } from 'react';
import { Users, TrendingUp, AlertCircle, Activity } from 'lucide-react';
import '../animations.css';

const API_BASE = 'http://localhost:8008';

interface UserStats {
    email: string;
    totalCalls: number;
    totalTokens: number;
    totalErrors: number;
    lastActive: string;
}

interface UserAnalyticsProps {
    isDark: boolean;
}

const UserAnalytics: React.FC<UserAnalyticsProps> = ({ isDark }) => {
    const [users, setUsers] = useState<UserStats[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState<string | null>(null);
    const [userDetails, setUserDetails] = useState<any>(null);

    useEffect(() => {
        loadUsers();
        const interval = setInterval(loadUsers, 300000); // Refresh every 5 minutes
        return () => clearInterval(interval);
    }, []);

    const loadUsers = async () => {
        try {
            const response = await fetch(`${API_BASE}/metrics/users`);
            if (response.ok) {
                const data = await response.json();
                setUsers(data);
            }
        } catch (error) {
            console.error('Error loading users:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadUserDetails = async (email: string) => {
        try {
            const response = await fetch(`${API_BASE}/metrics/users/${encodeURIComponent(email)}`);
            if (response.ok) {
                const data = await response.json();
                setUserDetails(data);
                setSelectedUser(email);
            }
        } catch (error) {
            console.error('Error loading user details:', error);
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
                    <p className={`mt-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Loading user analytics...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* User List */}
            <div className={`relative overflow-hidden rounded-2xl border p-6 animate-fadeIn hover-lift ${isDark ? 'bg-gray-800/50 border-gray-700/50' : 'bg-white/80 border-gray-200'
                }`} style={{ backdropFilter: 'blur(20px)' }}>
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            User Analytics
                        </h2>
                        <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                            {users.length} active users
                        </p>
                    </div>
                    <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                        <Users className="w-6 h-6 text-white" />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className={`border-b ${isDark ? 'border-gray-700/50' : 'border-gray-200'}`}>
                                <th className={`px-4 py-4 text-left text-sm font-bold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>User</th>
                                <th className={`px-4 py-4 text-left text-sm font-bold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Total Calls</th>
                                <th className={`px-4 py-4 text-left text-sm font-bold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Total Tokens</th>
                                <th className={`px-4 py-4 text-left text-sm font-bold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Errors</th>
                                <th className={`px-4 py-4 text-left text-sm font-bold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Last Active</th>
                                <th className="px-4 py-4"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className={`px-4 py-12 text-center`}>
                                        <div className={`inline-flex flex-col items-center px-6 py-4 rounded-xl ${isDark ? 'bg-gray-700/30' : 'bg-gray-50'
                                            }`}>
                                            <Users className={`w-12 h-12 mb-2 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />
                                            <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>No user data available yet</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                users.map((user, idx) => (
                                    <tr
                                        key={user.email}
                                        className={`border-b ${isDark ? 'border-gray-700/30 hover:bg-gray-700/30' : 'border-gray-100 hover:bg-gray-50'} transition-all cursor-pointer animate-fadeIn`}
                                        onClick={() => loadUserDetails(user.email)}
                                        style={{ animationDelay: `${idx * 0.05}s` }}
                                    >
                                        <td className={`px-4 py-5 ${isDark ? 'text-gray-300' : 'text-gray-900'} font-medium`}>
                                            {user.email || 'Anonymous'}
                                        </td>
                                        <td className={`px-4 py-5 ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                                            {formatNumber(user.totalCalls)}
                                        </td>
                                        <td className={`px-4 py-5 ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                                            {formatNumber(user.totalTokens)}
                                        </td>
                                        <td className={`px-4 py-5`}>
                                            <span className={`px-2 py-1 rounded-lg text-sm font-medium ${user.totalErrors > 0
                                                ? 'bg-red-500/20 text-red-400'
                                                : isDark ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-600'
                                                }`}>
                                                {user.totalErrors}
                                            </span>
                                        </td>
                                        <td className={`px-4 py-4 ${isDark ? 'text-gray-400' : 'text-gray-600'} text-sm`}>
                                            {user.lastActive ? new Date(user.lastActive).toLocaleString() : 'Never'}
                                        </td>
                                        <td className="px-4 py-4">
                                            <button className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-medium hover-scale">
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* User Details Modal */}
            {selectedUser && userDetails && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedUser(null)}>
                    <div
                        className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                        User Details
                                    </h3>
                                    <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'} mt-1`}>{selectedUser}</p>
                                </div>
                                <button
                                    onClick={() => setSelectedUser(null)}
                                    className={`p-2 rounded-lg ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                                >
                                    <span className="text-2xl">&times;</span>
                                </button>
                            </div>

                            {/* Summary Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                                <div className={`${isDark ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4`}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Total Calls</p>
                                            <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                {formatNumber(userDetails.summary.totalCalls)}
                                            </p>
                                        </div>
                                        <Activity className="text-blue-500" size={24} />
                                    </div>
                                </div>

                                <div className={`${isDark ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4`}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Total Tokens</p>
                                            <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                {formatNumber(userDetails.summary.totalTokens)}
                                            </p>
                                        </div>
                                        <TrendingUp className="text-green-500" size={24} />
                                    </div>
                                </div>

                                <div className={`${isDark ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4`}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Errors</p>
                                            <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                                {userDetails.summary.totalErrors}
                                            </p>
                                        </div>
                                        <AlertCircle className="text-red-500" size={24} />
                                    </div>
                                </div>

                                <div className={`${isDark ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-4`}>
                                    <div>
                                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Last Active</p>
                                        <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'} mt-1`}>
                                            {userDetails.summary.lastActive ? new Date(userDetails.summary.lastActive).toLocaleString() : 'Never'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Endpoint Stats */}
                            <div className="mb-6">
                                <h4 className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                    API Endpoint Usage
                                </h4>
                                <div className="space-y-2">
                                    {userDetails.endpointStats && userDetails.endpointStats.length > 0 ? (
                                        userDetails.endpointStats.map((stat: any, idx: number) => (
                                            <div
                                                key={idx}
                                                className={`${isDark ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-3 flex justify-between items-center`}
                                            >
                                                <span className={`font-mono text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                                    {stat.endpoint}
                                                </span>
                                                <div className="flex gap-4 text-sm">
                                                    <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                                                        {stat.count} calls
                                                    </span>
                                                    <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                                                        ~{Math.round(stat.avgTokens)} tokens/call
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className={`text-center py-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                            No endpoint data available
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Recent Calls */}
                            <div>
                                <h4 className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                    Recent API Calls
                                </h4>
                                <div className="space-y-2 max-h-64 overflow-y-auto">
                                    {userDetails.recentCalls && userDetails.recentCalls.length > 0 ? (
                                        userDetails.recentCalls.map((call: any, idx: number) => (
                                            <div
                                                key={idx}
                                                className={`${isDark ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-3`}
                                            >
                                                <div className="flex justify-between items-start">
                                                    <div className="flex-1">
                                                        <span className={`font-mono text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                                            {call.method} {call.endpoint}
                                                        </span>
                                                        <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'} mt-1`}>
                                                            {new Date(call.timestamp).toLocaleString()}
                                                        </p>
                                                    </div>
                                                    <div className="text-right text-sm">
                                                        <span className={`${call.status >= 400 ? 'text-red-500' : 'text-green-500'}`}>
                                                            {call.status}
                                                        </span>
                                                        <p className={`${isDark ? 'text-gray-400' : 'text-gray-600'} text-xs mt-1`}>
                                                            {call.tokens} tokens • {Math.round(call.duration)}ms
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className={`text-center py-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                            No recent calls
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserAnalytics;
