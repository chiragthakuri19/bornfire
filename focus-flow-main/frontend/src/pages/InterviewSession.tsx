import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import interviewApi, { errMsg } from '@/lib/interviewApi';
import { CircularTimer } from '@/components/interview/CircularTimer';
import { CodeEditor } from '@/components/interview/CodeEditor';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Code2,
  MessageSquare,
  ArrowRight,
  Clock,
  ArrowLeft,
  Loader2,
  AlertCircle,
} from 'lucide-react';

function getPreferredVoice() {
  const voices = window.speechSynthesis?.getVoices() || [];
  return (
    voices.find(
      (v) =>
        v.lang.startsWith('en') &&
        (v.name.includes('David') ||
          v.name.includes('Zira') ||
          v.name.includes('Google US English') ||
          v.name.includes('Google UK English'))
    ) || null
  );
}

function speak(
  text: string,
  {
    rate = 0.93,
    pitch = 1.12,
    onStart,
    onEnd,
  }: {
    rate?: number;
    pitch?: number;
    onStart?: () => void;
    onEnd?: () => void;
  } = {}
) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = rate;
  u.pitch = pitch;
  const v = getPreferredVoice();
  if (v) u.voice = v;
  if (onStart) u.onstart = onStart;
  if (onEnd) u.onend = onEnd;
  u.onerror = onEnd || (() => {});
  window.speechSynthesis.speak(u);
}

