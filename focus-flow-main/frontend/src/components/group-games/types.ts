export type GameId = 'math-sprint' | 'memory-match' | 'word-scramble' | 'reaction-duel';
export type GameMode = 'single' | 'multiplayer';

export interface PlayerScore {
  name: string;
  score: number;
  scoreLabel: string;
}

export interface GameCompletion {
  mode: GameMode;
  players: PlayerScore[];
  winnerName: string | null;
}

export interface GameRecord extends GameCompletion {
  id: string;
  gameId: GameId;
  gameTitle: string;
  playedAt: string;
}

export interface GameProps {
  players: string[];
  mode: GameMode;
  onComplete: (completion: GameCompletion) => void;
  onBack: () => void;
}

export const GAME_TITLES: Record<GameId, string> = {
  'math-sprint': 'Quick Math',
  'memory-match': 'Memory Match',
  'word-scramble': 'Word Scramble',
  'reaction-duel': 'Reaction Duel',
};

export function getWinner(scores: number[]): number | null {
  if (scores.length < 2) return null;
  if (scores[0] === scores[1]) return null;
  return scores[0] > scores[1] ? 0 : 1;
}

