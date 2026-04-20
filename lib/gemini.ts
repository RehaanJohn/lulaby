import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export interface FinancialProfile {
  monthlyIncome?: number;
  monthlySavings?: number;
  age?: number;
  employmentStatus?: string;
  existingSavings?: number;
  dependents?: number;
  financialGoals?: string[];
  riskTolerance?: 'low' | 'medium' | 'high';
  transactionData?: any; // PDF extracted transaction data
  mlxAnalysis?: string; // Analysis from MLX model
  requestedBanks?: string[]; // Specific banks to focus on
}

export interface BankSchemeRecommendation {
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

export interface BankSchemeResponse {
  recommendations: BankSchemeRecommendation[];
  summary: string;
  additionalAdvice?: string;
}

/**
 * Analyzes financial profile and recommends suitable bank schemes using Gemini AI
 * @param financialProfile - User's financial information
 * @returns Bank scheme recommendations tailored to the user's situation
 */
export async function getBankSchemeRecommendations(
  financialProfile: FinancialProfile
): Promise<BankSchemeResponse> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const transactionInfo = financialProfile.transactionData 
      ? `\n\nTransaction Data from Bank Statement/PDF:\n${JSON.stringify(financialProfile.transactionData, null, 2)}\n\nAnalyze this transaction data to understand the user's spending patterns, income sources, and financial behavior. Use this real data to provide more accurate recommendations.`
      : '';

    const mlxInfo = financialProfile.mlxAnalysis
      ? `\n\nMLX AI Analysis:\n${financialProfile.mlxAnalysis}\n\nConsider this AI analysis when making your recommendations. Build upon these insights to provide more targeted bank scheme recommendations.`
      : '';

    const bankFocus = financialProfile.requestedBanks && financialProfile.requestedBanks.length > 0
      ? `\n\nIMPORTANT: Focus specifically on schemes and products from these banks: ${financialProfile.requestedBanks.join(', ')}. Prioritize these banks in your recommendations.`
      : '';

    const prompt = `
You are a financial advisor specializing in Indian banking schemes and investment products. 
Analyze the following financial profile and recommend suitable bank schemes, savings plans, and investment products:

Financial Profile:
- Monthly Income: ${financialProfile.monthlyIncome ? `₹${financialProfile.monthlyIncome}` : 'Not specified'}
- Monthly Savings: ${financialProfile.monthlySavings ? `₹${financialProfile.monthlySavings}` : 'Not specified'}
- Age: ${financialProfile.age || 'Not specified'}
- Employment Status: ${financialProfile.employmentStatus || 'Not specified'}
- Existing Savings: ${financialProfile.existingSavings ? `₹${financialProfile.existingSavings}` : 'Not specified'}
- Number of Dependents: ${financialProfile.dependents || 'Not specified'}
- Financial Goals: ${financialProfile.financialGoals?.join(', ') || 'Not specified'}
- Risk Tolerance: ${financialProfile.riskTolerance || 'Not specified'}${transactionInfo}${mlxInfo}${bankFocus}

Based on this profile, recommend 3-5 suitable banking schemes/products including:
- Savings accounts (high-interest, salary accounts, etc.)
- Fixed deposits and recurring deposits
- Government schemes (PPF, NSC, Sukanya Samriddhi, etc.)
- Tax-saving instruments (ELSS, NPS, etc.)
- Credit facilities (loans, credit cards) if appropriate

For each recommendation, provide:
1. Scheme Name
2. Bank/Institution Name (if applicable)
3. Brief Description
4. Key Benefits (3-5 points)
5. Eligibility Criteria
6. Expected Returns (interest rate or approximate returns)
7. Lock-in Period (if any)
8. Risk Level (low/medium/high)
9. Why this is recommended for this specific profile

Also provide:
- An overall summary of the recommendations
- Additional financial advice tailored to this profile

Format your response as JSON with this structure:
{
  "recommendations": [
    {
      "schemeName": "string",
      "bankName": "string",
      "description": "string",
      "benefits": ["string"],
      "eligibility": ["string"],
      "expectedReturns": "string",
      "lockInPeriod": "string",
      "riskLevel": "low|medium|high",
      "recommendationReason": "string"
    }
  ],
  "summary": "string",
  "additionalAdvice": "string"
}
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Extract JSON from the response
    // Gemini sometimes wraps JSON in markdown code blocks
    let jsonText = text;
    const jsonMatch = text.match(/```json\n?([\s\S]*?)\n?```/);
    if (jsonMatch) {
      jsonText = jsonMatch[1];
    } else {
      // Try to find JSON object in the text
      const objectMatch = text.match(/\{[\s\S]*\}/);
      if (objectMatch) {
        jsonText = objectMatch[0];
      }
    }

    const parsedResponse: BankSchemeResponse = JSON.parse(jsonText);
    return parsedResponse;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw new Error('Failed to get bank scheme recommendations');
  }
}

/**
 * Generates a simple chatbot response using Gemini AI
 * @param message - User's message
 * @param conversationHistory - Previous conversation messages
 * @returns AI-generated response
 */
export async function getChatbotResponse(
  message: string,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Build conversation context
    const context = conversationHistory
      .map((msg) => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`)
      .join('\n');

    const prompt = context
      ? `${context}\nUser: ${message}\nAssistant:`
      : `User: ${message}\nAssistant:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Error calling Gemini API for chat:', error);
    throw new Error('Failed to get chatbot response');
  }
}
