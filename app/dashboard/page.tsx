"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { LineChart, Line, PieChart, Pie, Cell, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Mock financial data
const monthlyData = [
  { month: 'Jan', income: 85000, expenses: 52000, savings: 33000 },
  { month: 'Feb', income: 85000, expenses: 48000, savings: 37000 },
  { month: 'Mar', income: 90000, expenses: 55000, savings: 35000 },
  { month: 'Apr', income: 85000, expenses: 51000, savings: 34000 },
  { month: 'May', income: 88000, expenses: 53000, savings: 35000 },
  { month: 'Jun', income: 92000, expenses: 58000, savings: 34000 },
];

const categoryData = [
  { name: 'Food & Dining', value: 15000, color: '#10b981', colorClass: 'bg-emerald-500' },
  { name: 'Transportation', value: 8000, color: '#06b6d4', colorClass: 'bg-cyan-500' },
  { name: 'Shopping', value: 12000, color: '#8b5cf6', colorClass: 'bg-violet-500' },
  { name: 'Bills & Utilities', value: 9000, color: '#f59e0b', colorClass: 'bg-amber-500' },
  { name: 'Entertainment', value: 6000, color: '#ec4899', colorClass: 'bg-pink-500' },
  { name: 'Healthcare', value: 8000, color: '#ef4444', colorClass: 'bg-red-500' },
];

const recentTransactions = [
  { id: 1, description: 'Salary Credit', amount: 92000, type: 'credit', date: '2026-03-01', category: 'Income' },
  { id: 2, description: 'Rent Payment', amount: -25000, type: 'debit', date: '2026-03-02', category: 'Bills' },
  { id: 3, description: 'Grocery Shopping', amount: -3500, type: 'debit', date: '2026-03-05', category: 'Food' },
  { id: 4, description: 'Fuel', amount: -2000, type: 'debit', date: '2026-03-07', category: 'Transportation' },
  { id: 5, description: 'Restaurant', amount: -1800, type: 'debit', date: '2026-03-08', category: 'Food' },
  { id: 6, description: 'Online Shopping', amount: -4500, type: 'debit', date: '2026-03-09', category: 'Shopping' },
  { id: 7, description: 'Electricity Bill', amount: -2500, type: 'debit', date: '2026-03-10', category: 'Bills' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  const totalBalance = 245000;
  const monthlyIncome = 92000;
  const monthlyExpenses = 58000;
  const monthlySavings = monthlyIncome - monthlyExpenses;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-gray-900 to-black text-white">
      <Navbar />

      <main className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-white via-cyan-100 to-blue-200 bg-clip-text text-transparent mb-2">
              Financial Dashboard
            </h1>
            <p className="text-gray-400 text-lg">Track your finances and spending patterns</p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Balance */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-900/30 to-blue-900/30 border border-cyan-500/30 p-6 shadow-xl hover:shadow-2xl transition-all hover:scale-105">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"/>
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd"/>
                    </svg>
                  </div>
                  <span className="text-emerald-400 text-sm font-semibold">+12.5%</span>
                </div>
                <p className="text-gray-400 text-sm mb-1">Total Balance</p>
                <p className="text-3xl font-bold text-white">₹{totalBalance.toLocaleString()}</p>
              </div>
            </div>

            {/* Monthly Income */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-900/30 to-teal-900/30 border border-emerald-500/30 p-6 shadow-xl hover:shadow-2xl transition-all hover:scale-105">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-emerald-400 text-sm font-semibold">+8.2%</span>
                </div>
                <p className="text-gray-400 text-sm mb-1">Monthly Income</p>
                <p className="text-3xl font-bold text-white">₹{monthlyIncome.toLocaleString()}</p>
              </div>
            </div>

            {/* Monthly Expenses */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-900/30 to-red-900/30 border border-orange-500/30 p-6 shadow-xl hover:shadow-2xl transition-all hover:scale-105">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-red-400 text-sm font-semibold">-5.1%</span>
                </div>
                <p className="text-gray-400 text-sm mb-1">Monthly Expenses</p>
                <p className="text-3xl font-bold text-white">₹{monthlyExpenses.toLocaleString()}</p>
              </div>
            </div>

            {/* Monthly Savings */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-900/30 to-pink-900/30 border border-purple-500/30 p-6 shadow-xl hover:shadow-2xl transition-all hover:scale-105">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L11 4.323V3a1 1 0 011-1zm-5 8.274l-.818 2.552c-.25.78.14 1.638.894 1.962a9.987 9.987 0 004.924 1.201 9.987 9.987 0 004.924-1.201c.754-.324 1.144-1.182.894-1.962L15 10.274V13a1 1 0 11-2 0v-4.467l-2 .8V12a1 1 0 11-2 0V9.533l-2-.8V13a1 1 0 11-2 0v-2.726z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-purple-400 text-sm font-semibold">+15.3%</span>
                </div>
                <p className="text-gray-400 text-sm mb-1">Monthly Savings</p>
                <p className="text-3xl font-bold text-white">₹{monthlySavings.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Income vs Expenses Chart */}
            <div className="lg:col-span-2 rounded-2xl bg-gradient-to-br from-slate-800/50 to-gray-900/50 border border-gray-700/50 p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">Income vs Expenses</h3>
                  <p className="text-sm text-gray-400">Last 6 months trend</p>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                    <span className="text-gray-400">Income</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                    <span className="text-gray-400">Expenses</span>
                  </div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="month" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                    labelStyle={{ color: '#f3f4f6' }}
                  />
                  <Area type="monotone" dataKey="income" stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" />
                  <Area type="monotone" dataKey="expenses" stroke="#f97316" fillOpacity={1} fill="url(#colorExpenses)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Spending by Category */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-800/50 to-gray-900/50 border border-gray-700/50 p-6 shadow-xl">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-white mb-1">Spending by Category</h3>
                <p className="text-sm text-gray-400">This month breakdown</p>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                    formatter={(value: any) => value ? `₹${Number(value).toLocaleString()}` : ''}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {categoryData.map((cat, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${cat.colorClass}`}></div>
                      <span className="text-gray-300">{cat.name}</span>
                    </div>
                    <span className="text-gray-400 font-medium">₹{cat.value.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-800/50 to-gray-900/50 border border-gray-700/50 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">Recent Transactions</h3>
                <p className="text-sm text-gray-400">Your latest financial activity</p>
              </div>
              <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-sm font-medium hover:scale-105 transition-all">
                View All
              </button>
            </div>
            <div className="space-y-3">
              {recentTransactions.map((txn) => (
                <div key={txn.id} className="flex items-center justify-between p-4 rounded-xl bg-gray-800/50 border border-gray-700/50 hover:border-cyan-500/50 transition-all">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      txn.type === 'credit' 
                        ? 'bg-gradient-to-br from-emerald-500 to-teal-600' 
                        : 'bg-gradient-to-br from-orange-500 to-red-600'
                    }`}>
                      <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                        {txn.type === 'credit' ? (
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clipRule="evenodd" />
                        ) : (
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clipRule="evenodd" />
                        )}
                      </svg>
                    </div>
                    <div>
                      <p className="text-white font-medium">{txn.description}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-400">{txn.date}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-700/50 text-gray-400">{txn.category}</span>
                      </div>
                    </div>
                  </div>
                  <p className={`text-lg font-bold ${txn.type === 'credit' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {txn.type === 'credit' ? '+' : ''}₹{Math.abs(txn.amount).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
