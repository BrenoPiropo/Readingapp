import React, { createContext, useState, ReactNode, useContext } from 'react';

// Criando o contexto
const ScoreContext = createContext<{
  totalScore: number;
  addScore: () => void;
  resetScore: () => void;
  globalTotalScore: number;
  addGlobalScore: () => void;
} | null>(null);

// Provedor do contexto
export const ScoreProvider = ({ children }: { children: ReactNode }) => {
  const [totalScore, setTotalScore] = useState(0);
  const [globalTotalScore, setGlobalTotalScore] = useState(0); // 🔥 Corrigido

  const addScore = () => setTotalScore(prev => prev + 5);  // Adiciona 5 pontos
  const addGlobalScore = () => setGlobalTotalScore(prev => prev + 1); // 🔥 Corrigido

  const resetScore = () => setTotalScore(0);

  return (
    <ScoreContext.Provider value={{ globalTotalScore, totalScore, addScore, resetScore, addGlobalScore }}>
      {children}
    </ScoreContext.Provider>
  );
};

// Hook personalizado para acessar o contexto
export const useScore = () => {
  const context = useContext(ScoreContext);
  if (!context) {
    throw new Error("useScore deve ser usado dentro de um ScoreProvider");
  }
  return context;
};
