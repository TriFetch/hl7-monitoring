import React, { useState, useEffect } from 'react';
import { Activity, CheckCircle, XCircle, AlertTriangle, Clock, RefreshCw, TrendingUp, Zap } from 'lucide-react';

// Mock transaction data generator
const generateMockTransactions = () => {
  const messageTypes = ['ADT^A01', 'ADT^A08', 'ORU^R01', 'ORM^O01', 'MDM^T02', 'SIU^S12'];
  const statuses = ['success', 'success', 'success', 'success', 'success', 'warning', 'failed', 'processing'];
  const facilities = ['Memorial Hospital', 'City Medical Center', 'Regional Health', 'University Hospital', 'Community Clinic'];
  
  return Array.from({ length: 8 }, (_, i) => ({
    id: `TXN-${Date.now()}-${i}`,
    messageType: messageTypes[Math.floor(Math.random() * messageTypes.length)],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    source: facilities[Math.floor(Math.random() * facilities.length)],
    timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString(),
    processingTime: Math.floor(Math.random() * 500) + 50,
    enriched: Math.random() > 0.3,
  }));
};

export default function TransactionMonitor() {
  const [transactions, setTransactions] = useState(generateMockTransactions());
  const [stats, setStats] = useState({
    total: 1247,
    successful: 1198,
    failed: 12,
    enriched: 847,
    avgProcessingTime: 145,
  });
  const [isLive, setIsLive] = useState(true);

  // Simulate real-time updates
  useEffect(() => {
    if (!isLive) return;
    
    const interval = setInterval(() => {
      setTransactions(prev => {
        const newTransaction = {
          id: `TXN-${Date.now()}`,
          messageType: ['ADT^A01', 'ORU^R01', 'ORM^O01'][Math.floor(Math.random() * 3)],
          status: Math.random() > 0.1 ? 'success' : (Math.random() > 0.5 ? 'warning' : 'failed'),
          source: ['Memorial Hospital', 'City Medical Center', 'Regional Health'][Math.floor(Math.random() * 3)],
          timestamp: new Date().toISOString(),
          processingTime: Math.floor(Math.random() * 300) + 80,
          enriched: Math.random() > 0.3,
        };
        return [newTransaction, ...prev.slice(0, 7)];
      });
      
      setStats(prev => ({
        ...prev,
        total: prev.total + 1,
        successful: prev.successful + (Math.random() > 0.1 ? 1 : 0),
        failed: prev.failed + (Math.random() > 0.95 ? 1 : 0),
        enriched: prev.enriched + (Math.random() > 0.3 ? 1 : 0),
      }));
    }, 3000);
    
    return () => clearInterval(interval);
  }, [isLive]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success': return <CheckCircle size={14} className="text-green-600" />;
      case 'failed': return <XCircle size={14} className="text-red-600" />;
      case 'warning': return <AlertTriangle size={14} className="text-yellow-600" />;
      case 'processing': return <RefreshCw size={14} className="text-blue-600 animate-spin" />;
      default: return <Clock size={14} className="text-gray-400" />;
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      success: 'bg-green-100 text-green-700',
      failed: 'bg-red-100 text-red-700',
      warning: 'bg-yellow-100 text-yellow-700',
      processing: 'bg-blue-100 text-blue-700',
    };
    return styles[status] || 'bg-gray-100 text-gray-700';
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  return (
    <div className="bg-white rounded-lg shadow border border-gray-200">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Activity size={20} className="text-trust-blue" />
          <h2 className="font-semibold text-gray-800">Real-Time Transaction Monitor</h2>
          {isLive && (
            <span className="flex items-center gap-1.5 px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              LIVE
            </span>
          )}
        </div>
        <button
          onClick={() => setIsLive(!isLive)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            isLive ? 'bg-gray-100 text-gray-600 hover:bg-gray-200' : 'bg-trust-blue text-white hover:bg-qvera-800'
          }`}
        >
          {isLive ? 'Pause' : 'Resume'}
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-5 gap-4 p-4 bg-gray-50 border-b border-gray-200">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-800">{stats.total.toLocaleString()}</div>
          <div className="text-xs text-gray-500">Total Messages</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{stats.successful.toLocaleString()}</div>
          <div className="text-xs text-gray-500">Successful</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
          <div className="text-xs text-gray-500">Failed</div>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1">
            <Zap size={16} className="text-trust-blue" />
            <span className="text-2xl font-bold text-trust-blue">{stats.enriched.toLocaleString()}</span>
          </div>
          <div className="text-xs text-gray-500">AI Enriched</div>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center gap-1">
            <TrendingUp size={16} className="text-green-600" />
            <span className="text-2xl font-bold text-gray-800">{stats.avgProcessingTime}ms</span>
          </div>
          <div className="text-xs text-gray-500">Avg. Processing</div>
        </div>
      </div>

      {/* Transaction List */}
      <div className="max-h-48 overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 sticky top-0">
            <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
              <th className="px-4 py-2 font-medium">Time</th>
              <th className="px-4 py-2 font-medium">Message Type</th>
              <th className="px-4 py-2 font-medium">Source</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2 font-medium">Processing</th>
              <th className="px-4 py-2 font-medium">AI Enhanced</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {transactions.map((tx, idx) => (
              <tr key={tx.id} className={`hover:bg-gray-50 transition-colors ${idx === 0 ? 'bg-blue-50' : ''}`}>
                <td className="px-4 py-2.5 text-gray-600 font-mono text-xs">
                  {formatTime(tx.timestamp)}
                </td>
                <td className="px-4 py-2.5">
                  <span className="font-mono text-trust-blue font-medium">{tx.messageType}</span>
                </td>
                <td className="px-4 py-2.5 text-gray-600 truncate max-w-32">{tx.source}</td>
                <td className="px-4 py-2.5">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(tx.status)}`}>
                    {getStatusIcon(tx.status)}
                    {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-gray-600 font-mono text-xs">{tx.processingTime}ms</td>
                <td className="px-4 py-2.5">
                  {tx.enriched ? (
                    <span className="inline-flex items-center gap-1 text-trust-blue text-xs font-medium">
                      <Zap size={12} />
                      Yes
                    </span>
                  ) : (
                    <span className="text-gray-400 text-xs">-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
