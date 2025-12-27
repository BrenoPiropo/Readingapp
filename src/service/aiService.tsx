// src/services/aiService.ts
import wordDictionary from '../components/lista'; // Importamos sua lista original

const API_KEY = "AIzaSyCJ6Os_C5RdiQhksd4u7a9Q5L_Npu6gSio"; 
const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent";

export const getWordFromAI = async (currentScore: number) => {
  const difficulty = currentScore > 50 ? "advanced" : "beginner";
  const prompt = `Generate an English word (${difficulty}). Return JSON: {"key": "word", "result": "translation", "example": "sentence"}`;

  try {
    const response = await fetch(`${BASE_URL}?key=${API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });

    const data = await response.json();

    // Se houver erro de cota (o seu erro atual), vamos para a lista local
    if (data.error) {
      console.log("⚠️ Cota atingida. Usando banco de dados local temporário...");
      return getLocalFallbackWord();
    }

    const aiText = data.candidates[0].content.parts[0].text;
    return JSON.parse(aiText.replace(/```json|```/g, "").trim());

  } catch (error) {
    return getLocalFallbackWord();
  }
};

// Função que sorteia uma palavra da sua lista antiga para o app não parar
const getLocalFallbackWord = () => {
  const randomIndex = Math.floor(Math.random() * wordDictionary.length);
  const word = wordDictionary[randomIndex];
  return {
    key: word.key,
    result: word.result,
    example: word.example
  };
};