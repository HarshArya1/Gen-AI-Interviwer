// src/pages/Problems.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import API from '../api/axios';
import { Search, Code2, AlertCircle, Loader2, Sparkles } from 'lucide-react';

const CATEGORIES = ['All', 'Arrays', 'Strings', 'Dynamic Programming', 'Trees', 'Graphs'];
const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

// Helper to strip markdown symbols for card excerpt
function getExcerpt(markdown, length = 120) {
  if (!markdown) return '';
  const plainText = markdown
    .replace(/\*\*/g, '') // remove bold markers
    .replace(/`/g, '')    // remove code markers
    .replace(/\n/g, ' '); // replace newlines with space
  if (plainText.length <= length) return plainText;
  return plainText.substring(0, length) + '...';
}

export default function Problems() {
  const [questions, setQuestions] = useState([]);
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');

  // Fetch problems on mount
  useEffect(() => {
    async function fetchQuestions() {
      try {
        setLoading(true);
        setError(null);
        const res = await API.get('/questions');
        setQuestions(res.data.data || []);
        setFilteredQuestions(res.data.data || []);
      } catch (err) {
        setError(err.message || 'Failed to load coding questions. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    fetchQuestions();
  }, []);

  // Filter logic
  useEffect(() => {
    let result = questions;

    // 1. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      );
    }

    // 2. Category
    if (selectedCategory !== 'All') {
      result = result.filter((item) => item.category === selectedCategory);
    }

    // 3. Difficulty
    if (selectedDifficulty !== 'All') {
      result = result.filter((item) => item.difficulty === selectedDifficulty);
    }

    setFilteredQuestions(result);
  }, [searchQuery, selectedCategory, selectedDifficulty, questions]);

  // Statistics calculation
  const totalCount = questions.length;
  const easyCount = questions.filter((q) => q.difficulty === 'Easy').length;
  const mediumCount = questions.filter((q) => q.difficulty === 'Medium').length;
  const hardCount = questions.filter((q) => q.difficulty === 'Hard').length;

  return (
    <div className="min-h-[calc(100vh-73px)] bg-black p-6 md:p-12">
      <div className="max-w-6xl mx-auto space-y-8 relative">
        {/* Decorative background glow */}
        <div className="absolute -top-24 left-1/4 w-96 h-96 bg-zinc-800/5 rounded-full blur-3xl pointer-events-none" />

        {/* Dashboard Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-zinc-900">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <Code2 className="w-8 h-8 text-zinc-300" />
              Coding Challenges
            </h1>
            <p className="text-zinc-500 text-sm mt-1">
              Select a coding challenge to enter your sandboxed interview workspace.
            </p>
          </div>

          {/* Quick Stats Grid */}
          <div className="stats stats-horizontal bg-zinc-900/40 border border-zinc-800/80 shadow-md">
            <div className="stat px-4 py-2 text-center">
              <div className="stat-title text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">Total</div>
              <div className="stat-value text-xl font-bold text-zinc-100">{totalCount}</div>
            </div>
            <div className="stat px-4 py-2 text-center border-l border-zinc-800/80">
              <div className="stat-title text-[10px] text-emerald-500 font-semibold uppercase tracking-wider">Easy</div>
              <div className="stat-value text-xl font-bold text-zinc-100">{easyCount}</div>
            </div>
            <div className="stat px-4 py-2 text-center border-l border-zinc-800/80">
              <div className="stat-title text-[10px] text-amber-500 font-semibold uppercase tracking-wider">Medium</div>
              <div className="stat-value text-xl font-bold text-zinc-100">{mediumCount}</div>
            </div>
            <div className="stat px-4 py-2 text-center border-l border-zinc-800/80">
              <div className="stat-title text-[10px] text-rose-500 font-semibold uppercase tracking-wider">Hard</div>
              <div className="stat-value text-xl font-bold text-zinc-100">{hardCount}</div>
            </div>
          </div>
        </div>

        {/* Filters Container */}
        <div className="flex flex-col gap-5">
          {/* Search & Difficulty Row */}
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
                <Search className="w-5 h-5" />
              </span>
              <input
                type="text"
                placeholder="Search problems by name or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input input-bordered w-full bg-zinc-900/40 border-zinc-800/80 focus:border-zinc-700 text-zinc-200 pl-11 pr-4 py-3 rounded-xl transition focus:outline-hidden"
              />
            </div>

            {/* Difficulty Toggle Badges */}
            <div className="join bg-zinc-900/30 border border-zinc-850 p-0.5 rounded-xl shrink-0">
              {DIFFICULTIES.map((diff) => (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  className={`join-item btn btn-sm hover:bg-zinc-850 cursor-pointer transition ${
                    selectedDifficulty === diff
                      ? 'btn-active bg-zinc-800 text-zinc-100 border border-zinc-700/60 shadow-xs'
                      : 'btn-ghost text-zinc-500'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-zinc-900/50">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`badge badge-lg p-4 cursor-pointer transition ${
                  selectedCategory === cat
                    ? 'badge-neutral bg-zinc-800 text-zinc-100 border-zinc-700/60'
                    : 'bg-zinc-950 border-zinc-900 text-zinc-500 hover:border-zinc-850 hover:text-zinc-350'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Problems Display Area */}
        {error && (
          <div className="flex items-center gap-3 bg-red-950/10 border border-red-900/30 p-5 rounded-2xl text-red-300">
            <AlertCircle className="w-6 h-6 text-red-400 shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {loading ? (
          /* SKELETON LOADER TABLE */
          <div className="w-full overflow-x-auto bg-zinc-950 border border-zinc-900 rounded-2xl">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-zinc-900 text-xs font-semibold uppercase tracking-wider text-zinc-500 bg-zinc-900/10">
                  <th className="py-4 px-6 w-16">Status</th>
                  <th className="py-4 px-6">Title</th>
                  <th className="py-4 px-6 w-36">Category</th>
                  <th className="py-4 px-6 w-28">Difficulty</th>
                  <th className="py-4 px-6 w-28 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className="border-b border-zinc-900/60 animate-pulse">
                    <td className="py-4 px-6"><div className="w-5 h-5 bg-zinc-900 rounded-full" /></td>
                    <td className="py-4 px-6"><div className="h-4 bg-zinc-900 rounded-md w-1/3" /></td>
                    <td className="py-4 px-6"><div className="h-5 bg-zinc-900 rounded-full w-16" /></td>
                    <td className="py-4 px-6"><div className="h-5 bg-zinc-900 rounded-full w-12" /></td>
                    <td className="py-4 px-6 text-right"><div className="h-8 bg-zinc-900 rounded-lg w-16 ml-auto" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : filteredQuestions.length > 0 ? (
          /* REAL PROBLEMS TABLE */
          <div className="w-full overflow-x-auto bg-zinc-950 border border-zinc-900 rounded-2xl shadow-xl">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-zinc-900 text-xs font-semibold uppercase tracking-wider text-zinc-500 bg-zinc-900/20">
                  <th className="py-4 px-6 w-16">Status</th>
                  <th className="py-4 px-6">Title</th>
                  <th className="py-4 px-6 w-36">Category</th>
                  <th className="py-4 px-6 w-28">Difficulty</th>
                  <th className="py-4 px-6 w-28 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredQuestions.map((question) => (
                  <tr
                    key={question._id}
                    className="border-b border-zinc-900/50 hover:bg-zinc-900/20 transition-colors group"
                  >
                    {/* Status cell */}
                    <td className="py-4 px-6">
                      <Code2 className="w-4 h-4 text-zinc-650 group-hover:text-zinc-400 transition" />
                    </td>

                    {/* Title & Slug cell */}
                    <td className="py-4 px-6 font-medium">
                      <Link
                        to={`/workspace/${question.slug}`}
                        className="text-zinc-250 hover:text-zinc-100 transition hover:underline"
                      >
                        {question.title}
                      </Link>
                    </td>

                    {/* Category cell */}
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase bg-zinc-900 text-zinc-450 border border-zinc-800 rounded-full">
                        {question.category}
                      </span>
                    </td>

                    {/* Difficulty cell */}
                    <td className="py-4 px-6 font-semibold text-sm">
                      <span
                        className={
                          question.difficulty === 'Easy'
                            ? 'text-emerald-400'
                            : question.difficulty === 'Medium'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }
                      >
                        {question.difficulty}
                      </span>
                    </td>

                    {/* Action cell */}
                    <td className="py-3 px-6 text-right">
                      <Link
                        to={`/workspace/${question.slug}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-850 hover:border-zinc-700 text-zinc-300 hover:text-white text-xs font-semibold rounded-lg transition active:scale-[0.98] cursor-pointer"
                      >
                        <span>Solve</span>
                        <Sparkles className="w-3 h-3 text-zinc-400" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* EMPTY STATE */
          <div className="text-center py-16 bg-zinc-900/10 border border-dashed border-zinc-900 rounded-3xl space-y-3">
            <AlertCircle className="w-10 h-10 text-zinc-700 mx-auto" />
            <h3 className="text-zinc-300 font-bold">No challenges match your search</h3>
            <p className="text-zinc-500 text-xs max-w-sm mx-auto">
              Try adjusting your difficulty selectors, choosing a different category, or updating your text search.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedDifficulty('All');
              }}
              className="mt-2 text-xs font-semibold text-zinc-300 hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
