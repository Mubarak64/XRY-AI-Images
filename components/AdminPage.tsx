
import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import type { User, PaymentRequest } from '../types';
import { Loader2, Users, CreditCard, Check, X, Edit } from 'lucide-react';

type AdminTab = 'users' | 'payments';

const StatusBadge: React.FC<{ status: PaymentRequest['status'] }> = ({ status }) => {
    const statusMap = {
        pending: { text: 'Pending', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300' },
        approved: { text: 'Approved', color: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' },
        rejected: { text: 'Rejected', color: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300' },
    };
    const { text, color } = statusMap[status] || statusMap.pending;
    return <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${color}`}>{text}</span>;
};

const AdminPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<AdminTab>('payments');
    const [users, setUsers] = useState<User[]>([]);
    const [payments, setPayments] = useState<PaymentRequest[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [newCredits, setNewCredits] = useState(0);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [usersData, paymentsData] = await Promise.all([
                api.adminGetAllUsers(),
                api.adminGetAllPaymentRequests()
            ]);
            setUsers(usersData);
            setPayments(paymentsData);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch admin data.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleApprove = async (id: number) => {
        if (!window.confirm('Are you sure you want to approve this payment?')) return;
        try {
            await api.adminApprovePayment(id);
            fetchData(); // Refresh data
        } catch (err: any) { alert(`Error: ${err.message}`); }
    };
    
    const handleReject = async (id: number) => {
        if (!window.confirm('Are you sure you want to reject this payment?')) return;
        try {
            await api.adminRejectPayment(id);
            fetchData();
        } catch (err: any) { alert(`Error: ${err.message}`); }
    };

    const handleOpenCreditModal = (user: User) => {
        setSelectedUser(user);
        setNewCredits(user.credits);
        setIsCreditModalOpen(true);
    };

    const handleCreditUpdate = async () => {
        if (!selectedUser) return;
        try {
            await api.adminUpdateUserCredits(selectedUser.id, newCredits);
            fetchData();
            setIsCreditModalOpen(false);
        } catch (err: any) { alert(`Error: ${err.message}`); }
    };
    
    const pendingPaymentsCount = payments.filter(p => p.status === 'pending').length;

    const TabButton: React.FC<{tab: AdminTab; current: AdminTab; onClick: (tab: AdminTab) => void; children: React.ReactNode}> = ({tab, current, onClick, children}) => (
        <button onClick={() => onClick(tab)} className={`relative whitespace-nowrap py-4 px-1 text-sm font-medium transition-colors ${current === tab ? 'text-indigo-500' : 'text-gray-500 hover:text-gray-400'}`}>
            {children}
            {current === tab && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-indigo-500"></span>}
        </button>
    );

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>
            
            <div className="mb-6 border-b border-white/10">
                <nav className="flex space-x-8" aria-label="Tabs">
                    <TabButton tab="payments" current={activeTab} onClick={setActiveTab}>
                        <div className="flex items-center gap-2">
                            <CreditCard size={16} /> Payment Requests
                            {pendingPaymentsCount > 0 && <span className="ml-2 bg-indigo-500/20 text-indigo-300 text-xs font-medium px-2.5 py-0.5 rounded-full">{pendingPaymentsCount}</span>}
                        </div>
                    </TabButton>
                    <TabButton tab="users" current={activeTab} onClick={setActiveTab}>
                         <div className="flex items-center gap-2">
                            <Users size={16} /> User Management
                        </div>
                    </TabButton>
                </nav>
            </div>
            
            {isLoading ? <div className="p-8 text-center"><div className="elegant-loader mx-auto"></div></div>
            : error ? <div className="p-8 text-center text-red-400">{error}</div>
            : (
                <div className="glass-card rounded-3xl shadow-2xl overflow-hidden">
                   <div className="overflow-x-auto">
                    {activeTab === 'payments' && (
                        <table className="min-w-full">
                            <thead className="border-b border-white/10">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">User</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Plan</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">UTR Code</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payments.map(p => (
                                    <tr key={p.id} className="border-b border-white/10 last:border-none hover:bg-white/5 dark:hover:bg-black/20 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">{p.userName}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">{p.plan} (₹{p.amount})</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-400">{p.utrCode}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">{new Date(p.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm"><StatusBadge status={p.status} /></td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            {p.status === 'pending' && (
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleApprove(p.id)} className="p-2 bg-green-500/20 text-green-300 rounded-full hover:bg-green-500/40 transition-colors"><Check size={16} /></button>
                                                    <button onClick={() => handleReject(p.id)} className="p-2 bg-red-500/20 text-red-300 rounded-full hover:bg-red-500/40 transition-colors"><X size={16} /></button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                    {activeTab === 'users' && (
                        <table className="min-w-full">
                             <thead className="border-b border-white/10">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Name</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Email</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Credits</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Joined</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                               {users.map(u => (
                                    <tr key={u.id} className="border-b border-white/10 last:border-none hover:bg-white/5 dark:hover:bg-black/20 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">{u.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">{u.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-indigo-400">{u.credits}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">{new Date(u.createdAt).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <button onClick={() => handleOpenCreditModal(u)} className="p-2 bg-indigo-500/20 text-indigo-300 rounded-full hover:bg-indigo-500/40 transition-colors"><Edit size={16} /></button>
                                        </td>
                                    </tr>
                               ))}
                            </tbody>
                        </table>
                    )}
                    </div>
                </div>
            )}
            
            {isCreditModalOpen && selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in">
                    <div className="glass-card rounded-3xl shadow-2xl p-8 w-full max-w-md">
                        <h3 className="text-xl font-medium mb-2">Edit Credits for {selectedUser.name}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{selectedUser.email}</p>
                        <input
                            type="number"
                            value={newCredits}
                            onChange={(e) => setNewCredits(parseInt(e.target.value, 10))}
                            className="w-full rounded-xl border-0 py-2.5 px-3 bg-white/50 dark:bg-black/20 ring-1 ring-inset ring-gray-300/50 dark:ring-white/10 focus:ring-2 focus:ring-indigo-600"
                        />
                        <div className="mt-8 flex justify-end gap-3">
                            <button onClick={() => setIsCreditModalOpen(false)} className="px-4 py-2 text-sm font-medium rounded-full bg-gray-200/20 dark:bg-white/10 hover:bg-gray-200/40 dark:hover:bg-white/20 transition-colors">Cancel</button>
                            <button onClick={handleCreditUpdate} className="px-4 py-2 text-sm font-medium text-white rounded-full bg-indigo-600 hover:bg-indigo-500 transition-colors">Save Changes</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPage;
