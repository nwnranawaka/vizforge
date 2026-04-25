
import { GoogleGenAI, Type } from "@google/genai";
import { BusinessDNA, Model, StylePreset } from "../types";

const getAI = (apiKey?: string) => {
  const key = apiKey || process.env.GEMINI_API_KEY;
  if (!key) return null;
  return new GoogleGenAI({ apiKey: key });
};

export const detectProductCategory = async (base64Image: string, apiKey?: string): Promise<string> => {
  const ai = getAI(apiKey);
  if (!ai) return "Unknown Product";

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: base64Image.split(',')[1] || base64Image } },
          { text: "Identify the product category in this image in 1-3 words (e.g., 'Sunglasses', 'Lace Dress', 'Skincare Serum')." }
        ]
      }
    });
    return response.text?.trim() || "Product Detected";
  } catch (error) {
    console.error("Error detecting product:", error);
    return "Product Uploaded";
  }
};

const fetchImageAsBase64 = async (url: string): Promise<string> => {
  if (url.startsWith('data:')) return url.split(',')[1];
  try {
    const resp = await fetch(url);
    const blob = await resp.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    console.error("Failed to fetch image for AI analysis:", e);
    return "";
  }
};

export const generatePromptPack = async (
  dna: BusinessDNA,
  model: Model,
  products: { image: string, category: string }[],
  stylePreset: StylePreset,
  apiKey?: string
): Promise<any[]> => {
  const ai = getAI(apiKey);
  if (!ai) throw new Error("API Key missing");

  const modelBase64 = await fetchImageAsBase64(model.imageUrl);
  if (!modelBase64) throw new Error("Could not process model reference image");

  // System instruction for vision-aware prompt generation
  const systemInstruction = `
    You are VIZFORGE VISUAL INTELLIGENCE. 
    Analyze the provided images:
    - Image 1: The Model/Character reference.
    - Image 2: The Product to be featured.
    
    BUSINESS DNA:
    Brand: ${dna.brandName} | Niche: ${dna.niche} | Tone: ${dna.brandTone}
    
    CAMPAIGN STYLE (${stylePreset.name}):
    Locations: ${stylePreset.locations.join(', ')} | Lighting: ${stylePreset.lighting}
    
    CHARACTER LOCK:
    ${model.descriptor ? `STRICT CHARACTER CONSISTENCY: ${model.descriptor}` : 'Maintain consistency with Ref1 visual identity.'}
    
    TASK:
    Generate an optimized prompt for Nano Banana Pro (an image ref + text model).
    The prompt must merge the product and model naturally into the ${stylePreset.name} aesthetic.
    IMPORTANT: You must describe the character from Ref1 explicitly in the prompt to enforce the Character Lock.
    
    RESPONSE FORMAT:
    JSON array of objects:
    { "productId": number, "type": string, "prompt": string, "aspect_ratio": string }
    
    TYPES & RATIOS:
    - HERO_SHOT -> "16:9"
    - LIFESTYLE_SCENE -> "4:5"
    - ECOMMERCE_WHITE -> "1:1"
    - SOCIAL_AD_9x16 -> "9:16"
    - DETAIL_CLOSEUP -> "4:5"
    - FLAT_LAY -> "1:1"
    
    PROMPT STRUCTURE:
    "Ref1 (Model) and Ref2 (Product) in [Detailed Scene]. [LightingSpec]. [CameraSpec]. [Vibe]."
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: products.map((p, i) => ({
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: modelBase64 } },
          { inlineData: { mimeType: "image/jpeg", data: p.image.split(',')[1] } },
          { text: `Generate a cohesive campaign brief for Product ID ${i} (${p.category}) using the ${stylePreset.name} aesthetic.` }
        ]
      })),
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              productId: { type: Type.NUMBER },
              type: { type: Type.STRING },
              prompt: { type: Type.STRING },
              aspect_ratio: { type: Type.STRING }
            },
            required: ["productId", "type", "prompt", "aspect_ratio"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Error generating campaign prompts:", error);
    throw error;
  }
};

export const generateImageWithNanoBanana = async (
  prompt: string,
  modelUrl: string,
  productBase64: string,
  aspectRatio: string,
  apiKey: string
): Promise<string> => {
  if (!apiKey) throw new Error("Nano Banana API Key missing");

  const modelBase64 = await fetchImageAsBase64(modelUrl);
  if (!modelBase64) throw new Error("Could not process model reference image for generation");

  try {
    const response = await fetch("https://api.nano-banana.com/v1/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "nano-banana-pro",
        prompt: prompt,
        images: [
          modelBase64,
          productBase64.split(',')[1] || productBase64
        ],
        resolution: "2k",
        aspect_ratio: aspectRatio
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ error: "Unknown API error" }));
      throw new Error(err.error || `API responded with status ${response.status}`);
    }

    const data = await response.json();
    if (data.image) {
      return data.image.startsWith('data:') ? data.image : `data:image/png;base64,${data.image}`;
    }
    throw new Error("No image data in API response");
  } catch (error) {
    console.error("Error generating image with Nano Banana API:", error);
    throw error;
  }
};
