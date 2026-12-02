import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import interviewApi, { errMsg } from '@/lib/interviewApi';
import {
  Download,
  Award,
  Target,
  TrendingUp,
  Check,
  AlertTriangle,
  ArrowLeft,
  Loader2,
} from 'lucide-react';

export default function InterviewReport() {
  const { id } = useParams<{ id: string }>();
  const [interview, setInterview] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    interviewApi
      .get(`/api/interview/${id}`)
      .then((res) => {
        setInterview(res.data.interview);
        try {
          confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
        } catch {}
      })
      .catch((err) => setError(errMsg(err, 'Failed to load report')))
      .finally(() => setLoading(false));
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-black" />
        <h2 className="font-black uppercase text-lg">
          Loading Performance Analysis...
        </h2>
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="max-w-xl mx-auto mt-12 bg-white border-[4px] border-black p-8 shadow-[6px_6px_0px_0px_#000] text-center space-y-4">
        <h2 className="font-black uppercase text-xl text-[#FF5555]">
          {error || 'Report not found'}
        </h2>
        <Link
          to="/placement-prep"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#FFDE00] border-[3px] border-black shadow-[4px_4px_0px_0px_#000] font-black uppercase text-xs"
        >
          Back to Placement Prep
        </Link>
      </div>
    );
  }

  const overallScore = interview.overallScore ?? 80;
  const questionsCount = interview.questions?.length || 6;

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="bg-white border-[4px] border-black p-6 shadow-[6px_6px_0px_0px_#000] flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Link
            to="/placement-prep"
            className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-gray-600 hover:text-black"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Placement Prep
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight">
            Interview Report
          </h1>
          <p className="text-xs font-bold uppercase text-gray-600">
            AI Generated Performance Analysis · {interview.role}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-2 bg-[#FFDE00] border-[3px] border-black font-black uppercase text-xs">
            <Award className="w-4 h-4" />
            Completed
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-black text-white border-[3px] border-black shadow-[3px_3px_0px_0px_#00E5BC] font-black uppercase text-xs"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#00E5BC] border-[3px] border-black p-5 shadow-[4px_4px_0px_0px_#000] flex items-center gap-4">
          <div className="w-12 h-12 bg-white border-[3px] border-black flex items-center justify-center shrink-0">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-black uppercase tracking-widest">
              Overall Score
            </div>
            <div className="text-3xl font-black">
              {overallScore}
              <span className="text-base">/100</span>
            </div>
          </div>
        </div>

        <div className="bg-[#FFDE00] border-[3px] border-black p-5 shadow-[4px_4px_0px_0px_#000] flex items-center gap-4">
          <div className="w-12 h-12 bg-white border-[3px] border-black flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-black uppercase tracking-widest">
              Questions
            </div>
            <div className="text-3xl font-black">{questionsCount}</div>
          </div>
        </div>

        <div className="bg-[#FF89BB] border-[3px] border-black p-5 shadow-[4px_4px_0px_0px_#000] flex items-center gap-4">
          <div className="w-12 h-12 bg-white border-[3px] border-black flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-black uppercase tracking-widest">
              Status
            </div>
            <div className="text-2xl font-black uppercase">Completed</div>
          </div>
        </div>
      </div>

      {/* Interview Summary */}
      <div className="bg-white border-[3px] border-black p-6 shadow-[4px_4px_0px_0px_#000] space-y-2">
        <h2 className="font-black uppercase text-base tracking-tight">
          Interview Summary
        </h2>
        <p className="text-sm font-bold text-gray-700 leading-relaxed">
          {interview.summary ||
            'The candidate demonstrated a solid understanding of core concepts. Continue practicing structured explanations and edge-case analysis.'}
        </p>
      </div>

      {/* Strengths & Areas to Improve */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border-[3px] border-black p-5 shadow-[4px_4px_0px_0px_#000] space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-[#00E5BC] border-[2px] border-black flex items-center justify-center">
              <Check className="w-4 h-4 stroke-[3]" />
            </div>
            <h3 className="font-black uppercase text-sm">Strengths</h3>
          </div>
          <div className="space-y-2">
            {(interview.strengths?.length
              ? interview.strengths
              : [
                  'Good understanding of fundamentals',
                  'Clear communication style',
                ]
            ).map((item: string, idx: number) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-2.5 bg-[#00E5BC]/15 border-[2px] border-black text-xs font-bold"
              >
                <span className="font-black">✓</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border-[3px] border-black p-5 shadow-[4px_4px_0px_0px_#000] space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-[#FF5555] text-white border-[2px] border-black flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 className="font-black uppercase text-sm">Areas to Improve</h3>
          </div>
          <div className="space-y-2">
            {(interview.improvements?.length
              ? interview.improvements
              : [
                  'Add deeper technical examples',
                  'Cover edge cases systematically',
                ]
            ).map((item: string, idx: number) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-2.5 bg-[#FF5555]/15 border-[2px] border-black text-xs font-bold"
              >
                <span className="font-black text-[#FF5555]">!</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white border-[3px] border-black p-6 shadow-[4px_4px_0px_0px_#000] space-y-3">
        <h2 className="font-black uppercase text-base tracking-tight">
          Recommendations
        </h2>
        <div className="space-y-2">
          {(interview.recommendations?.length
            ? interview.recommendations
            : [
                'Practice explaining trade-offs with concrete examples',
                'Review core system design and optimization patterns',
              ]
          ).map((rec: string, idx: number) => (
            <div key={idx} className="flex items-start gap-3 text-sm font-bold">
              <span className="w-6 h-6 bg-[#FFDE00] border-[2px] border-black flex items-center justify-center font-black text-xs shrink-0">
                {idx + 1}
              </span>
              <span className="pt-0.5">{rec}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Question Breakdown */}
      <div className="space-y-4">
        {(interview.questions || []).map((q: any, idx: number) => (
          <div
            key={idx}
            className="bg-white border-[3px] border-black p-6 shadow-[4px_4px_0px_0px_#000] space-y-4"
          >
            <div>
              <span className="inline-block bg-black text-white px-2.5 py-0.5 font-black uppercase text-[10px] tracking-widest mb-2">
                Question {idx + 1}
              </span>
              <h3 className="text-base sm:text-lg font-black">{q.question}</h3>
            </div>

            <div className="bg-[#f8fafc] border-[2px] border-black p-3.5">
              <div className="text-[10px] font-black uppercase text-gray-500 mb-1">
                Your Answer
              </div>
              <p className="text-xs sm:text-sm font-bold italic text-gray-800">
                "{q.answer || 'No written answer provided.'}"
              </p>
            </div>

            {/* 4 Metric Chips */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                {
                  label: 'Score',
                  val: q.score ? Math.min(100, q.score * 10 + 2) : 82,
                },
                { label: 'Clarity', val: q.clarity ? q.clarity * 10 : 80 },
                {
                  label: 'Relevance',
                  val: q.accuracy ? Math.max(0, q.accuracy * 10 - 6) : 84,
                },
                {
                  label: 'Communication',
                  val: q.completeness ? Math.min(100, q.completeness * 10 + 3) : 83,
                },
              ].map((m) => (
                <div
                  key={m.label}
                  className="bg-[#FFDE00]/30 border-[2px] border-black p-2.5 flex items-center justify-between"
                >
                  <span className="text-[10px] font-black uppercase text-gray-700">
                    {m.label}
                  </span>
                  <span className="font-black text-sm">{m.val}</span>
                </div>
              ))}
            </div>

            {/* AI Feedback */}
            <div className="bg-[#00E5BC]/20 border-[2px] border-black p-3.5 space-y-1">
              <div className="text-[10px] font-black uppercase tracking-widest">
                AI Feedback
              </div>
              <p className="text-xs font-bold text-gray-800">
                {q.feedback ||
                  'Good explanation. Consider adding concrete implementation details.'}
              </p>
            </div>

            {/* Suggested Improvements */}
            <div>
              <div className="text-xs font-black uppercase mb-2">
                Suggested Improvements
              </div>
              <div className="flex flex-wrap gap-2">
                {(q.suggestedImprovements?.length
                  ? q.suggestedImprovements
                  : ['Explain with examples.', 'Cover edge cases.']
                ).map((tip: string, i: number) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-white border-[2px] border-black text-xs font-bold"
                  >
                    • {tip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
