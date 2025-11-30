import { GoogleGenAI } from "@google/genai";
import { Subject } from "../types";
import { getLessonData } from "./lessonContent";

// Use a fallback key string if process.env.API_KEY is missing to prevent immediate crash, 
// though actual calls will fail and be caught by the try/catch blocks below.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "demo_key" });
const MODEL_NAME = "gemini-2.5-flash";

// --- CONTENT RETRIEVAL (HARDCODED) ---

export const getPredefinedTheory = (subject: Subject, lessonId: number) => {
  return getLessonData(subject, lessonId).theory;
};

export const getPredefinedQuiz = (subject: Subject, lessonId: number) => {
  return getLessonData(subject, lessonId).quiz;
};

// --- CHATBOT ---

export const getInitialChatQuestion = async (subject: Subject, lessonTitle: string): Promise<string> => {
  const prompt = `Eres el Profesor Fabi10. Formula una pregunta corta, amigable y directa sobre "${lessonTitle}" para verificar si el estudiante entendió la lección de ${subject}. Termina la pregunta invitando a responder.`;
  
  try {
    const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
    });
    return response.text || "¿Qué fue lo más interesante que aprendiste hoy?";
  } catch (e: any) {
    // Check specifically for 429 or Resource Exhausted to suppress noisy logs
    if (e.message?.includes('429') || e.status === 'RESOURCE_EXHAUSTED' || e.message?.includes('quota')) {
        console.warn("Nexus Lab AI: Quota Limit Reached. Switching to Offline Mode.");
    } else {
        console.warn("Nexus Lab AI: Offline Mode active.", e);
    }

    // Context-aware fallback responses
    switch(subject) {
        case 'physics': return "¡Hola! La gravedad es un tema pesado 🍎, ¿verdad? ¿Listo para la prueba?";
        case 'math': return "¡Hola! ¿Todo claro con las coordenadas o necesitas repasar algún punto? 📐";
        case 'chemistry': return "¡Saludos! La química es explosiva. 💥 ¿Alguna duda antes de mezclar elementos?";
        case 'history': return "¡Bienvenido, gobernante! 🏛️ ¿Estás listo para tomar decisiones difíciles?";
        case 'global_perspective': return "¡Hola! Conectar el mundo es un gran desafío. 🌐 ¿Estás listo?";
        default: return "¡Hola! Soy Fabi10. ¿Listo para la simulación? 🚀";
    }
  }
};

export const chatWithTutor = async (history: {role: string, parts: {text: string}[]}[], message: string, subject: Subject) => {
  try {
      const chat = ai.chats.create({
        model: MODEL_NAME,
        history: [
          { role: 'user', parts: [{ text: `Eres FABI10, un profesor experto y amigable de ${subject} en Nexus Lab. 
          Tus respuestas son motivadoras, usas emojis y siempre intentas guiar al alumno hacia la simulación práctica. 
          Sé breve y conciso.` }] },
          { role: 'model', parts: [{ text: "¡Entendido! Soy Fabi10, listo para enseñar. 🚀" }] },
          ...history
        ],
      });

      const result = await chat.sendMessage({ message });
      return result.text;
  } catch (error: any) {
      // Graceful error logging
      if (error.message?.includes('429') || error.status === 'RESOURCE_EXHAUSTED') {
          console.warn("Nexus Lab AI: Chat Quota Exceeded. Using fallback response.");
      } else {
          console.error("Gemini API Error (Handled):", error);
      }
      
      // Fallback logic for when quota is exceeded (429) or API fails
      const fallbackResponses = [
          "¡Esa es una gran observación! 🌟 Mis servidores están al límite de capacidad hoy, pero veo que vas por buen camino. ¡Intenta la simulación!",
          "¡Exacto! O al menos eso diría si mi cerebro digital no estuviera tomando una siesta. 🤖💤 ¡Pasa a la simulación para demostrar lo que sabes!",
          "Interesante punto. 🧐 Estoy operando en modo de bajo consumo, así que seré breve: ¡Tú puedes con la simulación!",
          "¡Me gusta tu entusiasmo! 🚀 Mis circuitos de chat están recalentados, pero tu aprendizaje no debe parar. ¡Ve al laboratorio!"
      ];
      
      return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
  }
};