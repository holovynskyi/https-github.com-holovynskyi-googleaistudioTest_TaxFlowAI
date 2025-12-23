
import React, { useState, useCallback, useEffect } from 'react';
import { Transaction, BankAccount, BusinessProfile, Category } from './types';
import { processReceiptImage } from './services/geminiService';
import { Dashboard } from './components/Dashboard';

// Mock data generator
const MOCK_BANKS: BankAccount[] = [
  { id: '1', name: 'Chase Sapphire', lastFour: '4582', type: 'Personal', institution: 'Chase' },
  { id: '2', name: 'Amex Business Gold', lastFour: '1004', type: 'Business', institution: 'Amex' },
  { id: '3', name: 'Digital Wallet', lastFour: '9901', type: 'Personal', institution: 'Digital' }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'personal' | 'business' | 'accounts' | 'settings'>('personal');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile>({
    name: '',
    ein: '',
    industry: ''
  });
  const [linkedAccounts, setLinkedAccounts] = useState<BankAccount[]>(MOCK_BANKS);

  // File Upload Handler
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      const result = await processReceiptImage(base64);
      
      if (result) {
        const newTx: Transaction = {
          id: Math.random().toString(36).substr(2, 9),
          merchant: result.merchant || 'Unknown Merchant',
          amount: result.amount || 0,
          taxAmount: result.taxAmount || 0,
          date: result.date || new Date().toISOString().split('T')[0],
          category: (result.category as Category) || 'Other',
          bankName: activeTab === 'business' ? 'Amex Business Gold' : 'Chase Sapphire',
          isBusiness: activeTab === 'business' || result.isBusinessLikely || false,
          receiptUrl: reader.result as string
        };
        setTransactions(prev => [newTx, ...prev]);
      }
      setIsProcessing(false);
    };
    reader.readAsDataURL(file);
  };

  const currentTransactions = transactions.filter(t => 
    activeTab === 'business' ? t.isBusiness : !t.isBusiness
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Sidebar - Desktop */}
      <aside className="w-full lg:w-64 bg-slate-900 text-white flex-shrink-0 lg:fixed lg:h-screen z-20">
        <div className="p-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">TaxFlow AI</h1>
          <p className="text-slate-400 text-xs mt-1">Smart Expense Intelligence</p>
        </div>
        
        <nav className="px-4 space-y-2 pb-6">
          <button 
            onClick={() => setActiveTab('personal')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'personal' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            Personal
          </button>
          <button 
            onClick={() => setActiveTab('business')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'business' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
            Business
          </button>
          <button 
            onClick={() => setActiveTab('accounts')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'accounts' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            Banks & Cards
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${activeTab === 'settings' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            Settings
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-4 lg:p-8">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 capitalize">{activeTab} Dashboard</h2>
            <p className="text-slate-500">Welcome back, here's your spending breakdown.</p>
          </div>

          <div className="flex gap-2">
            <label className={`cursor-pointer flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all shadow-md ${isProcessing ? 'bg-slate-200 text-slate-400 animate-pulse' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-lg'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              {isProcessing ? 'Analyzing...' : 'Snap Receipt'}
              <input type="file" className="hidden" accept="image/*" capture="environment" onChange={handleFileUpload} disabled={isProcessing} />
            </label>
          </div>
        </header>

        {activeTab === 'accounts' ? (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-lg font-semibold text-slate-800">Connected Accounts</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {linkedAccounts.map(account => (
                <div key={account.id} className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100 relative group overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24"><path d="M4 10h16v10H4V10zm0-6h16v4H4V4z"/></svg>
                  </div>
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${account.type === 'Business' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                      {account.type}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">•••• {account.lastFour}</span>
                  </div>
                  <h4 className="text-lg font-bold text-slate-900">{account.name}</h4>
                  <p className="text-sm text-slate-500">{account.institution}</p>
                  <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center">
                    <span className="text-xs text-green-600 font-medium">● Connected</span>
                    <button className="text-xs text-slate-400 hover:text-red-500 transition-colors">Disconnect</button>
                  </div>
                </div>
              ))}
              <button className="p-6 border-2 border-dashed border-slate-200 rounded-2xl hover:border-indigo-400 hover:bg-indigo-50 transition-all flex flex-col items-center justify-center gap-2 group">
                <div className="w-10 h-10 rounded-full bg-slate-100 group-hover:bg-indigo-100 flex items-center justify-center text-slate-400 group-hover:text-indigo-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                </div>
                <span className="text-sm font-semibold text-slate-600 group-hover:text-indigo-600">Add Bank Account</span>
              </button>
            </div>
          </div>
        ) : activeTab === 'settings' ? (
          <div className="max-w-2xl bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-xl font-bold mb-6">Tax Profile & Settings</h3>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Business Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Acme Corp" 
                    value={businessProfile.name}
                    onChange={(e) => setBusinessProfile({...businessProfile, name: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">EIN (Employer ID)</label>
                  <input 
                    type="text" 
                    placeholder="XX-XXXXXXX" 
                    value={businessProfile.ein}
                    onChange={(e) => setBusinessProfile({...businessProfile, ein: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Industry</label>
                <select 
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  value={businessProfile.industry}
                  onChange={(e) => setBusinessProfile({...businessProfile, industry: e.target.value})}
                >
                  <option value="">Select industry...</option>
                  <option value="tech">Technology / SaaS</option>
                  <option value="consulting">Professional Services</option>
                  <option value="retail">Retail / E-commerce</option>
                  <option value="food">Food & Beverage</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="pt-4 border-t border-slate-100">
                <button className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition-colors">
                  Save Profile
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8 animate-fade-in">
            <Dashboard transactions={transactions} mode={activeTab} />
            
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-50 flex justify-between items-center">
                <h4 className="font-semibold text-slate-800">Recent Transactions</h4>
                <div className="flex gap-2">
                  <button className="text-xs text-indigo-600 font-semibold hover:underline">Export CSV</button>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-50/50 text-slate-400 text-[10px] uppercase tracking-wider font-bold">
                      <th className="px-6 py-3">Merchant & Date</th>
                      <th className="px-6 py-3">Category</th>
                      <th className="px-6 py-3">Bank</th>
                      <th className="px-6 py-3 text-right">Tax</th>
                      <th className="px-6 py-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {currentTransactions.length > 0 ? (
                      currentTransactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              {tx.receiptUrl ? (
                                <img src={tx.receiptUrl} className="w-10 h-10 rounded-lg object-cover border border-slate-100" />
                              ) : (
                                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                </div>
                              )}
                              <div>
                                <div className="font-bold text-slate-900">{tx.merchant}</div>
                                <div className="text-xs text-slate-400">{tx.date}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                              {tx.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-500">
                            {tx.bankName}
                          </td>
                          <td className="px-6 py-4 text-right text-sm font-medium text-indigo-600">
                            ${tx.taxAmount.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <span className="font-bold text-slate-900">${tx.amount.toFixed(2)}</span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center">
                          <div className="flex flex-col items-center gap-2 text-slate-400">
                            <svg className="w-12 h-12 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0a2 2 0 01-2 2H6a2 2 0 01-2-2m16 0l-4 4m0 0l-4-4m4 4V13" /></svg>
                            <p>No transactions found for this period.</p>
                            <p className="text-xs">Upload a receipt to get started.</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
