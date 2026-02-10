import React, { useState } from 'react';
import axios from 'axios';
import { Send, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TransferPage = ({ user }) => {
    const [targetAccount, setTargetAccount] = useState('');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleTransfer = async (e) => {
        e.preventDefault();
        if (!targetAccount || !amount || amount <= 0) return alert('Invalid input');

        setLoading(true);
        try {
            // First fetch the source account number
            const accountRes = await axios.get(`http://localhost:8080/api/bank/account/${user.username}`);
            const fromAccount = accountRes.data.accountNumber;

            await axios.post(`http://localhost:8080/api/bank/transfer?fromAccount=${fromAccount}&toAccount=${targetAccount}&amount=${amount}`);
            alert('Transfer successful!');
            navigate('/');
        } catch (error) {
            alert('Transfer failed: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <button className="btn" onClick={() => navigate('/')} style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ArrowLeft size={18} /> Back to Dashboard
            </button>
            <div className="glass-card" style={{ maxWidth: '500px', margin: '0 auto' }}>
                <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Send size={24} color="#6366f1" /> Transfer Funds
                </h2>
                <form onSubmit={handleTransfer}>
                    <div className="input-group">
                        <label>Recipient Account Number</label>
                        <input
                            type="text"
                            placeholder="Enter account number"
                            value={targetAccount}
                            onChange={(e) => setTargetAccount(e.target.value)}
                            required
                        />
                    </div>
                    <div className="input-group">
                        <label>Amount (₹)</label>
                        <input
                            type="number"
                            placeholder="0.00"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Processing...' : 'Send Money'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default TransferPage;
