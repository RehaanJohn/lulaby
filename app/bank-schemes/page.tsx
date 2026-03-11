"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";

interface BankSchemeRecommendation {
  schemeName: string;
  bankName?: string;
  description: string;
  benefits: string[];
  eligibility: string[];
  expectedReturns?: string;
  lockInPeriod?: string;
  riskLevel: 'low' | 'medium' | 'high';
  recommendationReason: string;
}

interface BankSchemeResponse {
  recommendations: BankSchemeRecommendation[];
  summary: string;
  additionalAdvice?: string;
}

export default function BankSchemesPage() {
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<BankSchemeResponse | null>(null);
  const [error, setError] = useState("");
  const [transactionData, setTransactionData] = useState<any>(null);
  
  // Form state
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [monthlySavings, setMonthlySavings] = useState("");
  const [age, setAge] = useState("");
  const [employmentStatus, setEmploymentStatus] = useState("Salaried");
  const [existingSavings, setExistingSavings] = useState("");
  const [dependents, setDependents] = useState("");
  const [financialGoals, setFinancialGoals] = useState<string[]>([]);
  const [riskTolerance, setRiskTolerance] = useState<'low' | 'medium' | 'high'>('medium');
  
  const { user, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  useEffect(() => {
    // Load transaction data from localStorage
    const storedData = localStorage.getItem('pdfTransactionData');
    if (storedData) {
      try {
        const parsed = JSON.parse(storedData);
        setTransactionData(parsed);
        
        // Auto-trigger recommendations with transaction data
        setTimeout(() => {
          getRecommendationsWithTransactionData(parsed);
        }, 1000);
      } catch (error) {
        console.error('Failed to parse transaction data:', error);
      }
    }
  }, []);

  const toggleGoal = (goal: string) => {
    setFinancialGoals(prev => 
      prev.includes(goal) 
        ? prev.filter(g => g !== goal)
        : [...prev, goal]
    );
  };

  const getRecommendationsWithTransactionData = async (txnData: any) => {
    setLoading(true);
    setError("");
    setRecommendations(null);

    try {
      const financialProfile: any = {
        transactionData: txnData
      };
      
      // Include form data if available
      if (monthlyIncome) financialProfile.monthlyIncome = parseFloat(monthlyIncome);
      if (monthlySavings) financialProfile.monthlySavings = parseFloat(monthlySavings);
      if (age) financialProfile.age = parseInt(age);
      if (employmentStatus) financialProfile.employmentStatus = employmentStatus;
      if (existingSavings) financialProfile.existingSavings = parseFloat(existingSavings);
      if (dependents) financialProfile.dependents = parseInt(dependents);
      if (financialGoals.length > 0) financialProfile.financialGoals = financialGoals;
      financialProfile.riskTolerance = riskTolerance;

      const response = await fetch('/api/bank-schemes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(financialProfile),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        setRecommendations(data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to get recommendations');
    } finally {
      setLoading(false);
    }
  };

  const getRecommendations = async () => {
    setLoading(true);
    setError("");
    setRecommendations(null);

    try {
      const financialProfile: any = {};
      
      // Include transaction data if available
      if (transactionData) {
        financialProfile.transactionData = transactionData;
      }
      
      if (monthlyIncome) financialProfile.monthlyIncome = parseFloat(monthlyIncome);
      if (monthlySavings) financialProfile.monthlySavings = parseFloat(monthlySavings);
      if (age) financialProfile.age = parseInt(age);
      if (employmentStatus) financialProfile.employmentStatus = employmentStatus;
      if (existingSavings) financialProfile.existingSavings = parseFloat(existingSavings);
      if (dependents) financialProfile.dependents = parseInt(dependents);
      if (financialGoals.length > 0) financialProfile.financialGoals = financialGoals;
      financialProfile.riskTolerance = riskTolerance;

      if (!financialProfile.monthlyIncome && !financialProfile.monthlySavings && !financialProfile.age && !financialProfile.transactionData) {
        setError("Please provide at least your income, savings, age, or connect Gmail to analyze your transactions");
        setLoading(false);
        return;
      }

      const response = await fetch('/api/bank-schemes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(financialProfile),
      });

      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        setRecommendations(data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to get recommendations');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
      case 'high': return 'text-red-400 bg-red-500/10 border-red-500/20';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/20';
    }
  };

  const goalOptions = [
    "Retirement planning",
    "Buy a house",
    "Children's education",
    "Tax saving",
    "Emergency fund",
    "Wealth creation",
    "Short-term savings"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      <Navbar />

      <main className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12 pt-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
              <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"/>
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd"/>
              </svg>
              <span className="text-sm font-medium text-emerald-400">Gemini AI • Personalized Banking</span>
            </div>
            <h2 className="text-5xl font-bold tracking-tight mb-4 bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
              Bank Scheme Recommendations
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Get personalized banking and investment recommendations powered by Google Gemini AI
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Input Form */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50 p-6 shadow-2xl">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-700/50">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white">Your Profile</h3>
                    <p className="text-sm text-gray-400">Financial details</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Monthly Income (₹)</label>
                    <input
                      type="number"
                      value={monthlyIncome}
                      onChange={(e) => setMonthlyIncome(e.target.value)}
                      className="w-full rounded-lg border border-gray-600 bg-gray-900/50 px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                      placeholder="50000"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Monthly Savings (₹)</label>
                    <input
                      type="number"
                      value={monthlySavings}
                      onChange={(e) => setMonthlySavings(e.target.value)}
                      className="w-full rounded-lg border border-gray-600 bg-gray-900/50 px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                      placeholder="10000"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Age</label>
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full rounded-lg border border-gray-600 bg-gray-900/50 px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                      placeholder="30"
                    />
                  </div>

                  <div>
                    <label htmlFor="employment-status" className="block text-sm font-medium text-gray-300 mb-2">Employment Status</label>
                    <select
                      id="employment-status"
                      value={employmentStatus}
                      onChange={(e) => setEmploymentStatus(e.target.value)}
                      className="w-full rounded-lg border border-gray-600 bg-gray-900/50 px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                    >
                      <option>Salaried</option>
                      <option>Self-employed</option>
                      <option>Student</option>
                      <option>Retired</option>
                      <option>Unemployed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Existing Savings (₹)</label>
                    <input
                      type="number"
                      value={existingSavings}
                      onChange={(e) => setExistingSavings(e.target.value)}
                      className="w-full rounded-lg border border-gray-600 bg-gray-900/50 px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                      placeholder="200000"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Number of Dependents</label>
                    <input
                      type="number"
                      value={dependents}
                      onChange={(e) => setDependents(e.target.value)}
                      className="w-full rounded-lg border border-gray-600 bg-gray-900/50 px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                      placeholder="2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Financial Goals</label>
                    <div className="space-y-2">
                      {goalOptions.map(goal => (
                        <button
                          key={goal}
                          onClick={() => toggleGoal(goal)}
                          className={`w-full text-left px-3 py-2 rounded-lg border text-sm transition-colors ${
                            financialGoals.includes(goal)
                              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                              : 'bg-gray-900/50 border-gray-600 text-gray-400 hover:text-white hover:border-gray-500'
                          }`}
                        >
                          {goal}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Risk Tolerance</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['low', 'medium', 'high'] as const).map(risk => (
                        <button
                          key={risk}
                          onClick={() => setRiskTolerance(risk)}
                          className={`px-3 py-2 rounded-lg border text-sm font-medium capitalize transition-colors ${
                            riskTolerance === risk
                              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                              : 'bg-gray-900/50 border-gray-600 text-gray-400 hover:text-white hover:border-gray-500'
                          }`}
                        >
                          {risk}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={getRecommendations}
                    disabled={loading}
                    className="w-full group relative overflow-hidden rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 p-[2px] transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 mt-6"
                  >
                    <div className="relative flex items-center justify-center gap-3 rounded-xl bg-gray-900 px-6 py-4 transition-colors group-hover:bg-transparent group-disabled:bg-gray-900">
                      {loading ? (
                        <>
                          <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <span className="font-semibold text-white">Analyzing...</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"/>
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd"/>
                          </svg>
                          <span className="font-semibold text-white">Get Recommendations</span>
                        </>
                      )}
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Results */}
            <div className="lg:col-span-2">
              {error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-start gap-3">
                  <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              {transactionData && (
                <div className="mb-6 rounded-2xl bg-gradient-to-br from-blue-900/30 to-gray-900 border border-cyan-500/30 p-6 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-700/50">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                      <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white">Bank Statement Data</h3>
                      <p className="text-sm text-gray-400">Extracted from PDF</p>
                    </div>
                  </div>
                  <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-700/50">
                    <pre className="text-sm text-gray-300 whitespace-pre-wrap overflow-x-auto">
                      {JSON.stringify(transactionData, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              {!recommendations && !loading && !error && (
                <div className="rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50 p-12 shadow-2xl text-center">
                  <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mb-6">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">Ready to Find Your Perfect Bank Schemes?</h3>
                  <p className="text-gray-400 max-w-md mx-auto">
                    Fill in your financial details on the left and click "Get Recommendations" to receive personalized banking and investment suggestions powered by AI.
                  </p>
                </div>
              )}

              {recommendations && (
                <div className="space-y-6">
                  {/* Summary */}
                  <div className="rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50 p-6 shadow-2xl">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <h3 className="text-xl font-bold text-white">Summary</h3>
                    </div>
                    <p className="text-gray-300 leading-relaxed">{recommendations.summary}</p>
                  </div>

                  {/* Recommendations */}
                  {recommendations.recommendations.map((scheme, index) => (
                    <div key={index} className="rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50 p-6 shadow-2xl">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-2xl font-bold text-white mb-1">{scheme.schemeName}</h3>
                          {scheme.bankName && (
                            <p className="text-sm text-gray-400">{scheme.bankName}</p>
                          )}
                        </div>
                        <span className={`px-3 py-1.5 rounded-lg border text-xs font-semibold uppercase ${getRiskColor(scheme.riskLevel)}`}>
                          {scheme.riskLevel} Risk
                        </span>
                      </div>

                      <p className="text-gray-300 mb-6 leading-relaxed">{scheme.description}</p>

                      <div className="grid sm:grid-cols-2 gap-4 mb-6">
                        {scheme.expectedReturns && (
                          <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-4">
                            <div className="text-xs text-emerald-400 font-medium mb-1">Expected Returns</div>
                            <div className="text-lg font-bold text-white">{scheme.expectedReturns}</div>
                          </div>
                        )}
                        {scheme.lockInPeriod && (
                          <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 p-4">
                            <div className="text-xs text-blue-400 font-medium mb-1">Lock-in Period</div>
                            <div className="text-lg font-bold text-white">{scheme.lockInPeriod}</div>
                          </div>
                        )}
                      </div>

                      <div className="grid sm:grid-cols-2 gap-6 mb-6">
                        <div>
                          <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                            <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Benefits
                          </h4>
                          <ul className="space-y-2">
                            {scheme.benefits.map((benefit, i) => (
                              <li key={i} className="text-sm text-gray-400 flex items-start gap-2">
                                <span className="text-emerald-400 mt-1">•</span>
                                <span>{benefit}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
                            <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                            Eligibility
                          </h4>
                          <ul className="space-y-2">
                            {scheme.eligibility.map((criteria, i) => (
                              <li key={i} className="text-sm text-gray-400 flex items-start gap-2">
                                <span className="text-blue-400 mt-1">•</span>
                                <span>{criteria}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-gray-700/50">
                        <h4 className="text-sm font-semibold text-gray-300 mb-2">Why this is recommended for you:</h4>
                        <p className="text-sm text-gray-400 leading-relaxed">{scheme.recommendationReason}</p>
                      </div>
                    </div>
                  ))}

                  {/* Additional Advice */}
                  {recommendations.additionalAdvice && (
                    <div className="rounded-2xl bg-gradient-to-br from-cyan-900/30 to-gray-900 border border-cyan-500/30 p-6 shadow-2xl">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <h3 className="text-xl font-bold text-white">Additional Financial Advice</h3>
                      </div>
                      <p className="text-gray-300 leading-relaxed">{recommendations.additionalAdvice}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
