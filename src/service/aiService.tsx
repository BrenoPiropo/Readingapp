// src/service/aiService.tsx
import wordDictionary from '../components/lista';
import api from './api';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  correction?: string;
  translation?: string;
  timestamp: Date;
}

export const getWordFromAI = async (currentScore: number) => {
  try {
    const response = await api.get('/words/pratica?limit=1');
    if (response.data && response.data.length > 0) {
      const selected = response.data[0];
      return {
        key: selected.nome,
        result: selected.traducao,
        example: selected.exemplo
      };
    }
    return getLocalFallbackWord();
  } catch (error) {
    return getLocalFallbackWord();
  }
};

export const chatWithAiTutor = async (userMessage: string, history: ChatMessage[]) => {
  try {
    // Comunicação segura via backend Node.js / NestJS (Protege a chave de API)
    const response = await api.post('/words/ai-tutor', {
      userMessage,
      history: history.map(h => ({ sender: h.sender, text: h.text }))
    });

    if (response.data && response.data.reply) {
      return {
        reply: response.data.reply,
        translation: response.data.translation || '',
        correction: response.data.correction || ''
      };
    }

    return getFallbackAiResponse();

  } catch (error) {
    console.log("Erro na comunicação com AI Tutor via backend, usando resposta segura de fallback.");
    return getFallbackAiResponse();
  }
};

const getFallbackAiResponse = () => ({
  reply: "Great job! Keep practicing your English every day. Tell me about your day!",
  translation: "Bom trabalho! Continue praticando seu inglês todos os dias. Me conte sobre o seu dia!",
  correction: ""
});

const getLocalFallbackWord = () => {
  const randomIndex = Math.floor(Math.random() * wordDictionary.length);
  const word = wordDictionary[randomIndex];
  return {
    key: word.key,
    result: word.result,
    example: word.example
  };
};