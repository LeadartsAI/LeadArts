import { GoogleGenerativeAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not set");
}

const genAI = new GoogleGenerativeAI(apiKey);

export async function generateImage(prompt: string, model: string, imageCount: number, aspectRatio: string): Promise<string[]> {
  const ai = new GoogleGenerativeAI(apiKey);
  const response = await ai.models.generateImages({
    model: model,
    prompt: prompt,
    config: {
      numberOfImages: imageCount,
      aspectRatio: aspectRatio,
    },
  });

  if (response.generatedImages.length > 0) {
    return response.generatedImages.map(image => `data:image/png;base64,${image.image.imageBytes}`);
  }

  throw new Error("No image was generated.");
}

export async function improvePrompt(prompt: string): Promise<string> {
  const model = genAI.getGenerativeModel({ model: "gemini-pro" });
  const fullPrompt = `You are a creative assistant. Please improve this image generation prompt, making it more vivid and detailed: "${prompt}"`;
  const result = await model.generateContent(fullPrompt);
  const response = await result.response;
  const text = response.text();
  return text;
}

export async function describeImage(imageData: string): Promise<string> {
  const model = genAI.getGenerativeModel({ model: "gemini-pro-vision" });
  const prompt = "Describe this image in detail for the purpose of generating a new image from the description.";
  const imageParts = [
    {
      inlineData: {
        data: imageData.split(',')[1],
        mimeType: "image/jpeg", // Assuming jpeg, will need to be more robust
      },
    },
  ];

  const result = await model.generateContent([prompt, ...imageParts]);
  const response = await result.response;
  const text = response.text();
  return text;
}
