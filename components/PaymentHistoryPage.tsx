
import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { PaymentRequest } from '../types';
import { Loader2, History, CheckCircle, XCircle, Clock } from 'lucide-react';

const StatusBadge: React.FC<{ status: PaymentRequest['status'] }> = ({ status }) => {
    const statusMap = {
        pending: { text: 'Pending', icon: Clock, color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300' },
        approved: { text: 'Approved', icon: CheckCircle, color: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' },
        rejected: { text: 'Rejected', icon: XCircle, color: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300' },
    };
    const { text, icon: Icon, color } = statusMap[status] || statusMap.pending;
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${color}`}>
            <Icon size={14} />
            {text}
        </span>
    );
};

const PaymentHistoryPage: React.FC = () => {
  const [history, setHistory] = useState<PaymentRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await api.getMyPaymentHistory();
        setHistory(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch payment history.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Payment History</h1>
        <div className="glass-card rounded-3xl shadow-2xl overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center"><div className="elegant-loader mx-auto"></div></div>
          ) : error ? (
            <div className="p-8 text-center text-red-400">{error}</div>
          ) : history.length === 0 ? (
            <div className="p-12 text-center text-gray-500 dark:text-gray-400">
                <History className="mx-auto mb-4 text-gray-400 dark:text-gray-600" size={48} />
                You have no payment history yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
                <table className="min-w-full">
                <thead className="border-b border-white/10">
                    <tr>
                        <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Date</th>
                        <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Plan</th>
                        <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">UTR Code</th>
                        <th scope="col" className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {history.map((req, index) => (
                    <tr key={req.id} className={`border-b border-white/10 ${index === history.length -1 ? 'border-none' : ''} hover:bg-white/5 dark:hover:bg-black/20 transition-colors`}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">{new Date(req.createdAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">{req.plan} (₹{req.amount})</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500 dark:text-gray-400">{req.utrCode}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm"><StatusBadge status={req.status} /></td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentHistoryPage;
