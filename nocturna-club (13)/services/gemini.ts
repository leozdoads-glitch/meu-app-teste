
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";

// Initialize the Gemini API client using the API key from environment variables.
// Always use a named parameter and direct access to process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateBookPlot = async (params: {
  subgenre: string;
  tropes: string[];
  intensity: string;
  protagonists: string;
  conflict: string;
}) => {
  const prompt = `Gere uma estrutura de livro de Dark Romance em Português do Brasil.
  Subgênero: ${params.subgenre}
  Tropes: ${params.tropes.join(', ')}
  Intensidade: ${params.intensity}
  Protagonistas: ${params.protagonists}
  Conflito: ${params.conflict}
  
  Retorne um JSON com: title, subtitle, synopsis (intensa e provocativa), triggerWarnings (lista), e uma lista de 10 chapters (apenas títulos e uma breve descrição do que acontece).`;

  try {
    // Upgraded to gemini-3-pro-preview for superior reasoning in creative plot generation.
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            subtitle: { type: Type.STRING },
            synopsis: { type: Type.STRING },
            triggerWarnings: { type: Type.ARRAY, items: { type: Type.STRING } },
            chapters: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  summary: { type: Type.STRING }
                }
              }
            }
          },
          required: ["title", "subtitle", "synopsis", "chapters"]
        }
      }
    });
    // Use response.text directly (not a method call).
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Erro ao gerar plot:", error);
    throw error;
  }
};

export const generateChapterContent = async (bookTitle: string, chapterTitle: string, summary: string, previousContext: string) => {
  const prompt = `Escreva o conteúdo completo de um capítulo para o livro de Dark Romance "${bookTitle}".
  Capítulo: "${chapterTitle}"
  O que deve acontecer: ${summary}
  Contexto anterior: ${previousContext || 'Início do livro'}
  
  Estilo: Imersivo, emocional, focado em tensão psicológica e física, diálogos afiados. Use Português do Brasil natural. Mínimo de 1000 palavras.`;

  try {
    // Upgraded to gemini-3-pro-preview to ensure high-quality creative writing for long form chapters.
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
    });
    // Use response.text directly.
    return response.text;
  } catch (error) {
    console.error("Erro ao gerar capítulo:", error);
    throw error;
  }
};

export const generateCoverImage = async (prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `Dark Romance book cover design, cinematic lighting, moody, elegant typography placement, focus on ${prompt}. No text on image, professional aesthetic.` }]
      },
      config: {
        imageConfig: { aspectRatio: "3:4" }
      }
    });

    // Iterate through all parts to find the image part (inlineData).
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64EncodeString: string = part.inlineData.data;
        return `data:image/png;base64,${base64EncodeString}`;
      }
    }
    return 'https://picsum.photos/seed/cover/400/600';
  } catch (error) {
    console.error("Erro ao gerar capa:", error);
    throw error;
  }
};
