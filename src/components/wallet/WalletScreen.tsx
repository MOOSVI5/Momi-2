import React, { useState } from 'react';
import { useMomi } from '../../context/MomiContext';
import { Wallet, CreditCard, Send, ShieldCheck, CheckCircle2, Award, History } from 'lucide-react';

export const WalletScreen: React.FC = () => {
  const { currentUser, buyCreditsWithGoogle, submitPkrTransfer, transactions, showNotice } = useMomi();
  const [activeTab, setActiveTab] = useState<'credits' | 'pkr' | 'history'>('credits');
  const [transferMethod, setTransferMethod] = useState<'jazzcash' | 'easypaisa' | 'bank'>('jazzcash');
  const [tidInput, setTidInput] = useState('');
  const [pkrAmountInput, setPkrAmountInput] = useState('2000');

  const creditPacks = [
    { name: 'Starter Pack', credits: 500, pkr: 1000 },
    { name: 'Pro Creator Pack', credits: 1500, pkr: 2800, popular: true },
    { name: 'VIP Patron Pack', credits: 5000, pkr: 9000 },
  ];

  const handlePkrSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tidInput.trim()) {
      showNotice('Please enter your Transaction ID (TID) or receipt reference.', 'error');
      return;
    }
    const pkr = Number(pkrAmountInput) || 2000;
    const credits = Math.floor(pkr * 0.5);
    submitPkrTransfer(transferMethod, tidInput, pkr, credits);
    setTidInput('');
    showNotice(`PKR Transfer of PKR ${pkr} submitted successfully! Pending verification by Momi Admin.`, 'success');
  };

  return (
    <div className="w-full p-4 pb-20">
      {/* Wallet Balance Card */}
      <div className="bg-gradient-to-r from-emerald-900/80 via-teal-900/70 to-emerald-950 border border-emerald-500/40 p-5 rounded-3xl mb-6 shadow-2xl text-white">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-emerald-400" />
            <span className="text-xs uppercase tracking-wider font-semibold text-zinc-300">Momi Vault & Wallet</span>
          </div>
          <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
            <Award className="w-3 h-3" /> {currentUser.tier}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-zinc-950/60 p-3 rounded-2xl border border-emerald-500/20">
            <span className="text-[10px] text-zinc-400 block">Momi Credits</span>
            <span className="text-xl font-extrabold text-emerald-400">🪙 {currentUser.walletBalance.toLocaleString()}</span>
          </div>
          <div className="bg-zinc-950/60 p-3 rounded-2xl border border-emerald-500/20">
            <span className="text-[10px] text-zinc-400 block">PKR Balance</span>
            <span className="text-xl font-extrabold text-amber-400">₨ {currentUser.pkrBalance.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-4">
        {(['credits', 'pkr', 'history'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-xl text-xs font-semibold capitalize transition ${
              activeTab === tab 
                ? 'bg-emerald-600 text-white shadow' 
                : 'bg-zinc-900 text-zinc-400 hover:text-white'
            }`}
          >
            {tab === 'credits' ? 'Buy Credits' : tab === 'pkr' ? 'PKR Transfer' : 'Transactions'}
          </button>
        ))}
      </div>

      {/* Buy Credits Tab */}
      {activeTab === 'credits' && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-zinc-300 mb-2">Google Play Billing & Instant Packs</h3>
          {creditPacks.map((pack, i) => (
            <div key={i} className={`bg-zinc-900/90 border p-4 rounded-2xl flex items-center justify-between shadow-lg ${pack.popular ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-zinc-800'}`}>
              <div>
                {pack.popular && <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold mb-1 inline-block">Best Value</span>}
                <h4 className="font-bold text-sm text-zinc-100">{pack.name}</h4>
                <p className="text-xs text-emerald-400 font-bold mt-0.5">🪙 {pack.credits} Credits</p>
              </div>
              <button 
                onClick={() => buyCreditsWithGoogle(pack.name, pack.credits, pack.pkr)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition"
              >
                ₨ {pack.pkr.toLocaleString()}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* PKR Transfer Tab */}
      {activeTab === 'pkr' && (
        <form onSubmit={handlePkrSubmit} className="bg-zinc-900/90 border border-zinc-800 p-4 rounded-2xl space-y-4 shadow-lg">
          <h3 className="text-xs font-bold text-zinc-300">Manual PKR Deposit (JazzCash / EasyPaisa / Bank IBAN)</h3>
          
          <div className="grid grid-cols-3 gap-2">
            {(['jazzcash', 'easypaisa', 'bank'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setTransferMethod(m)}
                className={`py-2 rounded-xl text-xs font-bold uppercase transition ${transferMethod === m ? 'bg-emerald-600 text-white' : 'bg-zinc-950 text-zinc-400'}`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 text-xs text-zinc-300 space-y-1">
            <p className="font-semibold text-emerald-400">Official Momi Account Details:</p>
            <p>Title: Momi Technologies Pakistan</p>
            <p>{transferMethod === 'bank' ? 'IBAN: PK36MOMI0000012345678901' : 'Account: 0300-1234567'}</p>
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1">Deposit Amount (PKR)</label>
            <input 
              type="number"
              value={pkrAmountInput}
              onChange={(e) => setPkrAmountInput(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1">Transaction ID (TID) / Receipt Reference</label>
            <input 
              type="text"
              value={tidInput}
              onChange={(e) => setTidInput(e.target.value)}
              placeholder="e.g. TID8932140192"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button 
            type="submit"
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition"
          >
            Submit Transfer Proof
          </button>
        </form>
      )}

      {/* Transactions History Tab */}
      {activeTab === 'history' && (
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-zinc-300 mb-2">Transaction History</h3>
          {transactions.map((tx) => (
            <div key={tx.id} className="bg-zinc-900/90 border border-zinc-800 p-3 rounded-2xl flex items-center justify-between text-xs">
              <div>
                <h4 className="font-bold text-zinc-100 uppercase">{tx.type.replace('_', ' ')}</h4>
                <p className="text-[10px] text-zinc-400">{tx.createdAt} {tx.tid ? `• TID: ${tx.tid}` : ''}</p>
              </div>
              <div className="text-right">
                <span className="font-bold text-emerald-400 block">+{tx.amountCredits} Credits</span>
                <span className={`text-[10px] uppercase font-semibold px-2 py-0.2 rounded-full ${tx.status === 'approved' || tx.status === 'completed' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}`}>
                  {tx.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
