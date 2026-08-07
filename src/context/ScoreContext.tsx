import React, { createContext, useState, ReactNode, useContext } from 'react';

export interface UserProfile {
  id_usuario?: number;
  nome?: string;
  email?: string;
  xp_total?: number;
  ofensiva_atual?: number;
  maior_ofensiva?: number;
  nivel?: number;
}

interface ScoreContextData {
  totalScore: number;
  addScore: () => void;
  resetScore: () => void;
  globalTotalScore: number;
  addGlobalScore: () => void;
  wrongWords: any[];
  addWrongWord: (wordObj: any) => void;
  removeWrongWord: (key: string | number) => void;
  userProfile: UserProfile | null;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  updateUserXp: (xpDelta: number) => void;
}

const ScoreContext = createContext<ScoreContextData | null>(null);

export const ScoreProvider = ({ children }: { children: ReactNode }) => {
  const [totalScore, setTotalScore] = useState(0);
  const [globalTotalScore, setGlobalTotalScore] = useState(0);
  const [wrongWords, setWrongWords] = useState<any[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const addScore = () => setTotalScore(prev => prev + 5);
  const addGlobalScore = () => setGlobalTotalScore(prev => prev + 1);
  const resetScore = () => setTotalScore(0);

  const updateUserXp = (xpDelta: number) => {
    setUserProfile((prev) => {
      if (!prev) return null;
      const newXp = (prev.xp_total || 0) + xpDelta;
      const newLevel = Math.floor(newXp / 100) + 1;
      return {
        ...prev,
        xp_total: newXp,
        nivel: newLevel,
      };
    });
  };

  const addWrongWord = (wordObj: any) => {
    setWrongWords((prev) => {
      if (prev.find(w => w.key === wordObj.key || w.id === wordObj.id)) return prev;
      return [...prev, wordObj];
    });
  };

  const removeWrongWord = (identifier: string | number) => {
    setWrongWords((prev) => prev.filter(w => w.key !== identifier && w.id !== identifier && w.idWord !== identifier));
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
      removeWrongWord,
      userProfile,
      setUserProfile,
      updateUserXp,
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

