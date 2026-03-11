"use client";

import { useAuth } from "@/lib/AuthContext";
import Link from "next/link";
import dynamic from 'next/dynamic';
import Navbar from "./components/Navbar";

const Hyperspeed = dynamic(() => import('./components/background'), { ssr: false });

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      <Hyperspeed />
      <Navbar />
      
      <main className="relative z-10 min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-6xl sm:text-7xl md:text-8xl font-bold tracking-tight mb-6">
            <span className="bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent">
              Fintech
            </span>
          </h1>
          
          <p className="text-xl sm:text-2xl text-gray-300 mb-4 max-w-2xl mx-auto leading-relaxed">
            Your intelligent financial assistant
          </p>
          
          <p className="text-base sm:text-lg text-gray-400 mb-12 max-w-2xl mx-auto">
            Discover personalized bank schemes and make smarter financial decisions.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {!user ? (
              <>
                <Link 
                  href="/login"
                  className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 p-[2px] transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <div className="relative flex items-center justify-center gap-3 rounded-xl bg-gray-900 px-8 py-4 transition-colors group-hover:bg-transparent">
                    <span className="text-lg font-semibold text-white">Get Started</span>
                    <svg className="w-5 h-5 text-white transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </div>
                </Link>
                <Link 
                  href="/login"
                  className="px-8 py-4 rounded-xl border border-gray-700 text-white hover:bg-gray-800/50 transition-colors text-lg font-semibold backdrop-blur-sm"
                >
                  Learn More
                </Link>
              </>
            ) : (
              <>
                <Link 
                  href="/bank-schemes"
                  className="group relative overflow-hidden rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 p-[2px] transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <div className="relative flex items-center justify-center gap-3 rounded-xl bg-gray-900 px-8 py-4 transition-colors group-hover:bg-transparent">
                    <span className="text-lg font-semibold text-white">Explore Bank Schemes</span>
                    <svg className="w-5 h-5 text-white transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </div>
                </Link>
              </>
            )}
          </div>

          <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-2xl mx-auto">
            <div className="p-8 rounded-2xl bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-700/50 backdrop-blur-sm hover:border-blue-500/50 transition-all">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center mb-5 mx-auto">
                <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z"/>
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd"/>
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Bank Schemes</h3>
              <p className="text-sm text-gray-400">Get personalized banking recommendations tailored to your financial goals</p>
            </div>

            <div className="p-8 rounded-2xl bg-gradient-to-br from-gray-800/50 to-gray-900/50 border border-gray-700/50 backdrop-blur-sm hover:border-emerald-500/50 transition-all">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mb-5 mx-auto">
                <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Privacy First</h3>
              <p className="text-sm text-gray-400">Your data stays secure with on-device processing and encryption</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
