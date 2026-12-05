import { useState } from 'react';
import { GameFrame, TurnGate } from './GameFrame';
import { GameOver } from './GameOver';
import { getWinner, type GameCompletion, type GameProps } from './types';

interface MathQuestion {
  prompt: string;
  answer: number;
  choices: number[];
}

function shuffle<T,>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5);
}

function makeQuestions(): MathQuestion[] {
  return Array.from({ length: 5 }, () => {
    const operation = Math.random() > 0.5 ? '+' : '×';
    const a = operation === '+' ? 6 + Math.floor(Math.random() * 35) : 2 + Math.floor(Math.random() * 11);
    const b = operation === '+' ? 4 + Math.floor(Math.random() * 35) : 2 + Math.floor(Math.random() * 11);
    const answer = operation === '+' ? a + b : a * b;
    const choices = new Set([answer]);
    while (choices.size < 4) {
      const offset = (Math.floor(Math.random() * 17) + 1) * (Math.random() > 0.5 ? 1 : -1);
      if (answer + offset > 0) choices.add(answer + offset);
    }
    return { prompt: `${a} ${operation} ${b}`, answer, choices: shuffle(Array.from(choices)) };
  });
}

export function QuickMath({ players, mode, onComplete, onBack }: GameProps) {
  const [questions] = useState(makeQuestions);
  const [activePlayer, setActivePlayer] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [turnStarted, setTurnStarted] = useState(false);
  const [scores, setScores] = useState<[number, number]>([0, 0]);
  const [completion, setCompletion] = useState<GameCompletion | null>(null);
  const isHandoff = mode === 'multiplayer' && activePlayer === 1;

  const submitAnswer = (answer: number) => {
    const nextScores: [number, number] = [...scores];
    if (answer === questions[questionIndex].answer) nextScores[activePlayer] += 1;
    setScores(nextScores);

    if (questionIndex < questions.length - 1) {
      setQuestionIndex(questionIndex + 1);
      return;
    }

    if (mode === 'multiplayer' && activePlayer === 0) {
      setActivePlayer(1);
      setQuestionIndex(0);
      setTurnStarted(false);
      return;
    }

    const winnerIndex = mode === 'multiplayer' ? getWinner(nextScores) : null;
    const result: GameCompletion = {
      mode,
      players: nextScores.slice(0, mode === 'single' ? 1 : 2).map((score, index) => ({
        name: players[index], score, scoreLabel: `${score} / ${questions.length} correct`,
      })),
      winnerName: winnerIndex === null ? null : players[winnerIndex],
    };
    setCompletion(result);
    onComplete(result);
  };

  if (completion) return <GameOver completion={completion} onBack={onBack} />;

  return (
    <GameFrame title="Quick Math" description={mode === 'single' ? 'Solve five quick questions and set your personal score.' : 'Answer five quick questions. Both players get the same set.'} players={players} mode={mode} activePlayer={activePlayer}>
      {!turnStarted ? (
        <TurnGate playerName={players[activePlayer]} playerNumber={activePlayer} isHandoff={isHandoff} onStart={() => setTurnStarted(true)} />
      ) : (
        <div className="rounded-lg border-[3px] border-black bg-[#F7F7F7] p-5 sm:p-8 text-center">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-black/55">
            <span>Question {questionIndex + 1} of {questions.length}</span>
            <span>Score: {scores[activePlayer]}</span>
          </div>
          <p className="my-8 text-5xl sm:text-6xl font-black tracking-tight">{questions[questionIndex].prompt}</p>
          <div className="grid grid-cols-2 gap-3">
            {questions[questionIndex].choices.map((choice) => (
              <button key={choice} onClick={() => submitAnswer(choice)} className="min-h-14 rounded-md border-[3px] border-black bg-white text-xl font-black shadow-[3px_3px_0px_0px_#000] transition hover:bg-[#FFDE00] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none">
                {choice}
              </button>
            ))}
          </div>
        </div>
      )}
    </GameFrame>
  );
}

