import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Wallet, ArrowDownCircle, ArrowUpCircle, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const UserDashboard = ({ user }) => {
    const [account, setAccount] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const fetchData = async () => {
        try {
            const [accRes, txRes] = await Promise.all([
                axios.get(`http://localhost:8080/api/bank/account/${user.username}`),
                axios.get(`http://localhost:8080/api/bank/transactions/${user.username}`)
            ]);
            setAccount(accRes.data);
            setTransactions(txRes.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching data', error);
        }
    };

    useEffect(() => {
        fetchData();
    }, [user.username]);

    const handleTransaction = async (type) => {
        if (!amount || isNaN(amount) || amount <= 0) return alert('Enter a valid amount');
        try {
            await axios.post(`http://localhost:8080/api/bank/transaction/request?accountId=${account.id}&amount=${amount}&type=${type}`);
            alert('Transaction request submitted for approval');
            setAmount('');
            fetchData();
        } catch (error) {
            alert('Error requesting transaction: ' + error.message);
        }
    };

    if (loading) return <div className="container">Loading...</div>;

    return (
        <div className="container">
            <div className="grid">
                <div className="glass-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                        <Wallet size={32} color="#6366f1" />
                        <div>
                            <p style={{ color: '#94a3b8', fontSize: '0.875rem' }}>Current Balance</p>
                            <h1 style={{ fontSize: '2.5rem' }}>₹{account.balance.toFixed(2)}</h1>
                        </div>
                    </div>
                    <p style={{ color: '#94a3b8' }}>Account: {account.accountNumber}</p>
                    <div style={{ marginTop: '1rem', borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                        <p style={{ fontSize: '0.875rem', marginBottom: '0.25rem' }}>📧 {user.email}</p>
                        <p style={{ fontSize: '0.875rem' }}>📞 {user.phoneNumber}</p>
                    </div>
                </div>

                <div className="glass-card">
                    {/* <h3 style={{ marginBottom: '1.5rem' }}>New Transaction</h3>
                    <div className="input-group">
                        <label>Amount</label>
                        <input
                            type="number"
                            placeholder="0.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="btn btn-success" style={{ flex: 1 }} onClick={() => handleTransaction('CREDIT')}>
                            <ArrowUpCircle size={18} /> Credit
                        </button>
                        <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => handleTransaction('DEBIT')}>
                            <ArrowDownCircle size={18} /> Debit
                        </button>
                    </div>
                     */}
                    <button
                        className="btn btn-primary"
                        style={{ width: '100%', marginTop: '1rem', background: '#4f46e5' }}
                        onClick={() => navigate('/transfer')}
                    >
                        Send Money to Other User
                    </button>
                </div>
            </div>

            <div className="glass-card" style={{ marginTop: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Clock size={20} /> Recent Transactions
                </h3>
                {transactions.length === 0 ? (
                    <p style={{ color: '#text-muted' }}>No transaction history found.</p>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                    <th style={{ padding: '0.75rem 0' }}>Date</th>
                                    <th style={{ padding: '0.75rem 0' }}>Type</th>
                                    <th style={{ padding: '0.75rem 0' }}>Amount</th>
                                    <th style={{ padding: '0.75rem 0' }}>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map(tx => (
                                    <tr key={tx.id} style={{ borderBottom: '1px solid var(--glass-border)', fontSize: '0.875rem' }}>
                                        <td style={{ padding: '0.75rem 0' }}>{new Date(tx.timestamp).toLocaleDateString()}</td>
                                        <td style={{ padding: '0.75rem 0' }}>
                                            {tx.type} {tx.targetAccountNumber && `(to ${tx.targetAccountNumber})`}
                                        </td>
                                        <td style={{ padding: '0.75rem 0' }}>₹{tx.amount.toFixed(2)}</td>
                                        <td style={{ padding: '0.75rem 0' }}>
                                            <span className={`badge badge-${tx.status.toLowerCase()}`}>{tx.status}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserDashboard;
