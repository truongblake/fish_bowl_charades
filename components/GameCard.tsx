import React from 'react';
import { View } from 'react-native';
import styles from './../styles/game.styles';
import CountdownCard from './CountdownCard';
import GameContentWrapper from './GameContentWrapper';
import PopupCard from './PopupCard';
import RoundScore from './RoundScore';
import ScoreScreen from './ScoreScreen';
import TeamInfo from './TeamInfo';
import WinnerScreen from './WinnerScreen';

interface GameCardProps {
  cardWidth: number;
  showRoundScoreScreen: boolean;
  showWinnerScreen: boolean;
  showReadyScreen: boolean;
  showCountdown: boolean;
  gameStarted: boolean;
  currentCard: any;
  round: number;
  currentTeam: any;
  team1Queue: any;
  team2Queue: any;
  roundDescriptions: any;
  handleReady: () => void;
  handleNextRound: () => void;
  handleMainMenu: () => void;
  team1CardScore: any[];
  team2CardScore: any[];
  team1TotalScore: number;
  team2TotalScore: number;
  startingTeamName: string;
  handleNextPlayer: () => void;
  countdown: number;
  showDescriptions: boolean;
  decksMap: any;
  popupCard: any;
  setPopupCard: (card: any) => void;
}

export default function GameCard(props: GameCardProps) {
  const {
    cardWidth,
    showRoundScoreScreen,
    showWinnerScreen,
    showReadyScreen,
    showCountdown,
    gameStarted,
    currentCard,
    round,
    currentTeam,
    team1Queue,
    team2Queue,
    roundDescriptions,
    handleReady,
    handleNextRound,
    handleMainMenu,
    team1CardScore,
    team2CardScore,
    team1TotalScore,
    team2TotalScore,
    startingTeamName,
    handleNextPlayer,
    countdown,
    showDescriptions,
    decksMap,
    popupCard,
    setPopupCard,
  } = props;

  return (
    <View style={[styles.card, { width: cardWidth, aspectRatio: 2 / 3 }]}>
      {showRoundScoreScreen ? (
        <RoundScore
          round={round}
          team1CardScore={team1CardScore}
          team2CardScore={team2CardScore}   
          onNext={handleNextPlayer}
          onCardPress={setPopupCard}
        />
      ) : showWinnerScreen ? (
        <WinnerScreen
          team1totalScore={team1TotalScore}
          team2totalScore={team2TotalScore}
          onMainMenu={handleMainMenu}
          onCardPress={setPopupCard}
        />
      ) : showReadyScreen ? (
        <TeamInfo
          round={round}
          currentTeam={currentTeam}
          team1Queue={team1Queue}
          team2Queue={team2Queue}
          roundDescriptions={roundDescriptions}
          onReady={handleReady}
        />
      ) : !showCountdown ? (
        <TeamInfo
          round={round}
          currentTeam={currentTeam}
          team1Queue={team1Queue}
          team2Queue={team2Queue}
          roundDescriptions={roundDescriptions}
          onReady={handleReady}
          isStart
        />
      ) : showRoundScoreScreen ? (
        <ScoreScreen
          startingTeamName={startingTeamName}
          team1CardScore={team1CardScore}
          team2CardScore={team2CardScore}
          team1TotalScore={team1TotalScore}
          team2TotalScore={team2TotalScore}
          currentTeam={currentTeam}
          handleNextPlayer={handleNextPlayer}
        />
      ) : !gameStarted ? (
        <CountdownCard countdown={countdown} />
      ) : (
        <GameContentWrapper
          currentCard={currentCard}
          showDescriptions={showDescriptions}
          decksMap={decksMap}
        />
      )}
      <PopupCard card={popupCard} onClose={() => setPopupCard(null)} />
    </View>
  );
}
