import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle, XCircle, RefreshCw } from 'lucide-react';

const ManagerDashboard = () => {
    const [pending, setPending] = useState([]);
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [creditAmount, setCreditAmount] = useState('');
    const [selectedAccount, setSelectedAccount] = useState(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [pendingRes, accountsRes] = await Promise.all([
                axios.get('http://localhost:8080/api/bank/manager/pending'),
                axios.get('http://localhost:8080/api/bank/manager/accounts')
            ]);
            setPending(pendingRes.data);
            setAccounts(accountsRes.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching data', error);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAction = async (id, action) => {
        try {
            await axios.post(`http://localhost:8080/api/bank/manager/${action}/${id}`);
            fetchData();
        } catch (error) {
            alert('Error: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleInitialCredit = async (accountNumber) => {
        if (!creditAmount || isNaN(creditAmount) || creditAmount <= 0) return alert('Enter valid amount');
        try {
            await axios.post(`http://localhost:8080/api/bank/manager/credit?accountNumber=${accountNumber}&amount=${creditAmount}`);
            alert('Credit successful');
            setCreditAmount('');
            setSelectedAccount(null);
            fetchData();
        } catch (error) {
            alert('Error: ' + (error.response?.data?.message || error.message));
        }
    };

    return (
        <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2>Manager Dashboard</h2>
                <button className="btn btn-primary" onClick={fetchData} disabled={loading}>
                    <RefreshCw size={18} className={loading ? 'spin' : ''} /> Refresh
                </button>
            </div>

            <div className="grid">
                <div className="glass-card">
                    <h3 style={{ marginBottom: '1rem' }}>Transaction Approvals</h3>
                    {pending.length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>No pending transactions</p>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)' }}>
                                        <th style={{ padding: '1rem' }}>User</th>
                                        <th style={{ padding: '1rem' }}>Account</th>
                                        <th style={{ padding: '1rem' }}>Amount</th>
                                        <th style={{ padding: '1rem' }}>Type</th>
                                        <th style={{ padding: '1rem' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pending.map(tx => (
                                        <tr key={tx.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                            <td style={{ padding: '1rem' }}>{tx.account.user.username}</td>
                                            <td style={{ padding: '1rem' }}>{tx.account.accountNumber}</td>
                                            <td style={{ padding: '1rem' }}>₹{tx.amount.toFixed(2)}</td>
                                            <td style={{ padding: '1rem' }}>
                                                <span className={`badge badge-${tx.type === 'CREDIT' ? 'approved' : 'rejected'}`}>
                                                    {tx.type}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                                                <button
                                                    className="btn btn-success"
                                                    style={{ padding: '0.5rem' }}
                                                    onClick={() => handleAction(tx.id, 'approve')}
                                                >
                                                    <CheckCircle size={16} />
                                                </button>
                                                <button
                                                    className="btn btn-danger"
                                                    style={{ padding: '0.5rem' }}
                                                    onClick={() => handleAction(tx.id, 'reject')}
                                                >
                                                    <XCircle size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="glass-card">
                    <h3 style={{ marginBottom: '1rem' }}>User Accounts & Initial Credits</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)' }}>
                                    <th style={{ padding: '1rem' }}>Username</th>
                                    <th style={{ padding: '1rem' }}>Account No</th>
                                    <th style={{ padding: '1rem' }}>Balance</th>
                                    <th style={{ padding: '1rem' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {accounts.map(acc => (
                                    <tr key={acc.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                        <td style={{ padding: '1rem' }}>{acc.user.username}</td>
                                        <td style={{ padding: '1rem' }}>{acc.accountNumber}</td>
                                        <td style={{ padding: '1rem' }}>₹{acc.balance.toFixed(2)}</td>
                                        <td style={{ padding: '1rem' }}>
                                            {selectedAccount === acc.accountNumber ? (
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <input
                                                        type="number"
                                                        style={{ width: '80px', padding: '0.25rem' }}
                                                        placeholder="Amt"
                                                        value={creditAmount}
                                                        onChange={(e) => setCreditAmount(e.target.value)}
                                                    />
                                                    <button className="btn btn-success" onClick={() => handleInitialCredit(acc.accountNumber)}>OK</button>
                                                    <button className="btn btn-danger" onClick={() => setSelectedAccount(null)}>X</button>
                                                </div>
                                            ) : (
                                                <button className="btn btn-primary" onClick={() => setSelectedAccount(acc.accountNumber)}>
                                                    Credit
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManagerDashboard;
