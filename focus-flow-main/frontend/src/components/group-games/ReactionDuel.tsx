import { useEffect, useRef, useState } from 'react';
import { GameFrame, TurnGate } from './GameFrame';
import { GameOver } from './GameOver';
import type { GameCompletion, GameProps } from './types';

type Phase = 'idle' | 'waiting' | 'go' | 'result';
const ROUNDS_PER_PLAYER = 3;
const FALSE_START_PENALTY = 1800;

export function ReactionDuel({ players, mode, onComplete, onBack }: GameProps) {
  const [activePlayer, setActivePlayer] = useState(0);
  const [turnStarted, setTurnStarted] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [attempts, setAttempts] = useState<[number[], number[]]>([[], []]);
  const [lastMessage, setLastMessage] = useState('');
  const [completion, setCompletion] = useState<GameCompletion | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const greenAt = useRef(0);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const beginRound = () => {
    setLastMessage('Wait for the screen to turn teal.');
    setPhase('waiting');
    const delay = 1300 + Math.floor(Math.random() * 1700);
    timer.current = setTimeout(() => {
      greenAt.current = performance.now();
      setPhase('go');
      setLastMessage('NOW! Tap as fast as you can.');
      timer.current = null;
    }, delay);
  };

  const recordAttempt = (milliseconds: number, message: string) => {
    const nextAttempts: [number[], number[]] = [
      [...attempts[0]],
      [...attempts[1]],
    ];
    nextAttempts[activePlayer].push(milliseconds);
    setAttempts(nextAttempts);
    setLastMessage(message);
    setPhase('result');

    if (nextAttempts[activePlayer].length < ROUNDS_PER_PLAYER) return;
    if (mode === 'multiplayer' && activePlayer === 0) {
      setActivePlayer(1);
      setTurnStarted(false);
      setPhase('idle');
      return;
    }

    const averages: number[] = [0, ...(mode === 'multiplayer' ? [1] : [])].map((index) => Math.round(
      nextAttempts[index].reduce((sum, value) => sum + value, 0) / ROUNDS_PER_PLAYER,
    ));
    const winnerIndex = mode === 'multiplayer' && averages[0] !== averages[1] ? (averages[0] < averages[1] ? 0 : 1) : null;
    const result: GameCompletion = {
      mode,
      players: mode === 'single' ? [
        { name: players[0], score: -averages[0], scoreLabel: `${averages[0]} ms average` },
      ] : [
        { name: players[0], score: -averages[0], scoreLabel: `${averages[0]} ms average` },
        { name: players[1], score: -averages[1], scoreLabel: `${averages[1]} ms average` },
      ],
      winnerName: winnerIndex === null ? null : players[winnerIndex],
    };
    setCompletion(result);
  };

  const handleReaction = () => {
    if (phase === 'waiting') {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      recordAttempt(FALSE_START_PENALTY, `False start — ${FALSE_START_PENALTY} ms penalty.`);
      return;
    }
    if (phase === 'go') {
      recordAttempt(Math.round(performance.now() - greenAt.current), 'Nice reaction.');
    }
  };

  const continueAfterResult = () => {
    if (attempts[activePlayer].length >= ROUNDS_PER_PLAYER) return;
    setPhase('idle');
  };

  useEffect(() => {
    if (completion) {
      const callback = window.setTimeout(() => onComplete(completion), 0);
      return () => window.clearTimeout(callback);
    }
  }, [completion, onComplete]);

  if (completion) return <GameOver completion={completion} onBack={onBack} />;

  return (
    <GameFrame title="Reaction Duel" description={mode === 'single' ? 'Beat your best reaction time over three rounds. False starts get a penalty.' : 'Three rounds each. Lowest average reaction time wins. False starts get a time penalty.'} players={players} mode={mode} activePlayer={activePlayer}>
      {!turnStarted ? (
        <TurnGate playerName={players[activePlayer]} playerNumber={activePlayer} isHandoff={mode === 'multiplayer' && activePlayer === 1} onStart={() => setTurnStarted(true)} />
      ) : (
        <div className="mx-auto max-w-xl rounded-lg border-[3px] border-black bg-[#F7F7F7] p-5 sm:p-8 text-center">
          <p className="text-xs font-black uppercase tracking-widest text-black/55">Round {attempts[activePlayer].length + (phase === 'result' ? 0 : 1)} of {ROUNDS_PER_PLAYER}</p>
          {phase === 'idle' && (
            <>
              <p className="my-7 text-xl font-black uppercase">Keep your finger off the button until it turns teal.</p>
              <button onClick={beginRound} className="min-h-16 w-full rounded-lg border-[3px] border-black bg-[#FF89BB] text-xl font-black uppercase shadow-[4px_4px_0px_0px_#000]">Start round</button>
            </>
          )}
          {(phase === 'waiting' || phase === 'go') && (
            <button onClick={handleReaction} className={`my-7 min-h-44 w-full rounded-xl border-[4px] border-black text-2xl font-black uppercase shadow-[6px_6px_0px_0px_#000] transition-colors ${phase === 'go' ? 'bg-[#00E5BC]' : 'bg-[#FF89BB]'}`}>
              {phase === 'go' ? 'TAP NOW!' : 'Wait…'}
            </button>
          )}
          {phase === 'result' && (
            <>
              <p className="my-7 text-xl font-black uppercase">{lastMessage}</p>
              <button onClick={continueAfterResult} className="min-h-14 rounded-md border-[3px] border-black bg-[#00E5BC] px-6 font-black uppercase shadow-[3px_3px_0px_0px_#000]">
                {attempts[activePlayer].length >= ROUNDS_PER_PLAYER ? 'Turn complete' : 'Next round'}
              </button>
            </>
          )}
          <p className="mt-5 text-xs font-bold uppercase text-black/50">Recorded taps: {attempts[activePlayer].length}/{ROUNDS_PER_PLAYER}</p>
        </div>
      )}
    </GameFrame>
  );
}

