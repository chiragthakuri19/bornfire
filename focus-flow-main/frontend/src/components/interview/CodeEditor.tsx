import { useState } from 'react';
import interviewApi from '@/lib/interviewApi';
import { Play, X, Terminal, Code2 } from 'lucide-react';

const STARTER_SNIPPETS: Record<string, string> = {
  javascript: `function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

function handleSearch(query) {
  console.log("API call triggered for:", query);
}

const debouncedSearch = debounce(handleSearch, 500);
debouncedSearch("react hooks");`,
  python: `def debounce(fn, delay):
    import threading
    timer = None
    def wrapper(*args, **kwargs):
        nonlocal timer
        if timer:
            timer.cancel()
        timer = threading.Timer(delay, fn, args, kwargs)
        timer.start()
    return wrapper`,
  java: `public class Solution {
    public static void main(String[] args) {
        System.out.println("Processing debounce implementation...");
    }
}`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Algorithm execution started." << endl;
    return 0;
}`,
  typescript: `function debounce<T extends (...args: any[]) => void>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout>;
  return function (...args: Parameters<T>) {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}`,
};

interface CodeEditorProps {
  code: string;
  setCode: (code: string) => void;
  language?: string;
  setLanguage?: (lang: string) => void;
  onClose: () => void;
}

export function CodeEditor({
  code,
  setCode,
  language = 'javascript',
  setLanguage,
  onClose,
}: CodeEditorProps) {
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const [hasError, setHasError] = useState(false);

  const currentCode =
    code !== undefined && code !== '' ? code : STARTER_SNIPPETS[language] || '';

  const handleLanguageChange = (lang: string) => {
    if (setLanguage) setLanguage(lang);
    if (!code || code === STARTER_SNIPPETS[language]) {
      setCode(STARTER_SNIPPETS[lang] || '');
    }
  };

  const runCode = async () => {
    setRunning(true);
    setOutput('Executing code...');
    setHasError(false);
    try {
      const res = await interviewApi.post('/api/interview/run-code', {
        code: currentCode,
        language,
      });
      setOutput(res.data.output || 'Program finished with exit code 0.');
      setHasError(false);
    } catch (err: any) {
      setOutput(`Error: ${err.response?.data?.output || err.message}`);
      setHasError(true);
    } finally {
      setRunning(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const newCode =
        currentCode.substring(0, start) + '  ' + currentCode.substring(end);
      setCode(newCode);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      }, 0);
    }
  };

  return (
    <div className="bg-white border-[4px] border-black shadow-[6px_6px_0px_0px_#000] flex flex-col overflow-hidden h-full">
      {/* Header */}
      <div className="bg-[#FFDE00] border-b-[3px] border-black px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Code2 className="w-5 h-5 text-black" />
          <span className="font-black uppercase text-xs sm:text-sm tracking-wider">
            Live Code Editor
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="bg-white border-[2px] border-black px-2 py-1 text-xs font-black uppercase focus:outline-none"
          >
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
          </select>

          <button
            type="button"
            onClick={runCode}
            disabled={running}
            className="flex items-center gap-1.5 px-3 py-1 bg-[#00E5BC] border-[2px] border-black shadow-[2px_2px_0px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] font-black uppercase text-xs transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-black" />
            {running ? 'Running...' : 'Run'}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-1 bg-[#FF5555] text-white border-[2px] border-black shadow-[2px_2px_0px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-all"
            title="Close Code Editor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Code Area */}
      <textarea
        value={currentCode}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        className="w-full min-h-[260px] flex-1 bg-[#111318] text-[#e2e8f0] font-mono text-xs sm:text-sm p-4 focus:outline-none resize-y"
        placeholder="// Write your solution here..."
      />

      {/* Output Console */}
      {output && (
        <div className="border-t-[3px] border-black bg-[#18181b] text-white p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">
            <Terminal className="w-3.5 h-3.5" />
            Console Output
          </div>
          <pre
            className={`font-mono text-xs whitespace-pre-wrap ${
              hasError ? 'text-[#FF5555]' : 'text-[#00E5BC]'
            }`}
          >
            {output}
          </pre>
        </div>
      )}
    </div>
  );
}
