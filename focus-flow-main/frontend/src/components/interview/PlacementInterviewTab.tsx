import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import interviewApi, { errMsg } from '@/lib/interviewApi';
import { useAuth } from '@/contexts/AuthContext';
import {
  Check,
  Upload,
  FileText,
  ArrowRight,
  History,
  Sparkles,
  Loader2,
  AlertCircle,
  Play,
  Award,
} from 'lucide-react';

const ROLE_OPTIONS = [
  'General Interview',
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data / Machine Learning Engineer',
];

interface InterviewSummaryItem {
  id: string;
  role: string;
  type: string;
  difficulty: string;
  status: string;
  overallScore?: number;
  createdAt: string;
}

export function PlacementInterviewTab() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [subView, setSubView] = useState<'setup' | 'history'>('setup');
  const [role, setRole] = useState('General Interview');
  const [type, setType] = useState<'technical' | 'hr'>('technical');
  const [difficulty] = useState('easy');
  const [count] = useState(6);
  const [useResume, setUseResume] = useState(true);
  const [resumeData, setResumeData] = useState<{
    fileName?: string;
    skills?: string[];
    projects?: any[];
  }>({ fileName: 'resume.pdf' });
  const [uploadingResume, setUploadingResume] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  // History state
  const [interviews, setInterviews] = useState<InterviewSummaryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState('');

  useEffect(() => {
    if (subView === 'history') {
      setLoadingHistory(true);
      setHistoryError('');
      interviewApi
        .get('/api/interview/list')
        .then((res) => setInterviews(res.data.interviews || []))
        .catch((err) =>
          setHistoryError(errMsg(err, 'Failed to load interview history'))
        )
        .finally(() => setLoadingHistory(false));
    }
  }, [subView]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setUploadingResume(true);
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await interviewApi.post('/api/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResumeData({
        ...res.data.data,
        fileName: file.name,
      });
      setUseResume(true);
    } catch (err) {
      setError(
        errMsg(
          err,
          'Could not parse resume file. Ensure it is a text-based PDF.'
        )
      );
    } finally {
      setUploadingResume(false);
    }
  };

  const startInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStarting(true);

    try {
      const payload = {
        role,
        type,
        difficulty,
        count,
        skills: useResume && resumeData?.skills ? resumeData.skills : [],
        projects: useResume && resumeData?.projects ? resumeData.projects : [],
        resumeFileName:
          useResume && resumeData?.fileName ? resumeData.fileName : '',
      };

      const res = await interviewApi.post('/api/interview/start', payload);
      navigate(`/interview/${res.data.interview.id}`);
    } catch (err) {
      setError(
        errMsg(err, 'Failed to start interview. Check if backend is running.')
      );
      setStarting(false);
    }
  };

  const displayName = user?.email ? user.email.split('@')[0] : 'Candidate';

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar: Setup vs History */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FFDE00] border-[3px] border-black p-4 shadow-[4px_4px_0px_0px_#000]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-black" />
          <span className="font-black uppercase text-sm sm:text-base tracking-tight">
            AI Mock Interview Studio
          </span>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubView('setup')}
            className={`flex items-center gap-1.5 px-4 py-2 border-[3px] border-black font-black uppercase text-xs transition-all ${
              subView === 'setup'
                ? 'bg-black text-white shadow-none'
                : 'bg-white text-black shadow-[3px_3px_0px_0px_#000] hover:bg-gray-100'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            New Interview
          </button>
          <button
            type="button"
            onClick={() => setSubView('history')}
            className={`flex items-center gap-1.5 px-4 py-2 border-[3px] border-black font-black uppercase text-xs transition-all ${
              subView === 'history'
                ? 'bg-black text-white shadow-none'
                : 'bg-white text-black shadow-[3px_3px_0px_0px_#000] hover:bg-gray-100'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            History
          </button>
        </div>
      </div>

      {subView === 'setup' ? (
        <div className="bg-white border-[4px] border-black p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Left Side: Greeting & Feature Cards */}
            <div className="space-y-6">
              <div>
                <span className="inline-block bg-[#00E5BC] border-[2px] border-black px-3 py-1 font-black uppercase text-[11px] tracking-widest mb-3">
                  BornfireAI Interviewer
                </span>
                <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight leading-none">
                  Welcome back,
                  <br />
                  {displayName}
                </h2>
                <p className="text-sm font-bold text-gray-700 mt-3 leading-relaxed">
                  Practice realistic AI interviews with voice interaction, live
                  coding, instant evaluation, and detailed performance reports.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                {[
                  {
                    label: 'Personalized AI Questions',
                    bg: 'bg-[#FFDE00]',
                  },
                  {
                    label: 'Resume Based Interview',
                    bg: 'bg-[#00E5BC]',
                  },
                  {
                    label: 'Detailed Performance Report',
                    bg: 'bg-[#FF89BB]',
                  },
                  {
                    label: 'Real Voice & Code Experience',
                    bg: 'bg-[#38BDF8]',
                  },
                ].map((feat) => (
                  <div
                    key={feat.label}
                    className="flex items-center gap-3 p-3 bg-white border-[3px] border-black shadow-[3px_3px_0px_0px_#000]"
                  >
                    <div
                      className={`w-7 h-7 ${feat.bg} border-[2px] border-black flex items-center justify-center shrink-0`}
                    >
                      <Check className="w-4 h-4 text-black stroke-[3]" />
                    </div>
                    <span className="font-black uppercase text-xs sm:text-sm tracking-tight">
                      {feat.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Side: Start Interview Form */}
            <form
              onSubmit={startInterview}
              className="bg-[#f8fafc] border-[3px] border-black p-5 sm:p-6 shadow-[4px_4px_0px_0px_#000] space-y-5"
            >
              <div>
                <h3 className="text-xl font-black uppercase tracking-tight">
                  Start Interview
                </h3>
                <p className="text-xs font-bold text-gray-600 uppercase mt-0.5">
                  Configure your interview preferences
                </p>
              </div>

              {error && (
                <div className="flex items-start gap-2 bg-[#FF5555] text-white border-[3px] border-black p-3 text-xs font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Target Role */}
              <div className="space-y-1.5">
                <label
                  htmlFor="target-role"
                  className="block text-xs font-black uppercase tracking-wider"
                >
                  Interview Focus
                </label>
                <select
                  id="target-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-white border-[3px] border-black p-3 font-bold text-sm focus:outline-none"
                >
                  {!ROLE_OPTIONS.includes(role) && (
                    <option value={role}>{role} (from resume)</option>
                  )}
                  <option value="General Interview">
                    General Interview (Recommended)
                  </option>
                  <option value="Software Engineer">Software Engineer</option>
                  <option value="Frontend Developer">Frontend Developer</option>
                  <option value="Backend Developer">Backend Developer</option>
                  <option value="Full Stack Developer">
                    Full Stack Developer
                  </option>
                  <option value="Data / Machine Learning Engineer">
                    Data / Machine Learning Engineer
                  </option>
                </select>
                <p className="text-[11px] font-bold text-gray-600">
                  General interview asks broad questions. Pick a role to focus
                  the technical questions.
                </p>
              </div>

              {/* Interview Type */}
              <div className="space-y-1.5">
                <label className="block text-xs font-black uppercase tracking-wider">
                  Interview Type
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setType('technical')}
                    className={`py-2.5 px-4 border-[3px] border-black font-black uppercase text-xs tracking-wider transition-all ${
                      type === 'technical'
                        ? 'bg-black text-white'
                        : 'bg-white text-black shadow-[3px_3px_0px_0px_#000] hover:bg-gray-100'
                    }`}
                  >
                    Technical
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('hr')}
                    className={`py-2.5 px-4 border-[3px] border-black font-black uppercase text-xs tracking-wider transition-all ${
                      type === 'hr'
                        ? 'bg-black text-white'
                        : 'bg-white text-black shadow-[3px_3px_0px_0px_#000] hover:bg-gray-100'
                    }`}
                  >
                    HR
                  </button>
                </div>
              </div>

              {/* Use Resume Toggle */}
              <div className="flex items-center justify-between gap-4 bg-white border-[3px] border-black p-3.5">
                <div>
                  <div className="font-black uppercase text-xs">Use Resume</div>
                  <div className="text-[11px] font-bold text-gray-600">
                    AI personalizes questions using your resume.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setUseResume(!useResume)}
                  className={`w-14 h-8 border-[3px] border-black relative transition-colors shrink-0 ${
                    useResume ? 'bg-[#00E5BC]' : 'bg-gray-200'
                  }`}
                  aria-label="Toggle use resume"
                >
                  <span
                    className={`block w-5 h-5 bg-black transition-transform ${
                      useResume ? 'translate-x-7' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Resume Ready & Upload Box */}
              {useResume && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between bg-[#00E5BC]/20 border-[3px] border-black p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-[#00E5BC] border-[2px] border-black flex items-center justify-center">
                        <FileText className="w-4 h-4 text-black" />
                      </div>
                      <div>
                        <div className="font-black uppercase text-xs">
                          Resume Ready
                        </div>
                        <div className="text-[11px] font-bold text-gray-700 truncate max-w-[200px]">
                          {resumeData?.fileName || 'Resume detected successfully'}
                        </div>
                      </div>
                    </div>
                    <Check className="w-5 h-5 text-black stroke-[3]" />
                  </div>

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-[3px] border-dashed border-black bg-white p-4 text-center cursor-pointer hover:bg-[#FFDE00]/20 transition-colors"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                    <div className="w-9 h-9 bg-[#FFDE00] border-[2px] border-black flex items-center justify-center mx-auto mb-2">
                      {uploadingResume ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                    </div>
                    <div className="font-black uppercase text-xs">
                      {uploadingResume
                        ? 'Processing Resume...'
                        : 'Upload Resume (PDF)'}
                    </div>
                    <p className="text-[11px] font-bold text-gray-600 mt-1">
                      Upload a PDF resume anytime to tailor your questions.
                    </p>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={starting}
                className="w-full py-3.5 px-6 bg-[#00E5BC] border-[3px] border-black shadow-[4px_4px_0px_0px_#000] active:shadow-none active:translate-x-[3px] active:translate-y-[3px] font-black uppercase text-sm tracking-wider flex items-center justify-center gap-2 transition-all disabled:opacity-60"
              >
                {starting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Starting...
                  </>
                ) : (
                  <>
                    Start Interview
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* History Sub-View */
        <div className="bg-white border-[4px] border-black p-6 shadow-[6px_6px_0px_0px_#000] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-[3px] border-black pb-4">
            <div>
              <h3 className="text-xl font-black uppercase tracking-tight">
                Interview History
              </h3>
              <p className="text-xs font-bold text-gray-600 uppercase">
                Review your past mock interview performances
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSubView('setup')}
              className="px-4 py-2 bg-[#FFDE00] border-[3px] border-black shadow-[3px_3px_0px_0px_#000] font-black uppercase text-xs"
            >
              + New Interview
            </button>
          </div>

          {loadingHistory && (
            <div className="flex items-center justify-center py-12 gap-2 font-black uppercase text-sm">
              <Loader2 className="w-5 h-5 animate-spin" />
              Loading past interviews...
            </div>
          )}

          {historyError && (
            <div className="bg-[#FF5555] text-white border-[3px] border-black p-4 font-bold text-sm">
              {historyError}
            </div>
          )}

          {!loadingHistory && !historyError && interviews.length === 0 && (
            <div className="text-center py-12 space-y-4 border-[3px] border-dashed border-black bg-[#f8fafc]">
              <p className="font-bold text-gray-600 uppercase text-sm">
                No interviews recorded yet.
              </p>
              <button
                type="button"
                onClick={() => setSubView('setup')}
                className="px-6 py-3 bg-[#00E5BC] border-[3px] border-black shadow-[4px_4px_0px_0px_#000] font-black uppercase text-xs"
              >
                Take Your First Interview
              </button>
            </div>
          )}

          <div className="space-y-3">
            {interviews.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white border-[3px] border-black shadow-[4px_4px_0px_0px_#000]"
              >
                <div>
                  <div className="font-black uppercase text-base">
                    {item.role}
                  </div>
                  <div className="text-xs font-bold text-gray-600 uppercase mt-0.5">
                    {item.type} · {item.difficulty} ·{' '}
                    {new Date(item.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div
                    className={`flex items-center gap-1.5 px-3 py-1 border-[2px] border-black font-black text-sm ${
                      item.status === 'completed'
                        ? 'bg-[#00E5BC] text-black'
                        : 'bg-[#FFDE00] text-black'
                    }`}
                  >
                    <Award className="w-4 h-4" />
                    {item.status === 'completed'
                      ? `${item.overallScore ?? 80}%`
                      : 'In Progress'}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        item.status === 'completed'
                          ? `/interview/report/${item.id}`
                          : `/interview/${item.id}`
                      )
                    }
                    className="px-4 py-2 bg-black text-white border-[2px] border-black font-black uppercase text-xs hover:bg-gray-800 transition-colors"
                  >
                    {item.status === 'completed' ? 'View Report' : 'Resume'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
