import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DOMAIN_KNOWLEDGE } from "../constants";
import { SiteStructure } from "../types";

export const generateSiteStructure = async (
  types: string[],
  tone: string,
  websiteName: string,
  targetKeyword: string,
  maxPages: number,
  customApiKey?: string
): Promise<SiteStructure> => {
  const apiKey = customApiKey || process.env.API_KEY;

  if (!apiKey) {
    throw new Error("API Key is required. Please enter your Gemini API key.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const modelId = "gemini-2.5-flash";

  const prompt = `
    Create a comprehensive website structure (sitemap) for a gambling website.
    
    Target Website: ${websiteName || "Not specified (use generic)"}
    Main Target Keyword (SEO): ${targetKeyword || "Not specified (use best judgement)"}
    Target Page Count Limit: ${maxPages > 0 ? maxPages : "Optimal amount based on business type"}
    Selected Business Types: ${types.join(", ")}.
    Brand Tone: ${tone}.

    Refer strictly to the CONTEXT provided below to determine Priority and URL paths.
    
    ${DOMAIN_KNOWLEDGE}
    
    INSTRUCTIONS:
    1. **SEO Research**: First, analyze the 'Main Target Keyword'. Think about what long-tail keywords relate to it.
    2. **Integration**: Use the 'Main Target Keyword' inside the 'title' and 'seoKeywords' of the most important pages (Priority 1 & 2).
    3. **Structure**: Output a JSON object containing the site structure. Ensure the 'nodes' array is sorted by Priority (1 to 5).
    4. **Variety**: If multiple business types are selected, mix the high-priority pages of the primary type with the money-makers of the secondary type.
    5. **Page Limit Constraint**: You MUST STRICTLY limit the number of nodes to approximately ${maxPages > 0 ? maxPages : "20-30"}. 
       - If the limit is tight (e.g., 5-10 pages), ONLY include Priority 1 (Must-Have) and top Priority 2 (Money Makers). Drop Priority 3/4/5.
       - You must decide which pages are most critical for revenue and survival to fit within the limit.

    Output Schema Details:
    - 'seoStrategy': A brief text explaining how the structure targets the specific keyword provided.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      siteName: { type: Type.STRING, description: "A creative name for the site based on the types and input" },
      primaryFocus: { type: Type.STRING, description: "The main focus derived from the input" },
      summary: { type: Type.STRING, description: "A brief strategy explanation of why this structure was chosen." },
      seoStrategy: { type: Type.STRING, description: "Analysis of the target keyword and how it is distributed in the structure." },
      nodes: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            path: { type: Type.STRING, description: "The URL path (e.g., /register)" },
            title: { type: Type.STRING, description: "Page title in Thai (optimized with the Target Keyword)" },
            description: { type: Type.STRING, description: "Purpose of the page based on the rules" },
            priority: { type: Type.INTEGER, description: "1, 2, 3, 4, or 5" },
            category: { 
              type: Type.STRING, 
              enum: ['Must-Have', 'Money Maker', 'Traffic Magnet', 'Trust & Support', 'Niche', 'Other', 'Core', 'Main Vertical', 'SEO Keyword'],
              description: "The category classification from the rules"
            },
            seoKeywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3-4 potential Thai SEO keywords for this page, starting with the Main Target Keyword where appropriate." }
          },
          required: ["path", "title", "description", "priority", "category", "seoKeywords"]
        }
      }
    },
    required: ["siteName", "nodes", "summary", "primaryFocus", "seoStrategy"]
  };

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.4,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini");
    }

    return JSON.parse(text) as SiteStructure;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};