import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SongAnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Schema semplificato: Solo titolo e autore
const songSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "Il titolo della canzone estratto dal documento.",
    },
    author: {
      type: Type.STRING,
      description: "L'autore o compositore della canzone.",
    },
  },
  required: ["title"],
};

export const analyzePdf = async (base64Data: string): Promise<SongAnalysisResult> => {
  try {
    const cleanBase64 = base64Data.replace(/^data:application\/pdf;base64,/, "");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "application/pdf",
              data: cleanBase64,
            },
          },
          {
            text: "Analizza la prima pagina di questo spartito. Estrai solamente il titolo e l'autore (se presente). Non inventare nulla.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: songSchema,
        temperature: 0.1, 
      },
    });

    if (response.text) {
      const parsed = JSON.parse(response.text);
      return {
        title: parsed.title || "Titolo Sconosciuto",
        author: parsed.author || "Autore Sconosciuto",
      };
    }
    
    throw new Error("Nessuna risposta generata");

  } catch (error) {
    console.error("Errore analisi Gemini:", error);
    return {
      title: "Errore Analisi",
      author: "Sconosciuto",
    };
  }
};