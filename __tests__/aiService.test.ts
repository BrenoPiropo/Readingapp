// __tests__/aiService.test.ts
import { getWordFromAI, chatWithAiTutor } from '../src/service/aiService';

describe('aiService module', () => {
  it('should return fallback word if API call fails or encounters error', async () => {
    const word = await getWordFromAI(10);
    expect(word).toBeDefined();
    expect(word.key).toBeDefined();
    expect(word.result).toBeDefined();
  });

  it('should return AI tutor message structure', async () => {
    const response = await chatWithAiTutor("Hello Minerva", []);
    expect(response).toBeDefined();
    expect(response.reply).toBeDefined();
    expect(response.translation).toBeDefined();
  });
});
