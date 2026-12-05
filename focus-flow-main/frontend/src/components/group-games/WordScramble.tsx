import { useState, type FormEvent } from 'react';
import { GameFrame, TurnGate } from './GameFrame';
import { GameOver } from './GameOver';
import { getWinner, type GameCompletion, type GameProps } from './types';

const WORDS = ['career', 'focus', 'interview', 'project', 'mentor', 'practice', 'logic', 'skill', 'resume', 'growth'];

function scrambleWord(word: string): string {
  let scrambled = word;
  while (scrambled === word) {
    scrambled = word.split('').sort(() => Math.random() - 0.5).join('');
  }
  return scrambled;
}

function makeWordSet() {
  return [...WORDS].sort(() => Math.random() - 0.5).slice(0, 5).map((word) => ({ word, scrambled: scrambleWord(word) }));
}

export function WordScramble({ players, mode, onComplete, onBack }: GameProps) {
  const [words] = useState(makeWordSet);
  const [activePlayer, setActivePlayer] = useState(0);
  const [wordIndex, setWordIndex] = useState(0);
  const [turnStarted, setTurnStarted] = useState(false);
  const [answer, setAnswer] = useState('');
  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const [completion, setCompletion] = useState<GameCompletion | null>(null);
  const isHandoff = mode === 'multiplayer' && activePlayer === 1;

  const submitAnswer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextScores: [number, number] = [...scores];
    if (answer.trim().toLowerCase() === words[wordIndex].word) nextScores[activePlayer] += 1;
    setScores(nextScores);
    setAnswer('');

    if (wordIndex < words.length - 1) {
      setWordIndex(wordIndex + 1);
      return;
    }
    if (mode === 'multiplayer' && activePlayer === 0) {
      setActivePlayer(1);
      setWordIndex(0);
      setTurnStarted(false);
      return;
    }

    const winnerIndex = mode === 'multiplayer' ? getWinner(nextScores) : null;
    const result: GameCompletion = {
      mode,
      players: nextScores.slice(0, mode === 'single' ? 1 : 2).map((score, index) => ({
        name: players[index], score, scoreLabel: `${score} / ${words.length} solved`,
      })),
      winnerName: winnerIndex === null ? null : players[winnerIndex],
    };
    setCompletion(result);
    onComplete(result);
  };

  if (completion) return <GameOver completion={completion} onBack={onBack} />;

  return (
    <GameFrame title="Word Scramble" description={mode === 'single' ? 'Unscramble five words and set your personal best.' : 'Unscramble the same five preparation-themed words.'} players={players} mode={mode} activePlayer={activePlayer}>
      {!turnStarted ? (
        <TurnGate playerName={players[activePlayer]} playerNumber={activePlayer} isHandoff={isHandoff} onStart={() => setTurnStarted(true)} />
      ) : (
        <div className="rounded-lg border-[3px] border-black bg-[#F7F7F7] p-5 sm:p-8 text-center">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-black/55">
            <span>Word {wordIndex + 1} of {words.length}</span>
            <span>Score: {scores[activePlayer]}</span>
          </div>
          <p className="my-8 break-all text-4xl sm:text-5xl font-black uppercase tracking-[0.18em]">{words[wordIndex].scrambled}</p>
          <form onSubmit={submitAnswer} className="flex flex-col sm:flex-row gap-3">
            <input autoComplete="off" autoCapitalize="none" value={answer} onChange={(event) => setAnswer(event.target.value)} aria-label="Unscrambled word" placeholder="TYPE THE WORD" className="min-h-14 min-w-0 flex-1 rounded-md border-[3px] border-black bg-white px-4 text-center font-black uppercase tracking-wider outline-none focus:ring-2 focus:ring-[#00E5BC]" />
            <button disabled={!answer.trim()} className="min-h-14 rounded-md border-[3px] border-black bg-[#00E5BC] px-6 font-black uppercase shadow-[3px_3px_0px_0px_#000] transition enabled:hover:translate-x-0.5 enabled:hover:translate-y-0.5 enabled:hover:shadow-none disabled:opacity-45">
              Submit
            </button>
          </form>
        </div>
      )}
    </GameFrame>
  );
}

