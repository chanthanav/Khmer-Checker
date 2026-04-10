import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || "" });

export type ReviewMode = "correct" | "formalize" | "transliterate";

export interface ReviewResult {
  original: string;
  refined: string;
  explanation: string;
  changes: {
    type: "spelling" | "grammar" | "tone" | "transliteration";
    original: string;
    replacement: string;
    reason: string;
  }[];
}

export async function reviewKhmerText(text: string, mode: ReviewMode): Promise<ReviewResult> {
  const systemInstructions = {
    correct: `You are an expert Khmer linguist. Your task is to correct spelling and grammar in the provided Khmer text. 
    Focus on:
    - Contextual spelling (words that look similar but mean different things).
    - Grammatical structure and syntax.
    - Maintaining the original meaning while improving clarity.
    Provide a JSON response with the refined text and a list of specific changes made with educational explanations.`,
    
    formalize: `You are an expert Khmer linguist specializing in formal and official communication. 
    Your task is to convert spoken Khmer or slang into formal/written Khmer suitable for official documents and business emails.
    Focus on:
    - Replacing slang with professional vocabulary.
    - Adjusting sentence structure for formal standards.
    - Ensuring the tone is respectful and professional.
    Provide a JSON response with the refined text and a list of specific changes made with educational explanations.`,
    
    transliterate: `You are an expert Khmer linguist. Your task is to convert Romanized Khmer (Latin script/Khmer Latin) into correctly spelled Khmer script using the Chuon Nath Dictionary standard.
    Focus on:
    - Accurate conversion of phonetics to script.
    - Correcting common transliteration ambiguities.
    - Ensuring the final script follows standard spelling rules.
    Provide a JSON response with the refined text and a list of specific changes made with educational explanations.`
  };

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: text,
    config: {
      systemInstruction: systemInstructions[mode],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          original: { type: Type.STRING },
          refined: { type: Type.STRING },
          explanation: { type: Type.STRING, description: "A brief overall explanation of the improvements." },
          changes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, enum: ["spelling", "grammar", "tone", "transliteration"] },
                original: { type: Type.STRING },
                replacement: { type: Type.STRING },
                reason: { type: Type.STRING }
              },
              required: ["type", "original", "replacement", "reason"]
            }
          }
        },
        required: ["original", "refined", "explanation", "changes"]
      }
    }
  });

  const result = JSON.parse(response.text || "{}");
  return result as ReviewResult;
}
