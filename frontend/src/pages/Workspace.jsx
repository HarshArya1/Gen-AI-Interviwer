// src/pages/Workspace.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router';
import Editor from '@monaco-editor/react';
import API from '../api/axios';
import { 
  ArrowLeft, 
  Loader2, 
  AlertCircle, 
  Terminal, 
  Play, 
  Send,
  BookOpen,
  Code
} from 'lucide-react';

export default function Workspace() {
  const { slug } = useParams();
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Split-pane state: Left width in percentage
  const [leftWidth, setLeftWidth] = useState(45);
  const containerRef = useRef(null);
  const isDragging = useRef(false);

  // Editor states
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  
  // Console panel states
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [consoleContent, setConsoleContent] = useState('Console output will appear here after running your code...');

  // Fetch question details on load
  useEffect(() => {
    async function fetchQuestion() {
      try {
        setLoading(true);
        setError(null);
        // Correct path without double /api prefix
        const res = await API.get(`/questions/${slug}`);
        const data = res.data.data;
        setQuestion(data);
        
        // Pick first available language starter code
        if (data.starterCode) {
          const defaultLang = Object.keys(data.starterCode)[0] || 'javascript';
          setLanguage(defaultLang);
          setCode(data.starterCode[defaultLang] || '');
        }
      } catch (err) {
        setError(err.message || 'Failed to load challenge details.');
      } finally {
        setLoading(false);
      }
    }
    fetchQuestion();
  }, [slug]);

  // Load language template code when user switches language
  const handleLanguageChange = (e) => {
    const selectedLang = e.target.value;
    setLanguage(selectedLang);
    if (question && question.starterCode) {
      setCode(question.starterCode[selectedLang] || '');
    }
  };

  // Custom Split Resizing mouse event handlers
  const startResize = (e) => {
    e.preventDefault();
    isDragging.current = true;
    document.addEventListener('mousemove', resize);
    document.addEventListener('mouseup', stopResize);
    document.body.style.cursor = 'col-resize';
  };

  const resize = (e) => {
    if (!isDragging.current || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const newWidthPx = e.clientX - containerRect.left;
    const newWidthPercent = (newWidthPx / containerRect.width) * 100;
    
    // Boundary constraints: Left pane min 25%, Right pane min 25%
    if (newWidthPercent > 25 && newWidthPercent < 75) {
      setLeftWidth(newWidthPercent);
    }
  };

  const stopResize = () => {
    isDragging.current = false;
    document.removeEventListener('mousemove', resize);
    document.removeEventListener('mouseup', stopResize);
    document.body.style.cursor = 'default';
  };

  // Run Code logic (Placeholder for Day 13/15)
  const handleRunCode = () => {
    setConsoleOpen(true);
    setConsoleContent('Submitting compilation request... [Day 13 Code Execution Queue will run this code against test cases!]');
  };

  // Submit Code logic (Placeholder for Day 14/15)
  const handleSubmitCode = () => {
    setConsoleOpen(true);
    setConsoleContent('Submitting code for official evaluation... [Day 14 Queue & Day 17 GenAI code review will process this submission!]');
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4 items-center justify-center min-h-[calc(100vh-73px)] bg-black text-zinc-400">
        <Loader2 className="w-10 h-10 animate-spin text-zinc-500" />
        <span className="text-sm tracking-wide">Loading workspace...</span>
      </div>
    );
  }

  if (error || !question) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-73px)] bg-black text-zinc-400 p-6">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <p className="text-zinc-200 text-lg font-semibold mb-6">{error || 'Challenge not found'}</p>
        <Link to="/problems" className="px-5 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-sm font-medium hover:text-white transition">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-73px)] bg-black text-zinc-200 overflow-hidden select-none">
      {/* Workspace Sub-header */}
      <div className="flex justify-between items-center px-6 py-2.5 bg-zinc-950 border-b border-zinc-900 shrink-0">
        <div className="flex items-center gap-3">
          <Link 
            to="/problems" 
            className="btn btn-sm btn-outline text-zinc-400 border-zinc-800 hover:bg-zinc-900 flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </Link>
          <div className="h-4 w-px bg-zinc-900" />
          <h2 className="text-sm font-bold text-zinc-100">{question.title}</h2>
        </div>

        {/* Language Selector Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-500 font-medium">Language:</span>
          <select 
            value={language} 
            onChange={handleLanguageChange}
            className="select select-bordered select-sm bg-zinc-900 border-zinc-850 hover:border-zinc-700 text-zinc-300 outline-hidden font-semibold cursor-pointer"
          >
            {question.starterCode && Object.keys(question.starterCode).map((lang) => (
              <option key={lang} value={lang}>
                {lang === 'cpp' ? 'C++' : lang === 'javascript' ? 'JavaScript' : lang.charAt(0).toUpperCase() + lang.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Split Container */}
      <div ref={containerRef} className="flex flex-1 overflow-hidden relative">
        
        {/* LEFT PANE: DESCRIPTION */}
        <div 
          style={{ width: `${leftWidth}%` }} 
          className="h-full bg-black overflow-y-auto border-r border-zinc-900 flex flex-col"
        >
          {/* Tabs */}
          <div className="flex items-center gap-2 border-b border-zinc-900 bg-zinc-950 px-6 py-2 shrink-0">
            <span className="text-xs font-bold text-zinc-200 flex items-center gap-1.5 border-b-2 border-zinc-400 pb-2.5 pt-1">
              <BookOpen className="w-3.5 h-3.5" />
              Description
            </span>
          </div>

          {/* Question Details Content */}
          <div className="p-6 md:p-8 space-y-6 flex-1 text-zinc-300 overflow-y-auto selection:bg-zinc-800 bg-zinc-950/20">
            <div className="flex items-center gap-3">
              <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full ${
                question.difficulty === 'Easy'
                  ? 'bg-emerald-950/20 text-emerald-450 border border-emerald-900/20'
                  : question.difficulty === 'Medium'
                  ? 'bg-amber-950/20 text-amber-450 border border-amber-900/20'
                  : 'bg-rose-950/20 text-rose-450 border border-rose-900/20'
              }`}>
                {question.difficulty}
              </span>
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase bg-zinc-900 text-zinc-400 border border-zinc-850 rounded-full">
                {question.category}
              </span>
            </div>

            {/* Markdown rendered description formatting */}
            <div className="prose prose-invert max-w-none text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
              {question.description}
            </div>
            
            {/* Sample Testcases Details */}
            {question.testCases && question.testCases.filter(t => !t.isHidden).length > 0 && (
              <div className="space-y-3 border-t border-zinc-900 pt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-500">Sample Test Cases</h4>
                <div className="space-y-3">
                  {question.testCases.filter(t => !t.isHidden).map((tc, index) => (
                    <div key={index} className="bg-zinc-900/30 border border-zinc-900/80 p-4 rounded-xl space-y-2">
                      <div className="text-xs font-semibold text-zinc-500">Case {index + 1}</div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-[10px] font-bold uppercase text-zinc-600 tracking-wider">Input</div>
                          <pre className="text-xs text-zinc-350 font-mono mt-1 bg-zinc-950/60 border border-zinc-900/80 p-2 rounded-md overflow-x-auto">{tc.input}</pre>
                        </div>
                        <div>
                          <div className="text-[10px] font-bold uppercase text-zinc-600 tracking-wider">Expected Output</div>
                          <pre className="text-xs text-zinc-350 font-mono mt-1 bg-zinc-950/60 border border-zinc-900/80 p-2 rounded-md overflow-x-auto">{tc.expectedOutput}</pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* CUSTOM RESIZABLE DIVIDER BAR */}
        <div 
          onMouseDown={startResize}
          className="w-1 bg-zinc-900 hover:bg-zinc-700 cursor-col-resize select-none h-full transition-colors flex items-center justify-center shrink-0 z-20 relative"
        >
          {/* Vertical handle dots */}
          <div className="absolute inset-y-0 w-3 -left-1 cursor-col-resize" />
          <div className="h-8 w-[2px] bg-zinc-800 rounded-full" />
        </div>

        {/* RIGHT PANE: IDE EDITOR & ACTIONS */}
        <div 
          style={{ width: `${100 - leftWidth}%` }} 
          className="h-full bg-zinc-950 flex flex-col overflow-hidden"
        >
          {/* Tabs */}
          <div className="flex items-center justify-between border-b border-zinc-900/40 bg-zinc-950 px-6 py-2 shrink-0">
            <span className="text-xs font-bold text-zinc-300 flex items-center gap-1.5 border-b-2 border-white pb-2.5 pt-1">
              <Code className="w-3.5 h-3.5" />
              Code Editor
            </span>
          </div>

          {/* Monaco Editor Container */}
          <div className="flex-1 bg-zinc-950 overflow-hidden relative border-b border-zinc-900">
            <Editor
              height="100%"
              language={language === 'cpp' ? 'cpp' : language === 'javascript' ? 'javascript' : language}
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value || '')}
              options={{
                fontSize: 13,
                fontFamily: 'Fira Code, Menlo, Monaco, Consolas, monospace',
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                lineNumbers: 'on',
                automaticLayout: true,
                padding: { top: 16 },
                cursorStyle: 'line',
                tabSize: 4,
                scrollbar: {
                  vertical: 'visible',
                  horizontal: 'visible',
                  verticalScrollbarSize: 10,
                  horizontalScrollbarSize: 10,
                }
              }}
            />
          </div>

          {/* BOTTOM CONSOLE DRAWER */}
          <div className={`bg-zinc-950 border-t border-zinc-900/80 flex flex-col transition-all shrink-0 ${
            consoleOpen ? 'h-48' : 'h-10'
          }`}>
            {/* Console Header */}
            <div 
              onClick={() => setConsoleOpen(!consoleOpen)}
              className="flex justify-between items-center px-6 py-2.5 bg-zinc-900/20 hover:bg-zinc-900/40 border-b border-zinc-900/40 cursor-pointer text-zinc-400 hover:text-zinc-200 transition"
            >
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider">
                <Terminal className="w-3.5 h-3.5" />
                <span>Console</span>
              </div>
              <span className="text-[10px] text-zinc-600 font-semibold">{consoleOpen ? 'Collapse' : 'Expand'}</span>
            </div>

            {/* Console Output area */}
            {consoleOpen && (
              <div className="flex-1 p-4 overflow-y-auto font-mono text-xs text-zinc-500 bg-black/40 selection:bg-zinc-800 select-text">
                {consoleContent}
              </div>
            )}
          </div>

          {/* FOOTER ACTION BAR */}
          <div className="flex justify-between items-center px-6 py-3 bg-zinc-950 border-t border-zinc-900 shrink-0">
            <button
              onClick={() => setConsoleOpen(!consoleOpen)}
              className="btn btn-sm btn-ghost border border-zinc-850 text-zinc-400 hover:text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Console</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                onClick={handleRunCode}
                className="btn btn-sm bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 hover:border-zinc-700 text-zinc-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3 h-3 text-zinc-400" />
                <span>Run Code</span>
              </button>
              
              <button
                onClick={handleSubmitCode}
                className="btn btn-sm bg-zinc-100 border border-zinc-100 hover:bg-zinc-200 text-zinc-950 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3 h-3 text-zinc-950" />
                <span>Submit</span>
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
