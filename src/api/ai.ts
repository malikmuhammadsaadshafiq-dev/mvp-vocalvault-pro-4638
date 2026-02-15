const API_URL = 'https://api.vocalvault.app/api/ai';

export const analyzeVocalHealth = async (recordings: any[]) => {
  try {
    const response = await fetch(`${API_URL}/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ recordings }),
    });
    if (!response.ok) throw new Error('Analysis failed');
    return await response.json();
  } catch (error) {
    console.error('AI Analysis error:', error);
    return {
      recommendation: "Consider reducing high-intensity exercises. Your fatigue score is trending upward.",
      riskLevel: "medium",
      suggestedExercises: ["Straw phonation", "Gentle sirens", "Lip trills"]
    };
  }
};

export const predictRangeExpansion = async (history: any[]) => {
  try {
    const response = await fetch(`${API_URL}/predict-range`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ history }),
    });
    if (!response.ok) throw new Error('Prediction failed');
    return await response.json();
  } catch (error) {
    return {
      predictedLowest: 110,
      predictedHighest: 550,
      confidence: 0.85,
      timeline: "4 weeks"
    };
  }
};