import { getAllDecks, removeCardFromBowl } from '@/database/db';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import ActionButtons from './../components/ActionButtons';
import BackArrow from './../components/BackArrow';
import TimerBar from './../components/TimerBar';
import { useGameContext } from './../context/GameContext';
import styles from './../styles/game.styles';

// New modular components
import GameCard from './../components/GameCard';
import GameSetupCard from './../components/GameSetupCard';
import NextButton from './../components/NextButton';
import PassesLeft from './../components/PassesLeft';
import TeamScores from './../components/TeamScores';

// Define a Card type for type safety
type Card = {
  in_bowl: number;
  id: number;
  title: string;
  description: string;
  created_at?: string;
  updated_at?: string;
};

function getRandomCards(arr: Card[], n: number): Card[] {
  // Shuffle and take n cards
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

// Shuffle an array in-place (Fisher-Yates)
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Helper: Rotate team queue so the next player is up
function rotateTeamQueue<T>(queue: T[]): T[] {
  if (!queue || queue.length === 0) return queue;
  return [...queue.slice(1), queue[0]];
}

const roundDescriptions: { [key: number]: string } = {
  1: "Say anything to describe the word or phrase.",
  2: "You can only use one word to describe the word or phrase.",
  3: "Act out the word or phrase without speaking.",
};

export default function GameScreen() {
  const { width } = useWindowDimensions();
  const cardWidth = Math.max(260, Math.min(width * 0.8, 400));

  // Game state
  const [round, setRound] = useState(1);
  const [showCountdown, setShowCountdown] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [cardQueue, setCardQueue] = useState<Card[]>([]);
  const [currentCard, setCurrentCard] = useState<Card | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [maxPasses, setMaxPasses] = useState(3);
  const [passesLeft, setPassesLeft] = useState(0);
  const [showReadyScreen, setShowReadyScreen] = useState(false);

  // Team/score state
  const [currentTeam, setCurrentTeam] = useState<'team1' | 'team2'>('team1');
  const [team1CardScore, setTeam1CardScore] = useState<any[]>([]);
  const [team2CardScore, setTeam2CardScore] = useState<any[]>([]);
  const [team1TotalScore, setTeam1TotalScore] = useState(0);
  const [team2TotalScore, setTeam2TotalScore] = useState(0);

  // Timer state
  const [roundTimer, setRoundTimer] = useState(0);
  const [timerStart, setTimerStart] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Setup screen state
  const [showSetup, setShowSetup] = useState(true);
  const router = useRouter();

  // Get context setters for team queues if available
  const {
    roundTime, numPasses, numCards,
    team1Queue, team2Queue, bowl, totalBowlCount,
    repeatCards,
    setTeam1Queue, setTeam2Queue,
    showDescriptions,
  } = useGameContext();

  // 1. Decks map state
  const [decksMap, setDecksMap] = useState<{ [id: number]: string }>({});

  // 2. Fetch decks on mount
  useEffect(() => {
    getAllDecks().then(decks => {
      const map: { [id: number]: string } = {};
      decks.forEach((deck: any) => {
        map[deck.id] = deck.title;
      });
      setDecksMap(map);
    });
  }, []);

  // Calculate timer percent for progress bar
  const timerPercent =
    roundTime > 0 ? Math.max(0, Math.min(1, roundTimer / roundTime)) : 0;

  // Determine team/player for this round
  const teamQueue = currentTeam === 'team1' ? team1Queue : team2Queue;
  const startingTeamName = currentTeam === 'team1' ? 'Team 1' : 'Team 2';
  const startingPlayer = teamQueue && teamQueue.length > 0 ? teamQueue[(round - 1) % teamQueue.length] : null;


  // Setup screen: "Next" button handler
  const handleSetupNext = useCallback(async () => {

    // console.log('handleSetupNext called', { repeatCards, numCards, totalBowlCount, cardQueueLength: cardQueue.length });

    if (totalBowlCount < numCards) {
      alert(`You need at least ${numCards} cards in the bowl to start the game. You currently have ${totalBowlCount} cards in the bowl.`);
      return;
    }

    // Shuffle the bowl before picking cards
    const shuffledBowl = shuffleArray(bowl);

    let cards: Card[] = [];
    if (cardQueue.length === 0) {
      // If not repeating cards and enough cards, remove drawn cards from bowl
      if (!repeatCards && numCards * 2 <= totalBowlCount) {
        cards = getRandomCards(shuffledBowl, numCards);
        
        await Promise.all(
          cards.map(card =>
            removeCardFromBowl(card.id)
          )
        );
      } else {
        cards = getRandomCards(shuffledBowl, numCards);
      }

      setCardQueue(cards);
    } else {
      cards = cardQueue;
    }
    setCurrentCard(null);
    setGameStarted(false);
    setShowCountdown(false);
    setShowReadyScreen(true);
    setShowSetup(false);
    setPassesLeft(numPasses);
    setMaxPasses(numPasses);
    setRoundTimer(roundTime);
  }, [repeatCards, numCards, totalBowlCount, bowl, cardQueue]);

  // Start round: setup cards, passes, timer, etc.
  const handleReady = useCallback(() => {

    setPassesLeft(numPasses);
    setMaxPasses(numPasses);
    setRoundTimer(roundTime);
    setCurrentCard(null);
    setGameStarted(false);
    setShowCountdown(true);
    setCountdown(3);
    setTimerStart(null); // Reset timer start
    setShowReadyScreen(false);
    let current = 3;
    const interval = setInterval(() => {
      current -= 1;
      if (current === 0) {
        setCountdown(0);
        clearInterval(interval);
        setCurrentCard(cardQueue[0] || null);
        setGameStarted(true);
        setRoundTimer(roundTime);
        setTimerStart(Date.now()); // Start timer
      } else {
        setCountdown(current);
      }
    }, 1000);
  }, [bowl, cardQueue, numCards, numPasses, roundTime]);

  // Smooth timer effect for round
  useEffect(() => {
    if (!gameStarted || roundTimer <= 0 || timerStart === null) return;

    timerRef.current = setInterval(() => {
      const elapsed = (Date.now() - timerStart) / 1000;
      const remaining = Math.max(0, roundTime - elapsed);
      setRoundTimer(remaining);
      if (remaining <= 0) {
        clearInterval(timerRef.current!);
      }
    }, 50); // update every 50ms for smoothness

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStarted, roundTime, timerStart]);

  // Handle timer end (separate effect)
  useEffect(() => {
  if (!gameStarted || roundTimer > 0) return;

  setGameStarted(false);
  setShowCountdown(false);
  // Rotate the current team's queue so the next player is up
  if (currentTeam === 'team1' && typeof setTeam1Queue === 'function') {
    console.log('rotating team 1 queue');
    setTeam1Queue(rotateTeamQueue(team1Queue));
  } else if (currentTeam === 'team2' && typeof setTeam2Queue === 'function') {
    console.log('rotating team 2 queue');
    setTeam2Queue(rotateTeamQueue(team2Queue));
  }

  // Shuffle the remaining cards in the cardQueue if there are any left
  if (cardQueue.length > 0) {
    setCardQueue(q => shuffleArray(q));
    setShowReadyScreen(true);
  }
  setCurrentTeam(t => (t === 'team1' ? 'team2' : 'team1')); // Always change team
}, [gameStarted, roundTimer, cardQueue, currentCard, currentTeam, setTeam1Queue, setTeam2Queue]);

  // Correct (✓) button handler
  const handleCorrect = useCallback(() => {
    setCardQueue(q => {
      if (q.length === 0) return q;
      const [first, ...nextQueue] = q;
      // Move the correct card directly from cardQueue to the team's score
      if (currentTeam === 'team1') {
        setTeam1CardScore(prev => [...prev, first]);
        setTeam1TotalScore(score => score + 1);
      } else {
        setTeam2CardScore(prev => [...prev, first]);
        setTeam2TotalScore(score => score + 1);
      }

      // Set the next card or end the round
      if (nextQueue.length > 0) {
        setCurrentCard(nextQueue[0]);
      } else {
        setCurrentCard(null);
        setGameStarted(false);
        setShowCountdown(false);
      }
      return nextQueue; // Remove the correct card from the queue
    });
  }, [currentTeam]);

  // Incorrect (✗) button handler
  const handleIncorrect = useCallback(() => {
    if (passesLeft > 0 && currentCard && cardQueue.length > 0) {
      setPassesLeft(p => p - 1);
      setCardQueue(q => {
        const [first, ...rest] = q;
        const nextQueue = shuffleArray([...rest, first]);
        setCurrentCard(nextQueue[0]);
        return nextQueue;
      });
    }
  }, [passesLeft, currentCard, cardQueue]);

  // When round ends, show score screen and allow next player to ready up
  const handleNextPlayer = () => {
    // Rotate the opposite team's queue
    setRound(r => r + 1);
    setCurrentTeam(t => (t === 'team1' ? 'team2' : 'team1'));
    setShowCountdown(false);
    setGameStarted(false);
    setCardQueue([]);
    setCurrentCard(null);
    setPassesLeft(numPasses);
    setRoundTimer(0);
    setCountdown(null);
    setShowSetup(true);
    setShowReadyScreen(false);
  };

  // Handler for "Next" on round score screen
  // (removed duplicate handleNextRound declaration)

  // State for popup card info
  const [popupCard, setPopupCard] = useState<any | null>(null);

  // Helper: get all scored cards for both teams
  const allScoredCards = [...team1CardScore, ...team2CardScore];

  // Show round score screen if cardQueue is empty and not in setup/ready/countdown/game
  const [showFinalWinner, setShowFinalWinner] = useState(false);

  const showRoundScoreScreen =
    !showSetup &&
    !showCountdown &&
    !gameStarted &&
    cardQueue.length === 0 &&
    currentCard == null &&
    allScoredCards.length > 0 &&
    (!showFinalWinner);

  // Show final winner screen only after round 3 and after pressing Next on the roundscore screen
  const showWinnerScreen =
    !showSetup &&
    !showCountdown &&
    !gameStarted &&
    cardQueue.length === 0 &&
    currentCard == null &&
    allScoredCards.length > 0 &&
    showFinalWinner;

  // Handler for "Next" on round score screen
  const handleNextRound = () => {
    if (round === 3) {
      setShowFinalWinner(true);
    } else {
      const nextQueue = shuffleArray([...team1CardScore, ...team2CardScore]);
      setCardQueue(nextQueue);
      setPassesLeft(numPasses);
      setMaxPasses(numPasses);
      setRoundTimer(roundTime);
      setCurrentCard(null);
      setTeam1CardScore([]);
      setTeam2CardScore([]);
      setShowReadyScreen(true);
      setRound(r => {
        const nextRound = r + 1;
        // Set starting team for each round
        if (nextRound % 2 === 0) setCurrentTeam('team2');
        else setCurrentTeam('team1');
        return nextRound;
      });
    }
  };

  // Handler for "Main Menu" on winner screen
  const handleMainMenu = () => {
    setShowFinalWinner(false);
    router.replace('/');
  };

  // --- UI order: Round #, Team Scores, Passes, Countdown, Card ---
  return (
    <View style={styles.container}>
      <BackArrow />
      {/* Setup card */}
      {showSetup && (
        <GameSetupCard
          cardWidth={cardWidth}
          roundTime={roundTime}
          numPasses={numPasses}
          numCards={numCards}
          onNext={handleSetupNext}
        />
      )}
      {/* Round number */}
      {!showSetup && (
        <Text style={styles.roundTitle}>Round {round}</Text>
      )}
      {/* Team scores row */}
      {!showSetup && (
        <TeamScores
          team1TotalScore={team1TotalScore}
          team2TotalScore={team2TotalScore}
        />
      )}
      {/* Passes left */}
      {!showSetup && (
        <PassesLeft passesLeft={passesLeft} maxPasses={maxPasses} />
      )}
      {/* Timer progress bar */}
      {!showSetup && (
        <TimerBar percent={timerPercent} time={roundTimer} />
      )}

      {/* Main game card */}
      {!showSetup && (
        <GameCard
          cardWidth={cardWidth}
          showRoundScoreScreen={showRoundScoreScreen}
          showWinnerScreen={showWinnerScreen}
          showReadyScreen={showReadyScreen}
          showCountdown={showCountdown}
          gameStarted={gameStarted}
          currentCard={currentCard}
          round={round}
          currentTeam={currentTeam}
          team1Queue={team1Queue}
          team2Queue={team2Queue}
          roundDescriptions={roundDescriptions}
          handleReady={handleReady}
          handleNextRound={handleNextRound}
          handleMainMenu={handleMainMenu}
          team1CardScore={team1CardScore}
          team2CardScore={team2CardScore}
          team1TotalScore={team1TotalScore}
          team2TotalScore={team2TotalScore}
          startingTeamName={startingTeamName}
          handleNextPlayer={handleNextPlayer}
          countdown={countdown ?? 0}
          showDescriptions={showDescriptions}
          decksMap={decksMap}
          popupCard={popupCard}
          setPopupCard={setPopupCard}
        />
      )}
      {/* Action buttons below the card */}
      {!showSetup && showCountdown && gameStarted && currentCard && (
        <ActionButtons
          onCorrect={handleCorrect}
          onIncorrect={handleIncorrect}
          passesLeft={passesLeft}
        />
      )}
      {/* Next button for round score screen */}
      {!showSetup && showRoundScoreScreen && (
        <NextButton onPress={handleNextRound} />
      )}
    </View>
  );
}