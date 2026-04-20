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
  
  // MLX state
  const [mlxLoading, setMlxLoading] = useState(false);
  const [mlxResponse, setMlxResponse] = useState<any>(null);
  const [mlxError, setMlxError] = useState("");
  const [emailInfo, setEmailInfo] = useState<{ subject: string; from: string; date: string } | null>(null);
  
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
      } catch (error) {
        console.error('Failed to parse transaction data:', error);
      }
    }
  }, []);

  const generateMLXResponse = async () => {
    setMlxLoading(true);
    setMlxError("");
    setMlxResponse(null);

    try {
      // Get access token from localStorage
      const accessToken = localStorage.getItem('gmailAccessToken');
      
      let emailContent = '';
      let emailFound = false;
      
      if (!accessToken) {
        setMlxError("Please connect your Gmail account first (click 'Authenticate Gmail' in the navbar)");
        setMlxLoading(false);
        return;
      }

      try {
        // Fetch latest email from rehaanrafael.john@gmail.com
        const gmailResponse = await fetch('/api/gmail/read', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accessToken,
            query: 'from:rehaanrafael.john@gmail.com',
            maxResults: 1
          }),
        });

        const gmailData = await gmailResponse.json();
        
        if (gmailData.success && gmailData.data && gmailData.data.length > 0) {
          const emailMessage = gmailData.data[0];
          // Prioritize full body over snippet
          let rawContent = emailMessage.body || emailMessage.snippet || '';
          emailFound = true;
          
          // Pre-process: Extract only relevant bank statement content
          // Look for keywords and trim unnecessary content
          const keywords = ['account', 'transaction', 'balance', 'debit', 'credit', 'statement', 'bank', 'UPI', 'IFSC', 'MICR'];
          
          // Limit content to 8000 characters to speed up processing
          if (rawContent.length > 8000) {
            // Try to find bank statement section
            const statementStart = rawContent.search(/(statement|account|saving|balance)/i);
            if (statementStart > 0 && statementStart < rawContent.length / 2) {
              rawContent = rawContent.substring(statementStart);
            }
            rawContent = rawContent.substring(0, 8000);
          }
          
          // Remove excessive whitespace
          emailContent = rawContent.replace(/\s+/g, ' ').trim();
          
          // Store email info for display
          setEmailInfo({
            subject: emailMessage.subject || 'No subject',
            from: emailMessage.from || 'Unknown',
            date: emailMessage.date || 'Unknown date'
          });
          
          console.log('Email fetched:', {
            subject: emailMessage.subject,
            from: emailMessage.from,
            originalLength: rawContent.length,
            processedLength: emailContent.length,
            hasBody: !!emailMessage.body,
            hasSnippet: !!emailMessage.snippet
          });

          if (!emailContent || emailContent.length < 50) {
            throw new Error('Email content is empty or too short');
          }
        } else {
          throw new Error('No email found from rehaanrafael.john@gmail.com');
        }
      } catch (gmailError: any) {
        console.error('Gmail fetch error:', gmailError);
        setMlxError(`Failed to fetch email: ${gmailError.message}. Make sure you have connected Gmail and there's an email from rehaanrafael.john@gmail.com`);
        setMlxLoading(false);
        return;
      }

      if (!emailFound || !emailContent) {
        setMlxError('No email content found. Please ensure you have an email from rehaanrafael.john@gmail.com with bank statement data.');
        setMlxLoading(false);
        return;
      }

      const systemPrompt = `Extract bank statement data as JSON. Include: accountDetails (accountType, accountNumber, holderName, address, branchName, branchCode, micrCode, ifscCode, nomineeRegistered, availableBalance), transactionOverview (openingBalance, openingDate, transactions array with date, description, refNo, credit, debit, balance), summary (totalCredits, totalDebits, closingBalance, transactionCount). Return only valid JSON.`;

      const userPrompt = `Extract bank statement from:\n\n${emailContent}`;

      console.log('Sending to MLX:', {
        emailLength: emailContent.length,
        systemPromptLength: systemPrompt.length,
        userPromptLength: userPrompt.length
      });

      const response = await fetch('http://127.0.0.1:8080/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
          ],
          temperature: 0.5,
          max_tokens: 2000
        }),
      });

      if (!response.ok) {
        throw new Error(`MLX server error: ${response.status}`);
      }

      const data = await response.json();
      setMlxResponse(data);
    } catch (err: any) {
      setMlxError(err.message || 'Failed to get MLX response');
    } finally {
      setMlxLoading(false);
    }
  };

  const generateGeminiRecommendations = async () => {
    if (!mlxResponse) {
      setError("Please generate MLX response first");
      return;
    }

    setLoading(true);
    setError("");
    setRecommendations(null);

    try {
      // Extract the MLX content for the prompt
      const mlxContent = mlxResponse?.choices?.[0]?.message?.content || JSON.stringify(mlxResponse);
      
      const financialProfile: any = {
        mlxAnalysis: mlxContent,
        transactionData: transactionData,
        requestedBanks: ["SBI", "ICICI Bank", "Bank of India"]
      };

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
              <span className="text-sm font-medium text-emerald-400">MLX AI + Gemini • Hybrid Analysis</span>
            </div>
            <h2 className="text-5xl font-bold tracking-tight mb-4 bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent">
              Bank Scheme Recommendations
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Get personalized banking and investment recommendations powered by MLX and Gemini AI
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* MLX Response Panel */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700/50 p-6 shadow-2xl">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-700/50">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white">MLX AI Model</h3>
                    <p className="text-sm text-gray-400">Bank statement extraction</p>
                  </div>
                </div>

                <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <p className="text-xs text-blue-300">
                    💡 This will scan your latest email from <span className="font-mono">rehaanrafael.john@gmail.com</span> for bank statement data
                  </p>
                </div>

                <button
                  onClick={generateMLXResponse}
                  disabled={mlxLoading}
                  className="w-full group relative overflow-hidden rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 p-[2px] transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  <div className="relative flex items-center justify-center gap-3 rounded-xl bg-gray-900 px-6 py-4 transition-colors group-hover:bg-transparent group-disabled:bg-gray-900">
                    {mlxLoading ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span className="font-semibold text-white">Extracting Data...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span className="font-semibold text-white">Extract from Email</span>
                      </>
                    )}
                  </div>
                </button>

                {emailInfo && (
                  <div className="mt-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <p className="text-xs font-semibold text-green-300 mb-1">✓ Email Found</p>
                    <p className="text-xs text-gray-300">
                      <strong>Subject:</strong> {emailInfo.subject}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      From: {emailInfo.from} • {emailInfo.date}
                    </p>
                  </div>
                )}

                {mlxError && (
                  <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                    {mlxError}
                  </div>
                )}

                {mlxResponse && (
                  <div className="mt-6">
                    <h4 className="text-sm font-semibold text-gray-300 mb-3">📊 Extracted Bank Statement Data</h4>
                    <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-700/50 max-h-96 overflow-y-auto">
                      <pre className="text-xs text-gray-300 whitespace-pre-wrap">
                        {JSON.stringify(mlxResponse, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

                {mlxResponse && (
                  <div className="mt-6 pt-6 border-t border-gray-700/50">
                    <h4 className="text-sm font-semibold text-gray-300 mb-3">Step 2: Get Bank Recommendations</h4>
                    <button
                      onClick={generateGeminiRecommendations}
                      disabled={loading}
                      className="w-full group relative overflow-hidden rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 p-[2px] transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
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
                            <span className="font-semibold text-white">Generate Gemini Recommendations</span>
                          </>
                        )}
                      </div>
                    </button>
                    <p className="mt-3 text-xs text-gray-400 text-center">
                      Get curated schemes from SBI, ICICI & Bank of India
                    </p>
                  </div>
                )}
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
                  <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center mb-6">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">Ready to Get AI-Powered Analysis?</h3>
                  <p className="text-gray-400 max-w-md mx-auto mb-4">
                    Follow these simple steps:
                  </p>
                  <div className="max-w-lg mx-auto text-left space-y-3">
                    <div className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-500 text-white text-sm font-bold flex items-center justify-center">1</span>
                      <p className="text-gray-300 text-sm">Generate MLX response for initial financial analysis</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-500 text-white text-sm font-bold flex items-center justify-center">2</span>
                      <p className="text-gray-300 text-sm">Get curated bank schemes from SBI, ICICI & Bank of India using Gemini AI</p>
                    </div>
                  </div>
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
