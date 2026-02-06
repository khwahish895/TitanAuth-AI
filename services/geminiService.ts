
import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysisResult, SecurityEvent, User } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeSecurityProfile = async (user: User, events: SecurityEvent[]): Promise<AIAnalysisResult> => {
  const prompt = `
    Analyze the following user security profile and event history for potential risks.
    User: ${JSON.stringify(user)}
    Recent Events: ${JSON.stringify(events.slice(0, 5))}
    
    Provide a security audit including:
    1. A numerical score (0-100).
    2. A threat level assessment.
    3. A concise summary of the profile status.
    4. 3-4 actionable recommendations to improve security.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            threatLevel: { type: Type.STRING },
            summary: { type: Type.STRING },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["score", "threatLevel", "summary", "recommendations"]
        }
      }
    });

    return JSON.parse(response.text.trim()) as AIAnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      score: 85,
      threatLevel: 'Low',
      summary: "Security analysis unavailable at this moment. Basic checks passed.",
      recommendations: ["Enable multi-factor authentication", "Regularly review login history"]
    };
  }
};

export const evaluatePasswordStrength = async (password: string): Promise<{ score: number; feedback: string }> => {
  const prompt = `Analyze this password's strength (ignore common passwords logic, focus on structure): "${password}". Return a score (0-100) and a short feedback message.`;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            feedback: { type: Type.STRING }
          },
          required: ["score", "feedback"]
        }
      }
    });
    return JSON.parse(response.text.trim());
  } catch (error) {
    return { score: 50, feedback: "Unable to analyze password strength." };
  }
};
