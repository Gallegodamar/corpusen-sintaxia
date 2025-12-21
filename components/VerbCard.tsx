import React, { useState } from 'react';
import { VerbData } from '../types';

interface VerbCardProps {
  verb: VerbData;
}

const VerbCard: React.FC<VerbCardProps> = ({ verb }) => {
  const verbName = verb.Aditza?.toLowerCase() || '';
  const dictionaryUrl = `https://hiztegiak.elhuyar.eus/eu_es/${encodeURIComponent(verbName)}`;

  // ✅ NUEVO: ejemplo generado
  const [example, setExample] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string>('');

  const generateExample = async () => {
    if (!verbName) return;
    setIsGenerating(true);
    setGenError('');

    try {
      const res = await fetch('/api/example', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verb: verbName }),
      });

      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        throw new Error(`API ${res.status}: ${txt || 'unknown error'}`);
      }

      const data = await res.json();
      setExample(data.example || '');
    } catch (e: any) {
      console.error(e);
      setGenError('Ezin izan da esaldia sortu. Saiatu berriro.');
    } finally {
      setIsGenerating(false);
    }
  };

  const stats = [
    { label: 'DA (Intrans.)', count: verb.da, percent: verb["% da"], color: 'bg-blue-50 text-blue-700 border-blue-100' },
    { label: 'DU (Trans.)', count: verb.du, percent: verb["% du"], color: 'bg-green-50 text-green-700 border-green-100' },
    { label: 'DIO (Dab. Trans.)', count: verb.dio, percent: verb["% dio"], color: 'bg-purple-50 text-purple-700 border-purple-100' },
    { label: 'ZAIO (Dab. Intrans.)', count: verb.zaio, percent: verb["% zaio"], color: 'bg-amber-50 text-amber-700 border-amber-100' },
  ];

  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-200/60 overflow-hidden transform transition-all hover:scale-[1.02] flex flex-col border border-slate-100">
      <div className="bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-700 p-5 sm:p-8 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_50%_-20%,#ffffff,transparent)]"></div>
        <h2 className="text-2xl sm:text-4xl font-mono font-black text-white tracking-tighter lowercase drop-shadow-sm relative z-10">
          {verbName}
        </h2>
        <div className="flex items-center justify-center gap-2 sm:gap-3 mt-2 sm:mt-3 relative z-10">
          <div className="flex gap-1">
            <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-red-400"></span>
            <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-white/80"></span>
            <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-green-400"></span>
          </div>
          <p className="text-indigo-100 text-[10px] sm:text-xs font-bold tracking-wide uppercase">
            {verb.denera?.toLocaleString()} erabilera
          </p>
        </div>
      </div>

      <div className="p-4 sm:p-6 flex-1 bg-white">
  <div className="grid grid-cols-2 gap-2 sm:gap-3">
    {stats.map((stat, idx) => (
      <div
        key={idx}
        className={`px-3 py-2 sm:px-3 sm:py-2.5 rounded-xl border ${stat.color} flex flex-col transition-all`}
      >
        <div className="flex items-center justify-between mb-0.5 leading-none">
          <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider opacity-80">
            {stat.label}
          </span>
          <span className="text-[12px] sm:text-sm font-black tabular-nums">
            {stat.percent}
          </span>
        </div>

        <div className="w-full bg-white/60 h-1 sm:h-1.5 rounded-full overflow-hidden border border-black/5">
          <div
            className="h-full bg-current transition-all duration-1000 ease-out"
            style={{ width: stat.percent || '0%' }}
          />
        </div>
      </div>
    ))}
  </div>

        {/* ✅ Diccionario: misma pestaña siempre */}
        <a
          href={dictionaryUrl}
          target="elhuyarDict"
          rel="noopener noreferrer"
          className="mt-4 sm:mt-6 flex items-center justify-center gap-2 w-full py-2.5 sm:py-3.5 px-4 rounded-xl sm:rounded-2xl bg-slate-50 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-all group font-black text-[10px] sm:text-xs uppercase tracking-widest border border-indigo-100/50"
        >
          <span>hiztegian ikusi</span>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>

        {/* ✅ NUEVO: generar ejemplo con ChatGPT */}
        <button
          onClick={generateExample}
          disabled={isGenerating}
          className="flex items-center justify-center gap-2 w-full py-2.5 sm:py-3.5 px-4 rounded-xl sm:rounded-2xl bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white transition-all font-black text-[10px] sm:text-xs uppercase tracking-widest border border-emerald-100/50 disabled:opacity-60"
        >
          {isGenerating ? 'sortzen...' : 'esaldi bat sortu'}
        </button>

        {genError && (
          <div className="p-3 rounded-xl border border-rose-100 bg-rose-50 text-rose-700 text-xs font-mono">
            {genError}
          </div>
        )}

        {example && (
          <div className="p-3 rounded-xl border border-slate-100 bg-slate-50 text-slate-700 text-xs sm:text-sm">
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400 mb-1">adibidea</p>
            <p className="font-semibold">{example}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerbCard;
