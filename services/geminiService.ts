import { GoogleGenAI, Type } from "@google/genai";
import { Question, QuestionType } from "../types";

// Safety check for API Key
const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

export const GeminiService = {
  /**
   * Generates a survey structure based on a user prompt.
   */
  generateSurveyQuestions: async (topic: string): Promise<Question[]> => {
    if (!apiKey) {
      console.warn("API Key is missing. Returning mock data.");
      return [];
    }

    try {
      const model = "gemini-2.5-flash";
      const prompt = `Create a list of 5-7 diverse survey questions for a survey about: "${topic}". 
      Include a mix of Multiple Choice, Rating, and Text questions. 
      Return ONLY the raw JSON array. Do not include markdown formatting.`;

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                type: { type: Type.STRING, enum: Object.values(QuestionType) },
                required: { type: Type.BOOLEAN },
                options: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING }
                    }
                  }
                }
              },
              required: ["title", "type", "required"]
            }
          }
        }
      });

      const rawQuestions = JSON.parse(response.text || "[]");
      
      // Post-process to add IDs
      return rawQuestions.map((q: any) => ({
        ...q,
        id: crypto.randomUUID(),
        options: q.options?.map((o: any) => ({ ...o, id: crypto.randomUUID() })) || []
      }));

    } catch (error) {
      console.error("Gemini Survey Gen Error:", error);
      throw error;
    }
  },

  /**
   * Analyzes survey responses to provide insights.
   */
  analyzeResponses: async (questions: Question[], responses: any[]): Promise<string> => {
     if (!apiKey) return "API Key required for AI analysis.";

     try {
       const model = "gemini-2.5-flash";
       const dataSummary = JSON.stringify({ questions, responses: responses.slice(0, 50) }); // Limit context
       const prompt = `Analyze the following survey data and provide a concise, executive summary of the key findings, trends, and sentiment.
       Data: ${dataSummary}`;

       const response = await ai.models.generateContent({
         model,
         contents: prompt,
       });

       return response.text || "No analysis generated.";
     } catch (error) {
       console.error("Gemini Analysis Error:", error);
       return "Failed to generate AI analysis.";
     }
  }
};
