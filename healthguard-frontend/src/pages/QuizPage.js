import React, { useEffect, useState, useRef } from 'react';
import { quizAPI } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export default function QuizPage() {
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentQ, setCurrentQ] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    quizAPI.getToday()
      .then(r => { setQuiz(r.data); startTimer(); })
      .catch(() => toast.error('No quiz available today'))
      .finally(() => setLoading(false));
    return () => clearInterval(timerRef.current);
  }, []);

  const startTimer = () => {
    setTimeLeft(60);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(timerRef.current); return 0; }
        return t - 1;
      });
    }, 1000);
  };

  const selectAnswer = (questionId, option) => {
    setAnswers(a => ({ ...a, [questionId]: option }));
  };

  const nextQuestion = () => {
    if (currentQ < quiz.questions.length - 1) {
      setCurrentQ(q => q + 1);
      startTimer();
    }
  };

  const handleSubmit = async () => {
    clearInterval(timerRef.current);
    setSubmitting(true);
    try {
      const payload = {
        quizId: quiz.quizId,
        answers: Object.entries(answers).map(([questionId, selectedOption]) => ({ questionId, selectedOption }))
      };
      const { data } = await quizAPI.submit(payload);
      setResult(data);
      toast.success(`Quiz complete! +${data.xpEarned} XP 🎉`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-4xl animate-spin">❓</div>
  );

  if (!quiz) return (
    <div className="text-center py-20">
      <div className="text-6xl mb-4">📅</div>
      <h2 className="text-xl font-bold text-slate-700">No Quiz Today</h2>
      <p className="text-slate-500 mt-2">Check back tomorrow for a new health quiz!</p>
    </div>
  );

  if (result) {
    const pct = Math.round((result.score / result.totalQuestions) * 100);
    return (
      <div className="max-w-md mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-xl border border-slate-100 p-8 text-center"
        >
          <div className="text-6xl mb-4">{pct === 100 ? '🏆' : pct >= 70 ? '🌟' : '📚'}</div>
          <h2 className="text-2xl font-bold text-slate-800 mb-1">Quiz Complete!</h2>
          <p className="text-slate-500 mb-6">
            {result.score} / {result.totalQuestions} correct
          </p>

          {/* Score ring */}
          <div className="relative w-32 h-32 mx-auto mb-6">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="#e2e8f0" strokeWidth="10" />
              <motion.circle cx="50" cy="50" r="40" fill="none"
                stroke={pct === 100 ? '#16a34a' : pct >= 70 ? '#1d4ed8' : '#d97706'}
                strokeWidth="10" strokeLinecap="round"
                initial={{ strokeDasharray: '0 251.2' }}
                animate={{ strokeDasharray: `${(pct / 100) * 251.2} 251.2` }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-slate-800">{pct}%</span>
            </div>
          </div>

          <motion.div
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5, type: 'spring' }}
            className="inline-block bg-gradient-to-r from-blue-600 to-green-600 text-white px-6 py-3 rounded-xl font-bold text-xl mb-4"
          >
            +{result.xpEarned} XP 🎉
          </motion.div>

          {result.perfect && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
              className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-yellow-700 font-semibold text-sm">
              🏆 Perfect Score! Bonus +10 XP awarded!
            </motion.div>
          )}
          {result.badgeUnlocked && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}
              className="mt-3 bg-blue-50 border border-blue-200 rounded-xl p-3 text-blue-700 font-semibold text-sm">
              🏅 New Badge: {result.badgeUnlocked}
            </motion.div>
          )}
        </motion.div>
      </div>
    );
  }

  const q = quiz.questions[currentQ];
  const answered = Object.keys(answers).length;
  const isLast = currentQ === quiz.questions.length - 1;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">📚 Daily Health Quiz</h1>
        <p className="text-slate-500 text-sm">Complete the quiz to earn <strong>+20 XP</strong></p>
      </div>

      {/* Progress */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-600">
            Question {currentQ + 1} of {quiz.questions.length}
          </span>
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold
            ${timeLeft > 20 ? 'bg-green-100 text-green-700' : timeLeft > 10 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700 animate-pulse'}`}>
            ⏱ {timeLeft}s
          </div>
        </div>
        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full transition-all"
            style={{ width: `${((currentQ + 1) / quiz.questions.length) * 100}%` }} />
        </div>
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div key={currentQ}
          initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
          className="bg-white rounded-xl shadow-sm border border-slate-100 p-6"
        >
          <p className="text-slate-800 font-semibold text-base mb-5 leading-relaxed">
            {currentQ + 1}. {q.question}
          </p>

          <div className="space-y-3">
            {q.options.map((opt, i) => {
              const selected = answers[q.questionId] === opt;
              return (
                <motion.button key={i} type="button"
                  whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                  onClick={() => selectAnswer(q.questionId, opt)}
                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                    selected
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full mr-3 text-xs font-bold
                    ${selected ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  {opt}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex gap-3">
        {!isLast ? (
          <motion.button onClick={nextQuestion} disabled={!answers[q.questionId]}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next Question →
          </motion.button>
        ) : (
          <motion.button onClick={handleSubmit}
            disabled={submitting || answered === 0}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="flex-1 bg-gradient-to-r from-blue-600 to-green-600 text-white py-3 rounded-xl font-semibold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? <><span className="animate-spin">⏳</span> Submitting...</> : `✅ Submit Quiz (${answered}/${quiz.questions.length} answered)`}
          </motion.button>
        )}
      </div>
    </div>
  );
}
