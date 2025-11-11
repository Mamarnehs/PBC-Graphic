import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateText = async (prompt: string, systemInstruction: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating text:", error);
    return "عذرًا، حدث خطأ أثناء محاولة إنشاء النص. يرجى المحاولة مرة أخرى.";
  }
};

interface ImageGenerationOptions {
    prompt: string;
    numberOfImages: number;
    aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
    stylePreset: string;
    negativePrompt: string;
}


export const generateImage = async (options: ImageGenerationOptions): Promise<string[]> => {
    const { prompt, numberOfImages, aspectRatio, stylePreset, negativePrompt } = options;
    
    let finalPrompt = prompt.trim();
    if (stylePreset && stylePreset !== 'none') {
        finalPrompt += `, ${stylePreset} style`;
    }
    if (negativePrompt) {
        finalPrompt += `. Negative prompt: ${negativePrompt}`;
    }

    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: finalPrompt,
            config: {
              numberOfImages: numberOfImages,
              outputMimeType: 'image/jpeg',
              aspectRatio: aspectRatio,
            },
        });

        return response.generatedImages.map(img => `data:image/jpeg;base64,${img.image.imageBytes}`);
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("فشل إنشاء الصورة. يرجى التحقق من المطالبة والمحاولة مرة أخرى.");
    }
};

interface ImageEditOptions {
    base64Image: string;
    mimeType: string;
    prompt: string;
}

export const editImage = async (options: ImageEditOptions): Promise<string[]> => {
    const { base64Image, mimeType, prompt } = options;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [
                    {
                        inlineData: {
                            data: base64Image,
                            mimeType: mimeType,
                        },
                    },
                    { text: prompt },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const editedImages: string[] = [];
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                // The API returns the raw base64 data, so we prepend the data URI scheme
                editedImages.push(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
            }
        }

        if (editedImages.length === 0) {
            throw new Error("لم يتم إرجاع أي صورة من النموذج.");
        }
        
        return editedImages;

    } catch (error) {
        console.error("Error editing image:", error);
        throw new Error("فشل تعديل الصورة. يرجى التأكد من أن الصورة والوصف مناسبان والمحاولة مرة أخرى.");
    }
};
