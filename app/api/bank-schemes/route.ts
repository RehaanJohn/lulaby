import { NextRequest, NextResponse } from 'next/server';
import { getBankSchemeRecommendations, FinancialProfile } from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const financialProfile: FinancialProfile = body;

    // Validate that at least some financial information is provided
    if (!financialProfile.monthlyIncome && !financialProfile.monthlySavings && !financialProfile.age && !financialProfile.transactionData && !financialProfile.mlxAnalysis) {
      return NextResponse.json(
        { error: 'Please provide at least some financial information (income, savings, age, transaction data, or MLX analysis)' },
        { status: 400 }
      );
    }

    const recommendations = await getBankSchemeRecommendations(financialProfile);
    
    return NextResponse.json(recommendations);
  } catch (error: any) {
    console.error('Bank Scheme API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get bank scheme recommendations' },
      { status: 500 }
    );
  }
}
