import { getCardsInBowl } from '@/database/db';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type GameContextType = {
  roundTime: number;
  setRoundTime: (v: number) => void;
  numPasses: number;
  setNumPasses: (v: number) => void;
  numCards: number;
  setNumCards: (v: number) => void;
  team1Queue: string[];
  setTeam1Queue: (v: string[]) => void;
  team2Queue: string[];
  setTeam2Queue: (v: string[]) => void;
  bowl: any[];
  setBowl: (v: any[]) => void;
  showDescriptions: boolean;
  setShowDescriptions: (v: boolean) => void;
  totalBowlCount: number;
  setTotalBowlCount: (v: number) => void;
  repeatCards: boolean;
  setRepeatCards: (v: boolean) => void;
  refreshBowl: () => Promise<void>;
};

const GameContext = createContext<GameContextType | undefined>(undefined);

export default function GameProvider({ children }: React.PropsWithChildren<{}>) {
  const [roundTime, setRoundTime] = useState(30);
  const [numPasses, setNumPasses] = useState(2);
  const [numCards, setNumCards] = useState(20);
  const [team1Queue, setTeam1Queue] = useState<string[]>([]);
  const [team2Queue, setTeam2Queue] = useState<string[]>([]);
  const [bowl, setBowl] = useState<any[]>([]);
  const [showDescriptions, setShowDescriptions] = useState<boolean>(false);
  const [totalBowlCount, setTotalBowlCount] = useState<number>(0);
  const [repeatCards, setRepeatCards] = useState<boolean>(true);

  // Fetch bowl cards and update total count

  const refreshBowl = useCallback(async () => {
    const bowlCards = await getCardsInBowl();
    setTotalBowlCount(bowlCards.length);
    setBowl(bowlCards);
  }, []);
  
  useEffect(() => {
    refreshBowl();
  }, [refreshBowl]);

  return (
    <GameContext.Provider value={{
      roundTime, setRoundTime,
      numPasses, setNumPasses,
      numCards, setNumCards,
      team1Queue, setTeam1Queue,
      team2Queue, setTeam2Queue,
      bowl, setBowl,
      totalBowlCount, setTotalBowlCount,
      repeatCards, setRepeatCards,
      showDescriptions, setShowDescriptions,
      refreshBowl,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGameContext() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGameContext must be used within GameProvider');
  return ctx;
}

