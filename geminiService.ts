import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ScriptContent, SEOData } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to clean markdown code blocks from response if present
const cleanText = (text: string) => {
  return text.replace(/```json/g, '').replace(/```/g, '').trim();
};

const SYSTEM_INSTRUCTION = `You are an expert Literary Analyst, Documentary Scriptwriter, and Polyglot Translator.
Your task is to create immersive, deep-dive YouTube documentary scripts based on books.
Strictly adhere to the user's constraints:
- No listicle formatting (Step 1, Rule 2).
- Narrative flow (storytelling).
- Comprehensive analysis with anecdotes.
- Output strictly in JSON format when requested.
`;

// Schema for SEO
const seoSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "High CTR YouTube Title" },
    description: { type: Type.STRING, description: "YouTube Description" },
    tags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Comma separated tags" },
    hashtags: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Hashtags" }
  },
  required: ["title", "description", "tags", "hashtags"]
};

// Schema for Complete Response
const contentSchema = {
  type: Type.OBJECT,
  properties: {
    script: { type: Type.STRING, description: "The full documentary script in markdown format." },
    seo: seoSchema
  },
  required: ["script", "seo"]
};

export const generateEnglishContent = async (bookName: string): Promise<ScriptContent> => {
  if (!apiKey) throw new Error("API Key is missing.");

  const prompt = `
    Analyze the book: "${bookName}".
    
    Part 1: Master Script
    Create a highly comprehensive, deep-dive YouTube documentary script (Target Duration: 10 minutes).
    - **LENGTH**: Aim for approximately 1800-2000 words. This typically equates to about 10 minutes of spoken audio.
    - **EXPANSION**: Provide extensive details and anecdotes to ensure the content is rich and fills the time meaningfully.
    - Hook: Compelling opening.
    - Body: Weave core ideas with specific anecdotes/examples from the book. Flow like a story. NO "Step 1" or listicles.
    - Outro: Value summary + CTA.
    
    Part 2: SEO
    Create high-CTR Title, Description, Tags, and Hashtags.

    Return the result as a structured JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: contentSchema
      }
    });

    const json = JSON.parse(cleanText(response.text || '{}'));
    
    return {
      language: 'English',
      script: json.script,
      seo: json.seo
    };
  } catch (error) {
    console.error("Error generating English content:", error);
    throw new Error("Failed to generate English content. Please try again.");
  }
};

export const generateTranslatedContent = async (
  originalScript: string, 
  targetLanguage: 'Hindi' | 'Marathi'
): Promise<ScriptContent> => {
  if (!apiKey) throw new Error("API Key is missing.");

  const prompt = `
    You are a professional translator for ${targetLanguage}.
    
    Task 1: Translate the following English script into natural, conversational ${targetLanguage} using **Devanagari Script** (देवनागरी).
    - **STRICTLY USE DEVANAGARI**: Do NOT use Latin/Roman script. All output must be in ${targetLanguage} script.
    - Tone: Natural, engaging, suitable for a native speaker narration.
    - Maintain the storytelling tone and the full depth of the content.

    Task 2: Translate/Adapt the SEO metadata for ${targetLanguage} into **Devanagari Script**.

    Original Script Reference:
    "${originalScript.substring(0, 50000)}" 
    
    Return the result as a structured JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: contentSchema
      }
    });

    const json = JSON.parse(cleanText(response.text || '{}'));

    return {
      language: targetLanguage,
      script: json.script,
      seo: json.seo
    };
  } catch (error) {
    console.error(`Error generating ${targetLanguage} content:`, error);
    throw new Error(`Failed to generate ${targetLanguage} content.`);
  }
};

export const generateAudioFromText = async (text: string, language: string): Promise<string> => {
  if (!apiKey) throw new Error("API Key is missing.");

  // 10 minutes of speech is roughly 1500-1800 words. 
  // Average 6 characters per word => ~11,000 characters.
  // We'll increase the slice to 15,000 to be safe and cover the full script.
  const previewText = text.slice(0, 15000); 

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: previewText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { 
              // Using 'Kore' as a neutral narrator voice. 
              // The model adapts accent based on language (Hindi/Marathi) text automatically.
              voiceName: 'Kore' 
            },
          },
        },
      },
    });

    const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!audioData) {
      throw new Error("No audio data received.");
    }
    return audioData;

  } catch (error) {
    console.error("Error generating audio:", error);
    throw new Error("Failed to generate audio.");
  }
};
