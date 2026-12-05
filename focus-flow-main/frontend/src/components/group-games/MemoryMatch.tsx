import { useEffect, useRef, useState } from 'react';
import { GameFrame } from './GameFrame';
import { GameOver } from './GameOver';
import type { GameCompletion, GameProps } from './types';

const SYMBOLS = ['🔥', '🎯', '⚡', '🎮', '🚀', '💎', '🏆', '🧠'];

function createDeck() {
  return [...SYMBOLS, ...SYMBOLS]
    .map((symbol, id) => ({ id, symbol }))
    .sort(() => Math.random() - 0.5);
}

export function MemoryMatch({ players, mode, onComplete, onBack }: GameProps) {
  const [deck] = useState(createDeck);
  const [activePlayer, setActivePlayer] = useState(0);
  const [firstCard, setFirstCard] = useState<number | null>(null);
  const [secondCard, setSecondCard] = useState<number | null>(null);
  const [matchedCards, setMatchedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const [locked, setLocked] = useState(false);
  const [completion, setCompletion] = useState<GameCompletion | null>(null);
  const mismatchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didComplete = useRef(false);

  useEffect(() => () => {
    if (mismatchTimer.current) clearTimeout(mismatchTimer.current);
  }, []);

  const chooseCard = (index: number) => {
    if (locked || matchedCards.includes(index) || firstCard === index || completion) return;

    if (firstCard === null) {
      setFirstCard(index);
      return;
    }

    setSecondCard(index);
    setLocked(true);
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    if (deck[firstCard].symbol === deck[index].symbol) {
      const nextMatched = [...matchedCards, firstCard, index];
      const nextScores: [number, number] = [...scores];
      nextScores[activePlayer] += 1;
      setMatchedCards(nextMatched);
      setScores(nextScores);
      setFirstCard(null);
      setSecondCard(null);
      setLocked(false);

      if (nextMatched.length === deck.length && !didComplete.current) {
        didComplete.current = true;
        const winnerIndex = mode === 'multiplayer' && nextScores[0] !== nextScores[1] ? (nextScores[0] > nextScores[1] ? 0 : 1) : null;
        const result: GameCompletion = {
          mode,
          players: mode === 'single' ? [
            { name: players[0], score: -nextMoves, scoreLabel: `${deck.length / 2} pairs · ${nextMoves} turns` },
          ] : [
            { name: players[0], score: nextScores[0], scoreLabel: `${nextScores[0]} pairs` },
            { name: players[1], score: nextScores[1], scoreLabel: `${nextScores[1]} pairs` },
          ],
          winnerName: winnerIndex === null ? null : players[winnerIndex],
        };
        setCompletion(result);
        onComplete(result);
      }
      return;
    }

    mismatchTimer.current = setTimeout(() => {
      setFirstCard(null);
      setSecondCard(null);
      if (mode === 'multiplayer') setActivePlayer((current) => (current === 0 ? 1 : 0));
      setLocked(false);
      mismatchTimer.current = null;
    }, 850);
  };

  if (completion) return <GameOver completion={completion} onBack={onBack} />;

  return (
    <GameFrame title="Memory Match" description={mode === 'single' ? 'Find all pairs in as few turns as possible.' : 'Take turns finding pairs. Match a pair to score and keep your turn.'} players={players} mode={mode} activePlayer={activePlayer}>
      <div className="mx-auto max-w-xl">
        <div className="mb-4 flex items-center justify-between rounded-md border-[2px] border-black bg-[#F7F7F7] px-4 py-3 text-xs font-black uppercase tracking-widest">
          <span>{mode === 'single' ? `${players[0]}’s run` : `${players[activePlayer]}’s turn`}</span>
          <span>{matchedCards.length / 2} / {SYMBOLS.length} pairs</span>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {deck.map((card, index) => {
            const isVisible = matchedCards.includes(index) || firstCard === index || secondCard === index;
            return (
              <button key={card.id} onClick={() => chooseCard(index)} aria-label={isVisible ? `Card ${index + 1}: ${card.symbol}` : `Reveal card ${index + 1}`} className={`aspect-square rounded-lg border-[3px] border-black text-3xl sm:text-4xl shadow-[3px_3px_0px_0px_#000] transition hover:-translate-y-0.5 ${isVisible ? 'bg-[#FFDE00]' : 'bg-[#00E5BC] hover:bg-[#00d3ad]'}`}>
                {isVisible ? card.symbol : '✦'}
              </button>
            );
          })}
        </div>
        <p className="mt-4 text-center text-xs font-bold uppercase text-black/55">{mode === 'single' ? `${moves} turns taken` : 'Miss a pair and the other player takes over.'}</p>
      </div>
    </GameFrame>
  );
}