export default function InterviewSession() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [interview, setInterview] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState<'intro' | 'waiting' | 'active'>('intro');
  const [showEditor, setShowEditor] = useState(false);
  const [answer, setAnswer] = useState('');
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [micActive, setMicActive] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);
  const introSpokenRef = useRef(false);

  // Fetch interview data
  useEffect(() => {
    interviewApi
      .get(`/api/interview/${id}`)
      .then((res) => {
        setInterview(res.data.interview);
        if (res.data.interview.status === 'completed') {
          navigate(`/interview/report/${id}`);
        }
      })
      .catch((err) => setError(errMsg(err, 'Interview not found')))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  // Open camera + mic setup on mount
  useEffect(() => {
    navigator.mediaDevices
      ?.getUserMedia({ video: true, audio: false })
      .then((stream) => {
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setCameraActive(true);
      })
      .catch(() => {});

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setAnswer((prev) => (prev ? prev + ' ' : '') + transcript);
      };
      recognition.onerror = () => setMicActive(false);
      recognition.onend = () => setMicActive(false);
      recognitionRef.current = recognition;
    }

    return () => {
      window.speechSynthesis?.cancel();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      recognitionRef.current?.stop();
    };
  }, []);

  // Attach camera stream whenever video element mounts or cameraActive changes
  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraActive, loading]);

  // AI introduction once interview loads
  useEffect(() => {
    if (!interview || introSpokenRef.current) return;
    introSpokenRef.current = true;

    const doIntro = () => {
      setAiSpeaking(true);
      setPhase('intro');
      speak(
        'Hi there! I am BornfireAI, your interviewer today. ' +
          'I will be asking you a series of questions to evaluate your skills. ' +
          'Feel free to take your time with each answer. ' +
          'Whenever you are ready, click the Start Interview button to begin.',
        {
          rate: 0.92,
          pitch: 1.1,
          onStart: () => setAiSpeaking(true),
          onEnd: () => {
            setAiSpeaking(false);
            setPhase('waiting');
          },
        }
      );
    };

    if (window.speechSynthesis?.getVoices().length) {
      doIntro();
    } else {
      window.speechSynthesis?.addEventListener('voiceschanged', doIntro, {
        once: true,
      });
      // Fallback if voiceschanged doesn't fire quickly
      setTimeout(() => {
        if (phase === 'intro' && !aiSpeaking) {
          setPhase('waiting');
        }
      }, 2500);
    }
  }, [interview]);

  // Speak each question when active
  useEffect(() => {
    if (phase !== 'active' || !interview) return;
    const currentQ = interview.questions.find((q: any) => !q.answeredAt);
    if (!currentQ?.question) return;

    if (micActive && recognitionRef.current) {
      recognitionRef.current.stop();
      setMicActive(false);
    }

    speak(currentQ.question, {
      onStart: () => setAiSpeaking(true),
      onEnd: () => {
        setAiSpeaking(false);
        if (recognitionRef.current) {
          try {
            recognitionRef.current.start();
            setMicActive(true);
          } catch {}
        }
      },
    });
  }, [interview, phase]);

  const handleStartInterview = () => {
    setPhase('active');
    setTimerRunning(true);
  };

  const toggleMic = () => {
    if (aiSpeaking) return;
    if (!recognitionRef.current) {
      alert('Speech recognition not supported. Please type your answer.');
      return;
    }
    if (micActive) {
      recognitionRef.current.stop();
      setMicActive(false);
    } else {
      try {
        recognitionRef.current.start();
        setMicActive(true);
      } catch (e) {
        console.warn(e);
      }
    }
  };

  const toggleCamera = () => {
    if (cameraActive) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      setCameraActive(false);
    } else {
      navigator.mediaDevices
        ?.getUserMedia({ video: true })
        .then((stream) => {
          streamRef.current = stream;
          if (videoRef.current) videoRef.current.srcObject = stream;
          setCameraActive(true);
        })
        .catch(() => alert('Camera permission denied.'));
    }
  };

  const currentIndex = interview
    ? interview.questions.findIndex((q: any) => !q.answeredAt)
    : 0;
  const isFinished = currentIndex === -1;
  const currentQ = isFinished
    ? interview?.questions[interview.questions.length - 1]
    : interview?.questions[currentIndex];
  const qNum = isFinished
    ? interview?.questions.length || 1
    : currentIndex + 1;
  const totalQ = interview?.questions.length || 6;
  const progressRatio = Math.round((qNum / totalQ) * 100);

  const handleFinishInterview = async () => {
    setFinishing(true);
    try {
      await interviewApi.post(`/api/interview/${id}/finish`);
      navigate(`/interview/report/${id}`);
    } catch (err) {
      setError(errMsg(err, 'Failed to finalize report.'));
      setFinishing(false);
    }
  };

  const handleSubmitAnswer = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (micActive && recognitionRef.current) {
      recognitionRef.current.stop();
      setMicActive(false);
    }
    if (!answer.trim() && !code.trim()) {
      setError('Please write an answer before submitting.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await interviewApi.post(`/api/interview/${id}/answer`, {
        index: currentIndex,
        answer,
        code,
      });
      setInterview(res.data.interview);
      setAnswer('');
      setCode('');
      setShowEditor(false);
      const nextIndex = res.data.interview.questions.findIndex(
        (q: any) => !q.answeredAt
      );
      if (nextIndex === -1) {
        await handleFinishInterview();
      }
    } catch (err) {
      setError(errMsg(err, 'Failed to submit answer.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      handleSubmitAnswer(e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-black" />
        <h2 className="font-black uppercase text-lg">Loading Interview...</h2>
      </div>
    );
  }

  if (error && !interview) {
    return (
      <div className="max-w-xl mx-auto mt-12 bg-white border-[4px] border-black p-8 shadow-[6px_6px_0px_0px_#000] text-center space-y-4">
        <h2 className="font-black uppercase text-xl text-[#FF5555]">{error}</h2>
        <button
          type="button"
          onClick={() => navigate('/placement-prep')}
          className="px-6 py-3 bg-[#FFDE00] border-[3px] border-black shadow-[4px_4px_0px_0px_#000] font-black uppercase text-xs"
        >
          Return to Placement Prep
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="bg-white border-[4px] border-black p-5 sm:p-8 shadow-[8px_8px_0px_0px_#000] space-y-6">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-[4px] border-black pb-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/placement-prep')}
              className="p-2 bg-white border-[3px] border-black shadow-[3px_3px_0px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px]"
              title="Back to Placement Prep"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight">
                AI Mock Interview — {interview?.role}
              </h1>
              <div className="flex items-center gap-2 text-xs font-black uppercase text-gray-600 mt-0.5">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  {interview?.type} · {interview?.difficulty || 'easy'}
                </span>
              </div>
            </div>
          </div>

          {phase === 'active' && (
            <CircularTimer
              duration={65}
              onExpire={() => {}}
              isPaused={submitting || finishing || !timerRunning}
            />
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-[#FF5555] text-white border-[3px] border-black p-3 font-bold text-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: AI Avatar + Candidate Video + Controls */}
          <div className="lg:col-span-5 space-y-4">
            {/* AI Avatar Box */}
            <div className="bg-[#1e293b] border-[3px] border-black p-6 shadow-[4px_4px_0px_0px_#000] flex flex-col items-center justify-center gap-3">
              <img
                src="/ai-voice-circle.svg"
                alt="BornfireAI"
                className={`w-28 h-28 object-contain ai-avatar-img ${
                  aiSpeaking ? 'ai-speaking-pulse' : ''
                }`}
              />
              <span className="px-3 py-1 bg-[#00E5BC] border-[2px] border-black font-black uppercase text-[10px] tracking-widest">
                {aiSpeaking ? 'BornfireAI Speaking...' : 'BornfireAI Ready'}
              </span>
            </div>

            {/* Intro / Waiting Overlay */}
            {phase !== 'active' && (
              <div className="bg-[#FFDE00] border-[3px] border-black p-4 shadow-[4px_4px_0px_0px_#000] space-y-3 text-center">
                {phase === 'intro' ? (
                  <p className="font-bold text-sm">
                    {aiSpeaking
                      ? 'BornfireAI is introducing itself...'
                      : 'Hi! I am BornfireAI, your interviewer today.'}
                  </p>
                ) : (
                  <>
                    <p className="font-bold text-sm">
                      Ready when you are. Click <strong>Start Interview</strong>{' '}
                      to begin.
                    </p>
                    <button
                      type="button"
                      onClick={handleStartInterview}
                      disabled={aiSpeaking}
                      className="w-full py-2.5 px-4 bg-[#00E5BC] border-[3px] border-black shadow-[3px_3px_0px_0px_#000] font-black uppercase text-xs flex items-center justify-center gap-2"
                    >
                      Start Interview <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Candidate Video Feed */}
            <div className="bg-[#18181b] border-[3px] border-black h-48 flex flex-col items-center justify-center overflow-hidden relative shadow-[4px_4px_0px_0px_#000]">
              {cameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover -scale-x-100"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-white">
                  <div className="w-12 h-12 bg-[#FF89BB] text-black border-[3px] border-black flex items-center justify-center font-black text-lg">
                    YOU
                  </div>
                  <span className="text-xs font-bold uppercase text-gray-400">
                    Camera Off
                  </span>
                </div>
              )}
            </div>

            {/* Media Controls */}
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`p-3 border-[3px] border-black shadow-[3px_3px_0px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-all ${
                    micActive ? 'bg-[#00E5BC]' : 'bg-[#FF5555] text-white'
                  }`}
                  title={micActive ? 'Mute' : 'Unmute'}
                >
                  {micActive ? (
                    <Mic className="w-5 h-5" />
                  ) : (
                    <MicOff className="w-5 h-5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleCamera}
                  className={`p-3 border-[3px] border-black shadow-[3px_3px_0px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-all ${
                    cameraActive ? 'bg-white' : 'bg-gray-200'
                  }`}
                  title={cameraActive ? 'Turn off camera' : 'Turn on camera'}
                >
                  {cameraActive ? (
                    <Video className="w-5 h-5" />
                  ) : (
                    <VideoOff className="w-5 h-5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowEditor(!showEditor)}
                  className={`p-3 border-[3px] border-black shadow-[3px_3px_0px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-all ${
                    showEditor ? 'bg-[#FFDE00]' : 'bg-white'
                  }`}
                  title="Toggle Code Editor"
                >
                  <Code2 className="w-5 h-5" />
                </button>
              </div>

              <div className="text-center text-[11px] font-black uppercase text-gray-600">
                {aiSpeaking
                  ? 'Mic paused — AI is speaking'
                  : micActive
                  ? '● Microphone listening...'
                  : 'Mic paused'}
              </div>
              <div className="text-center text-[11px] font-bold text-gray-500">
                Coding question? Click &lt; &gt; to open the Code Editor
              </div>
            </div>
          </div>

          {/* Right Column: Question + Answer / Code Editor */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {showEditor ? (
              <CodeEditor
                code={code}
                setCode={setCode}
                language={language}
                setLanguage={setLanguage}
                onClose={() => setShowEditor(false)}
              />
            ) : (
              <>
                {/* Question Display Card */}
                <div className="bg-[#00E5BC] border-[3px] border-black p-5 shadow-[4px_4px_0px_0px_#000] space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-black text-white">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <span className="font-black uppercase text-xs tracking-widest">
                      {phase === 'active'
                        ? `Question ${qNum}`
                        : 'Interview Preview'}
                    </span>
                  </div>
                  <div className="text-base sm:text-lg font-black leading-snug">
                    {phase === 'active'
                      ? currentQ?.question || ''
                      : 'Questions will appear here once you start the interview.'}
                  </div>
                </div>

                {/* Progress Bar */}
                {phase === 'active' && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-black uppercase">
                      <span>Progress</span>
                      <span>
                        {qNum}/{totalQ}
                      </span>
                    </div>
                    <div className="h-4 w-full bg-gray-100 border-[3px] border-black">
                      <div
                        className="h-full bg-[#FFDE00] border-r-[3px] border-black transition-all duration-300"
                        style={{ width: `${progressRatio}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Answer Box */}
                {phase === 'active' && (
                  <div className="flex-1 flex flex-col gap-3">
                    <label className="text-xs font-black uppercase tracking-wider">
                      Your Answer
                    </label>
                    <textarea
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Write your answer here... or speak if mic is on"
                      className="w-full min-h-[180px] flex-1 bg-white border-[3px] border-black p-4 font-bold text-sm focus:outline-none shadow-[4px_4px_0px_0px_#000] resize-y"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="text-xs font-bold text-gray-600">
                        Press{' '}
                        <span className="px-2 py-0.5 bg-gray-200 border-[2px] border-black font-black text-[10px]">
                          Ctrl+Enter
                        </span>{' '}
                        to submit
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSubmitAnswer()}
                        disabled={submitting || finishing}
                        className="px-6 py-3 bg-[#FFDE00] border-[3px] border-black shadow-[4px_4px_0px_0px_#000] active:shadow-none active:translate-x-[3px] active:translate-y-[3px] font-black uppercase text-xs tracking-wider flex items-center gap-2 transition-all disabled:opacity-60"
                      >
                        {submitting || finishing ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            {finishing ? 'Finalizing...' : 'Submitting...'}
                          </>
                        ) : (
                          'Submit Answer'
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Waiting to Start */}
                {phase === 'waiting' && (
                  <div className="flex-1 bg-[#f8fafc] border-[3px] border-black p-8 flex flex-col items-center justify-center gap-4 text-center">
                    <p className="font-bold text-sm text-gray-700 max-w-md">
                      BornfireAI is ready to begin. Click the button when you
                      are ready.
                    </p>
                    <button
                      type="button"
                      onClick={handleStartInterview}
                      className="px-8 py-3.5 bg-[#00E5BC] border-[3px] border-black shadow-[4px_4px_0px_0px_#000] active:shadow-none active:translate-x-[3px] active:translate-y-[3px] font-black uppercase text-sm flex items-center gap-2"
                    >
                      Start Interview <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
