import React, { createContext, useState, ReactNode, useContext } from 'react';

interface ScoreContextData {
  totalScore: number;
  addScore: () => void;
  resetScore: () => void;
  globalTotalScore: number;
  addGlobalScore: () => void;
  wrongWords: any[];
  addWrongWord: (wordObj: any) => void;
  removeWrongWord: (key: string) => void;
}

const ScoreContext = createContext<ScoreContextData | null>(null);

export const ScoreProvider = ({ children }: { children: ReactNode }) => {
  const [totalScore, setTotalScore] = useState(0);
  const [globalTotalScore, setGlobalTotalScore] = useState(0);
  const [wrongWords, setWrongWords] = useState<any[]>([]);

  const addScore = () => setTotalScore(prev => prev + 5);
  const addGlobalScore = () => setGlobalTotalScore(prev => prev + 1);
  const resetScore = () => setTotalScore(0);

  // Adiciona a palavra à lista de erros se ela já não estiver lá
  const addWrongWord = (wordObj: any) => {
    setWrongWords((prev) => {
      if (prev.find(w => w.key === wordObj.key)) return prev;
      return [...prev, wordObj];
    });
  };

  // Remove a palavra da lista de erros (usado quando o usuário acerta na revisão)
  const removeWrongWord = (key: string) => {
    setWrongWords((prev) => prev.filter(w => w.key !== key));
  };

  return (
    <ScoreContext.Provider value={{ 
      globalTotalScore, 
      totalScore, 
      addScore, 
      resetScore, 
      addGlobalScore,
      wrongWords,
      addWrongWord,
      removeWrongWord 
    }}>
      {children}
    </ScoreContext.Provider>
  );
};

export const useScore = () => {
  const context = useContext(ScoreContext);
  if (!context) throw new Error("useScore deve ser usado dentro de um ScoreProvider");
  return context;
};
