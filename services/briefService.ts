import { GoogleGenAI, Type } from "@google/genai";
import { PageStructure } from "../types";

const SYSTEM_INSTRUCTION = `
You are a Senior SEO Specialist for the Thai Online Lottery market (Gray Niche).
Your goal is to provide a structured **SEO Brief** in a specific format.

**Tone & Style:**
- Use "Real User Language" (Natural Thai).
- Specific gambling jargon (e.g., แทงไม่อั้น, บาทละ 900, จ่ายเต็ม).

**Strict Constraints:**
1.  **Main Keywords**: EXACTLY 3 high-volume keywords.
2.  **Additional Keywords**: EXACTLY 10 LSI/Long-tail keywords.
3.  **SEO Title**: 60-70 Characters max. Catchy, includes main keyword.
4.  **SEO Description**: 130-150 Characters max. Summarizes content.
5.  **Internal Links**: Suggest exactly 3 internal pages to link to, with specific anchor text.
6.  **URL**: Must be the full absolute URL (starting with https://).
`;

export const generateBrief = async (page: PageStructure, siteName?: string, customApiKey?: string): Promise<string> => {
  try {
    const apiKey = customApiKey || process.env.API_KEY;

    if (!apiKey) {
      throw new Error("API Key is required. Please enter your Gemini API key.");
    }

    const ai = new GoogleGenAI({ apiKey });

    const brandName = siteName || "the website";

    const prompt = `
    Analyze this page for "${brandName}" (Online Lottery/Casino/Slots/Sports Site):
    - **URL**: ${page.url}
    - **Category**: ${page.category}
    - **Target Keyword**: ${page.mainKeyword}
    - **Concept**: ${page.pageTitle}

    Return the result in Thai language.
    Ensure strict adherence to the keyword counts (3 Main, 10 Additional).
    Ensure the URL output is the Full Absolute URL starting with https://.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mainKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of exactly 3 main keywords",
            },
            additionalKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of exactly 10 additional/LSI keywords",
            },
            url: {
              type: Type.STRING,
              description: "The full absolute URL starting with https://",
            },
            seoTitle: {
              type: Type.STRING,
              description: "Optimized SEO Title (60-70 chars)",
            },
            seoDescription: {
              type: Type.STRING,
              description: "Optimized Meta Description (130-150 chars)",
            },
            internalLinks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3 internal linking suggestions with anchor text (e.g., 'Page Name (Anchor: Text)')",
            },
          },
          required: ["mainKeywords", "additionalKeywords", "url", "seoTitle", "seoDescription", "internalLinks"],
        },
      },
    });

    return response.text || "{}";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate keyword strategy.");
  }
};
