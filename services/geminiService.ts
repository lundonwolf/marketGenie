import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ListingData } from "../types";

// Helper to convert File to Base64
export const fileToPart = (file: File): Promise<{ inlineData: { data: string; mimeType: string } }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const listingSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "A compelling, SEO-friendly title for the product listing (max 80 chars).",
    },
    description: {
      type: Type.STRING,
      description: "A detailed, professional description of the item, highlighting features and condition. Use formatting like bullet points if necessary.",
    },
    category: {
      type: Type.STRING,
      description: "The most appropriate category hierarchy (e.g., Electronics > Audio > Headphones).",
    },
    condition: {
      type: Type.STRING,
      enum: [
        'New',
        'Like New',
        'Very Good',
        'Good',
        'Fair',
        'For Parts/Not Working'
      ],
      description: "The condition of the item based on visual inspection.",
    },
    price: {
      type: Type.OBJECT,
      properties: {
        amount: { type: Type.NUMBER, description: "Recommended listing price." },
        currency: { type: Type.STRING, description: "Currency code, e.g., USD." },
        min: { type: Type.NUMBER, description: "Lower bound of estimated value." },
        max: { type: Type.NUMBER, description: "Upper bound of estimated value." },
        justification: { type: Type.STRING, description: "Short explanation for the price estimate based on market knowledge." },
      },
      required: ["amount", "currency", "min", "max", "justification"],
    },
    attributesArray: {
        type: Type.ARRAY,
        items: {
            type: Type.OBJECT,
            properties: {
                key: { type: Type.STRING },
                value: { type: Type.STRING }
            },
            required: ["key", "value"]
        }
    },
    missingInfo: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of questions to ask the user for details that could not be visually determined (e.g., 'Is there a tear on the back?', 'What is the exact model number?').",
    },
    keywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Search keywords/tags for the listing.",
    },
  },
  required: ["title", "description", "category", "condition", "price", "missingInfo", "keywords", "attributesArray"],
};

export const generateListing = async (files: File[], additionalContext: string = ""): Promise<ListingData> => {
  const apiKey = process.env.API_KEY;
  
  if (!apiKey) {
    throw new Error("Missing API Key. Please create a .env file with API_KEY=your_key.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const imageParts = await Promise.all(files.map(fileToPart));

  const prompt = `
    Analyze these images to create a professional online marketplace listing (eBay/Facebook Marketplace).
    Identify the item, brand, model, color, material, condition, and any visible defects.
    
    Context from user: "${additionalContext}"
    
    If you cannot see specific details (like size tag or model number), list them in 'missingInfo'.
    Estimate a fair market price based on the visual condition and item type.
    
    Return a JSON object.
    For 'attributesArray', extract as many specific details as possible (e.g. [{"key": "Brand", "value": "Nike"}, {"key": "Size", "value": "L"}]).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
            role: 'user',
            parts: [...imageParts, { text: prompt }]
        }
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: listingSchema,
        systemInstruction: "You are an expert reseller assistant. You write high-converting, accurate, and honest product listings.",
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Empty response from AI");

    const parsed = JSON.parse(jsonText);
    
    // Transform attributesArray back to Record<string, string> for easier frontend use
    const attributes: Record<string, string> = {};
    if (parsed.attributesArray && Array.isArray(parsed.attributesArray)) {
        parsed.attributesArray.forEach((item: {key: string, value: string}) => {
            attributes[item.key] = item.value;
        });
    }

    return {
        ...parsed,
        attributes
    };

  } catch (error) {
    console.error("Error generating listing:", error);
    throw error;
  }
};