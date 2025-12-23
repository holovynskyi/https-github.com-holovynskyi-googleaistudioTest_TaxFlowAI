
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function processReceiptImage(base64Data: string): Promise<any> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Analyze this receipt image and extract the following information in JSON format:
    - merchant: Name of the store or service
    - amount: Total amount paid (number)
    - taxAmount: Tax amount if available, otherwise estimate or 0 (number)
    - date: Date of transaction (YYYY-MM-DD)
    - category: Choose one from ['Food', 'Drink', 'Taxi', 'Travel', 'Supplies', 'Software', 'Rent', 'Utilities', 'Other']
    - isBusinessLikely: Boolean based on the items purchased
    - items: List of items purchased
    Return ONLY the JSON.`;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { mimeType: "image/jpeg", data: base64Data } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          merchant: { type: Type.STRING },
          amount: { type: Type.NUMBER },
          taxAmount: { type: Type.NUMBER },
          date: { type: Type.STRING },
          category: { type: Type.STRING },
          isBusinessLikely: { type: Type.BOOLEAN },
          items: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["merchant", "amount", "date", "category"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    return null;
  }
}
