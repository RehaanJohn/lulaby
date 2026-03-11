# Bank Scheme Recommendations API

This API uses Google's Gemini AI to analyze your financial profile and recommend suitable bank schemes and investment products.

## API Endpoint

**POST** `/api/bank-schemes`

## Request Body

```json
{
  "monthlyIncome": 50000,
  "monthlySavings": 10000,
  "age": 30,
  "employmentStatus": "Salaried",
  "existingSavings": 200000,
  "dependents": 2,
  "financialGoals": ["Buy a house", "Children's education", "Retirement planning"],
  "riskTolerance": "medium"
}
```

### Fields:
- `monthlyIncome` (optional): Monthly income in rupees
- `monthlySavings` (optional): Monthly savings amount in rupees
- `age` (optional): Age in years
- `employmentStatus` (optional): "Salaried", "Self-employed", "Student", etc.
- `existingSavings` (optional): Total savings/investments currently held
- `dependents` (optional): Number of people depending on you financially
- `financialGoals` (optional): Array of financial goals
- `riskTolerance` (optional): "low", "medium", or "high"

## Response

```json
{
  "recommendations": [
    {
      "schemeName": "Public Provident Fund (PPF)",
      "bankName": "Any nationalized bank or post office",
      "description": "Long-term savings scheme with tax benefits",
      "benefits": [
        "Tax deduction under Section 80C",
        "Tax-free returns",
        "Secure government-backed scheme"
      ],
      "eligibility": [
        "Indian citizen",
        "Minimum deposit: ₹500",
        "Maximum deposit: ₹1.5 lakh per year"
      ],
      "expectedReturns": "7.1% per annum (current rate)",
      "lockInPeriod": "15 years",
      "riskLevel": "low",
      "recommendationReason": "Perfect for long-term wealth creation with tax benefits..."
    }
  ],
  "summary": "Based on your financial profile...",
  "additionalAdvice": "Consider diversifying your investments..."
}
```

## Usage Example

### Using fetch:

```javascript
const response = await fetch('/api/bank-schemes', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    monthlyIncome: 50000,
    monthlySavings: 10000,
    age: 30,
    employmentStatus: 'Salaried',
    riskTolerance: 'medium',
    financialGoals: ['Retirement planning', 'Tax saving']
  }),
});

const data = await response.json();
console.log(data.recommendations);
```

### Using in a React component:

```typescript
'use client';

import { useState } from 'react';

export default function BankSchemeRecommender() {
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);

  const getRecommendations = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/bank-schemes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monthlyIncome: 50000,
          monthlySavings: 10000,
          age: 30,
          riskTolerance: 'medium'
        }),
      });
      const data = await response.json();
      setRecommendations(data);
    } catch (error) {
      console.error('Error:', error);
    }
    setLoading(false);
  };

  return (
    <div>
      <button onClick={getRecommendations}>
        Get Bank Scheme Recommendations
      </button>
      {loading && <p>Loading...</p>}
      {recommendations && (
        <div>
          <h2>Recommendations</h2>
          {recommendations.recommendations.map((scheme, index) => (
            <div key={index}>
              <h3>{scheme.schemeName}</h3>
              <p>{scheme.description}</p>
              <p>Expected Returns: {scheme.expectedReturns}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

## Gemini Utility Functions

The API is powered by the Gemini utility functions in `lib/gemini.ts`:

### `getBankSchemeRecommendations(financialProfile)`
Main function that analyzes financial profile and returns personalized bank scheme recommendations.

### `getChatbotResponse(message, conversationHistory)`
General-purpose chatbot function for Q&A using Gemini AI.

## Setup

1. Add your Gemini API key to `.env.local`:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```

2. The API key is already configured in the project at:
   ```
   GEMINI_API_KEY=AIzaSyCGwR-rOoolc8l7E44e9zYIV-5oPpWb6Ws
   ```

3. Restart your development server to apply the changes.

## Error Handling

The API will return appropriate error messages:

- **400 Bad Request**: Missing required financial information
- **500 Internal Server Error**: Issues with Gemini API or processing
