import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { VerbData } from './types';
import VerbCard from './components/VerbCard';

type FilterType = 'da' | 'du' | 'dio' | 'zaio' | 'all';

function App() {
  const [allVerbs, setAllVerbs] = useState<VerbData[]>([]);
  const [currentVerbs, setCurrentVerbs] = useState<VerbData[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [verbPool, setVerbPool] = useState<VerbData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // ✅ NUEVO: toggle Top 1000
  const [top1000Only, setTop1000Only] = useState(false);

  useEffect(() => {
    const loadVerbs = async () => {
      try {
        // ✅ IMPORTANTE para Vercel: ruta absoluta desde la raíz
        const response = await fetch('/verbs.json');
        const data = await response.json();
        const validData = data.filter((v: VerbData) => v.Aditza !== null);

        setAllVerbs(validData);

        const shuffled = shuffle([...validData]);
        setCurrentVerbs(shuffled.slice(0, 3));
        setVerbPool(shuffled.slice(3));
        setIsLoading(false);
      } catch (error) {
        console.error('Errorea datuak kargatzean:', error);
        setIsLoading(false);
      }
    };
    loadVerbs();
  }, []);

  const parsePercentage = (percentStr: string | null): number => {
    if (!percentStr) return 0;
    return parseFloat(percentStr.replace('%', ''));
  };

  const shuffle = (array: VerbData[]) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  // ✅ NUEVO: lista Top 1000 según "denera" (más usos)
  const top1000List = useMemo(() => {
    if (!allVerbs.length) return [];
    const sorted = [...allVerbs].sort((a, b) => (Number(b.denera) || 0) - (Number(a.denera) || 0));
    return sorted.slice(0, 1000);
  }, [allVerbs]);

  // ✅ Fuente real según toggle
  const sourceVerbs = useMemo(() => (top1000Only ? top1000List : allVerbs), [top1000Only, top1000List, allVerbs]);

  const getFilteredBaseList = useCallback(
    (filter: FilterType, sourceList: VerbData[]) => {
      if (filter === 'all') return [...sourceList];

      const key = `% ${filter}` as keyof VerbData;
      const threshold = filter === 'dio' || filter === 'zaio' ? 10 : 50;

      return sourceList.filter((verb) => {
        const val = verb[key];
        return typeof val === 'string' && parsePercentage(val) > threshold;
      });
    },
    []
  );

  const nextVerbs = useCallback(
    (filter: FilterType = activeFilter, reset: boolean = false) => {
      if (sourceVerbs.length === 0) return;

      let pool = reset ? [] : [...verbPool];
      const baseList = getFilteredBaseList(filter, sourceVerbs);

      if (reset || pool.length < 3 || filter !== activeFilter) {
        pool = shuffle(baseList);
      }

      const selected = pool.slice(0, 3);
      const remaining = pool.slice(3);

      setCurrentVerbs(selected);
      setVerbPool(remaining);
      setActiveFilter(filter);
      setSearchTerm('');
    },
    [activeFilter, verbPool, sourceVerbs, getFilteredBaseList]
  );

  const searchResults = useMemo(() => {
    if (!searchTerm.trim()) return null;
    return sourceVerbs
      .filter((v) => v.Aditza?.toLowerCase().includes(searchTerm.toLowerCase()))
      .slice(0, 12);
  }, [searchTerm, sourceVerbs]);

  const filterButtons = [
    { type: 'all' as FilterType, label: 'guztiak' },
    { type: 'da' as FilterType, label: 'da' },
    { type: 'du' as FilterType, label: 'du' },
    { type: 'dio' as FilterType, label: 'dio' },
    { type: 'zaio' as FilterType, label: 'zaio' }
  ];

  const displayedVerbs = searchTerm.trim() ? searchResults : currentVerbs;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="font-mono text-xs text-indigo-600 font-black tracking-widest uppercase">kargatzen...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-10 sm:pb-20 font-sans selection:bg-indigo-100 touch-pan-y">
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-100 py-3 sm:py-6 mb-6 sm:mb-12 shadow-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 flex flex-col gap-3 sm:gap-6">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-3 sm:gap-6">
            <div className="text-center lg:text-left">
              <h1 className="text-xl sm:text-4xl font-black text-slate-900 flex items-center justify-center lg:justify-start gap-2 lowercase tracking-tighter">
                <span className="text-red-500">euskal</span>
                <span className="text-green-500">aditzak</span>
              </h1>

              {/* ✅ NUEVO: indicador Top 1000 */}
              <p className="text-[10px] sm:text-xs text-slate-400 font-mono mt-1">
                {top1000Only ? 'Top 1000 aktibatuta' : 'Zerrenda osoa'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 w-full lg:w-auto">
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  placeholder="bilatu..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 sm:py-3.5 rounded-xl sm:rounded-2xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500 transition-all text-xs sm:text-sm"
                />
                <svg
                  className="absolute left-3 top-2.5 sm:top-4 h-4 w-4 text-slate-300"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              <button
                onClick={() => nextVerbs(activeFilter)}
                className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 sm:py-3.5 rounded-xl sm:rounded-2xl font-black transition-all shadow-lg active:scale-95 text-xs sm:text-sm"
              >
                aldatu aditzak
              </button>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-1.5 pt-1">
            {/* ✅ NUEVO: botón Top 1000 */}
            <button
              onClick={() => {
                const next = !top1000Only;
                setTop1000Only(next);
                // Resetea pool y cambia verbs inmediatamente al activar/desactivar
                // (usamos microtask para asegurar que el estado haya cambiado)
                setTimeout(() => nextVerbs(activeFilter, true), 0);
              }}
              className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all border-2 ${
                top1000Only
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white border-slate-100 text-slate-400'
              }`}
              title="Aukeratu 1000 erabilienak bakarrik"
            >
              top 1000
            </button>

            {filterButtons.map((btn) => (
              <button
                key={btn.type}
                onClick={() => nextVerbs(btn.type, true)}
                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all border-2 ${
                  activeFilter === btn.type && !searchTerm
                    ? `bg-indigo-600 border-indigo-600 text-white`
                    : 'bg-white border-slate-100 text-slate-400'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-10">
          {displayedVerbs?.map((verb, index) => (
            <VerbCard key={`${verb.Aditza}-${index}`} verb={verb} />
          ))}
        </div>

        {(!displayedVerbs || displayedVerbs.length === 0) && (
          <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-slate-100">
            <p className="text-slate-400 font-mono text-sm uppercase tracking-widest">ez dago emaitzarik</p>
          </div>
        )}

        <footer className="mt-12 text-center pb-6">
          <p className="text-[10px] text-slate-400 font-mono lowercase">
            offline modua gaituta • {verbPool.length} aditz gehiago
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;
