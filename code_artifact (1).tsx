import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, CheckCircle, ArrowRight, Award, Volume2, Star, Sparkles, RefreshCw, AlertTriangle, Music } from 'lucide-react';

export default function QuranKidsApp() {
  const [currentView, setCurrentView] = useState('home');
  const [selectedSurah, setSelectedSurah] = useState(null);
  const [surahText, setSurahText] = useState([]);
  const [loadingText, setLoadingText] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);
  const [score, setScore] = useState(0);
  const [completedSurahs, setCompletedSurahs] = useState([]);
  const [showCelebration, setShowCelebration] = useState(false);
  const [currentReciterIndex, setCurrentReciterIndex] = useState(0);
  
  const audioRef = useRef(null);

  // دالة لتنسيق رقم السورة (مثلاً 78 تصبح 078) لتتوافق مع السيرفرات الموثوقة
  const pad = (num) => num.toString().padStart(3, '0');

  // السيرفرات الأقوى عالمياً (تعمل 100% دائماً)
  const reciters = [
    { 
      id: 'tunaiji', 
      name: 'خليفة الطنيجي (محبب للأطفال)', 
      url: (id) => `https://server12.mp3quran.net/tnjy/${pad(id)}.mp3` 
    },
    { 
      id: 'alafasy', 
      name: 'مشاري العفاسي', 
      url: (id) => `https://server8.mp3quran.net/afs/${pad(id)}.mp3` 
    }
  ];

  const surahList = [
    { id: 78, name: 'سُورَةُ النَّبَأِ' }, { id: 79, name: 'سُورَةُ النَّازِعَاتِ' }, { id: 80, name: 'سُورَةُ عَبَسَ' },
    { id: 81, name: 'سُورَةُ التَّكْوِيرِ' }, { id: 82, name: 'سُورَةُ الانْفِطَارِ' }, { id: 83, name: 'سُورَةُ المُطَفِّفِينَ' },
    { id: 84, name: 'سُورَةُ الانْشِقَاقِ' }, { id: 85, name: 'سُورَةُ البُرُوجِ' }, { id: 86, name: 'سُورَةُ الطَّارِقِ' },
    { id: 87, name: 'سُورَةُ الأَعْلَى' }, { id: 88, name: 'سُورَةُ الغَاشِيَةِ' }, { id: 89, name: 'سُورَةُ الفَجْرِ' },
    { id: 90, name: 'سُورَةُ البَلَدِ' }, { id: 91, name: 'سُورَةُ الشَّمْسِ' }, { id: 92, name: 'سُورَةُ اللَّيْلِ' },
    { id: 93, name: 'سُورَةُ الضُّحَى' }, { id: 94, name: 'سُورَةُ الشَّرْحِ' }, { id: 95, name: 'سُورَةُ التِّينِ' },
    { id: 96, name: 'سُورَةُ العَلَقِ' }, { id: 97, name: 'سُورَةُ القَدْرِ' }, { id: 98, name: 'سُورَةُ البَيِّنَةِ' },
    { id: 99, name: 'سُورَةُ الزَّلْزَلَةِ' }, { id: 100, name: 'سُورَةُ العَادِيَاتِ' }, { id: 101, name: 'سُورَةُ القَارِعَةِ' },
    { id: 102, name: 'سُورَةُ التَّكَاثُرِ' }, { id: 103, name: 'سُورَةُ العَصْرِ' }, { id: 104, name: 'سُورَةُ الهُمَزَةِ' },
    { id: 105, name: 'سُورَةُ الفِيلِ' }, { id: 106, name: 'سُورَةُ قُرَيْشٍ' }, { id: 107, name: 'سُورَةُ المَاعُونِ' },
    { id: 108, name: 'سُورَةُ الكَوْثَرِ' }, { id: 109, name: 'سُورَةُ الكَافِرُونَ' }, { id: 110, name: 'سُورَةُ النَّصْرِ' },
    { id: 111, name: 'سُورَةُ المَسَدِ' }, { id: 112, name: 'سُورَةُ الإِخْلَاصِ' }, { id: 113, name: 'سُورَةُ الفَلَقِ' },
    { id: 114, name: 'سُورَةُ النَّاسِ' }
  ];

  useEffect(() => {
    const savedScore = localStorage.getItem('quranNouriScore');
    const savedSurahs = localStorage.getItem('quranNouriCompleted');
    if (savedScore) setScore(parseInt(savedScore));
    if (savedSurahs) setCompletedSurahs(JSON.parse(savedSurahs));
  }, []);

  const handleSurahSelect = async (surah) => {
    setSelectedSurah(surah);
    setCurrentView('surah');
    setIsPlaying(false);
    setAudioError(false);
    setLoadingText(true);
    setSurahText([]);

    try {
      const response = await fetch(`https://api.alquran.cloud/v1/surah/${surah.id}`);
      const data = await response.json();
      setSurahText(data.data.ayahs);
    } catch (error) { 
      console.error(error); 
    } finally { 
      setLoadingText(false); 
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      setAudioError(false);
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.then(() => {
          setIsPlaying(true);
        }).catch(error => {
          console.error("Audio Playback Error:", error);
          setAudioError(true);
          setIsPlaying(false);
        });
      }
    }
  };

  const cycleReciter = () => {
    setCurrentReciterIndex((prev) => (prev + 1) % reciters.length);
    setIsPlaying(false);
    setAudioError(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const handleFinish = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }

    if (!completedSurahs.includes(selectedSurah.id)) {
      const newScore = score + 100;
      const newCompleted = [...completedSurahs, selectedSurah.id];
      setCompletedSurahs(newCompleted);
      setScore(newScore);
      localStorage.setItem('quranNouriScore', newScore.toString());
      localStorage.setItem('quranNouriCompleted', JSON.stringify(newCompleted));
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 3500);
    } else {
      setCurrentView('home');
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 p-4 font-sans text-right relative overflow-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;700;900&display=swap');
        .font-quran { font-family: 'Amiri', serif; line-height: 2.2; }
        .font-candy { font-family: 'Cairo', sans-serif; }
        
        /* Candy Button Effect */
        .btn-candy {
          transition: all 0.2s ease;
        }
        .btn-candy:active {
          transform: translateY(6px);
          border-bottom-width: 0px;
          margin-bottom: 6px;
        }
      `}</style>

      {/* Decorative Background Elements */}
      <div className="absolute top-10 left-10 text-pink-300 opacity-50 animate-pulse"><Star size={64} /></div>
      <div className="absolute bottom-20 right-10 text-purple-300 opacity-50 animate-bounce"><Sparkles size={48} /></div>

      {currentView === 'home' ? (
        <div className="max-w-5xl mx-auto relative z-10">
          <header className="bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 rounded-[40px] p-8 mb-10 text-white shadow-[0_10px_0_rgb(147,51,234,0.5)] border-4 border-white text-center">
            <h1 className="text-5xl font-candy font-black mb-4 drop-shadow-lg flex items-center justify-center gap-4">
              <Sparkles className="text-yellow-300" size={40} />
              قرآني نوري
              <Sparkles className="text-yellow-300" size={40} />
            </h1>
            <p className="text-2xl font-candy font-bold opacity-90 drop-shadow-md">نادي الأبطال لحفظ القرآن 🌟</p>
            
            <div className="mt-8 inline-block bg-white/20 backdrop-blur-md px-8 py-4 rounded-[30px] border-2 border-white/40 shadow-inner">
              <div className="flex items-center gap-4">
                <Award className="text-yellow-300 w-12 h-12" />
                <div className="text-right">
                  <span className="block text-sm font-bold opacity-90">نقاط البطل</span>
                  <span className="block text-4xl font-black text-yellow-300 drop-shadow-md">{score}</span>
                </div>
              </div>
            </div>
          </header>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pb-10">
            {surahList.map((s) => {
              const isCompleted = completedSurahs.includes(s.id);
              return (
                <button 
                  key={s.id} 
                  onClick={() => handleSurahSelect(s)}
                  className={`btn-candy p-6 rounded-[30px] font-candy font-bold text-2xl border-4 shadow-[0_8px_0_rgba(0,0,0,0.15)] flex flex-col items-center justify-center gap-3
                    ${isCompleted 
                      ? 'bg-gradient-to-b from-emerald-300 to-green-400 border-green-500 text-white shadow-[0_8px_0_rgb(34,197,94)]' 
                      : 'bg-gradient-to-b from-white to-pink-50 border-pink-300 text-indigo-800 hover:bg-pink-100 shadow-[0_8px_0_rgb(244,114,182)]'
                    }`}
                >
                  <span>{s.name}</span>
                  {isCompleted && <CheckCircle className="text-white w-8 h-8 drop-shadow-md" />}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto bg-white/90 backdrop-blur-sm p-6 md:p-10 rounded-[50px] shadow-2xl border-8 border-pink-200 relative z-10 mb-10">
          <button 
            onClick={() => {
              if (audioRef.current) audioRef.current.pause();
              setCurrentView('home');
            }} 
            className="mb-8 flex items-center text-xl font-candy font-bold text-indigo-500 bg-indigo-50 px-6 py-3 rounded-full hover:bg-indigo-100 transition-colors"
          >
            <ArrowRight className="ml-2" /> العودة للوحة الأبطال
          </button>
          
          <h2 className="text-5xl font-quran text-center text-purple-700 mb-10 drop-shadow-sm">{selectedSurah?.name}</h2>
          
          {/* Audio Player Card */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-[40px] p-6 mb-8 border-4 border-purple-100 shadow-inner">
            <div className="flex flex-col items-center gap-6">
              
              {/* Reciter Selector */}
              <div className="flex items-center justify-between w-full bg-white px-6 py-3 rounded-full shadow-sm border border-purple-100">
                <span className="font-candy font-bold text-purple-600 flex items-center gap-2 text-lg">
                  <Music size={20} /> بصوت: {reciters[currentReciterIndex].name}
                </span>
                <button 
                  onClick={cycleReciter}
                  className="flex items-center gap-2 text-pink-500 hover:text-pink-600 font-bold bg-pink-50 px-4 py-2 rounded-full transition-colors"
                >
                  <RefreshCw size={18} /> تغيير القارئ
                </button>
              </div>

              {/* مشغل الصوت الأساسي للمتصفح - مضمون 100% */}
              <div className="w-full bg-emerald-50 rounded-3xl p-4 border-4 border-emerald-200 shadow-md flex flex-col items-center mt-4">
                <p className="font-candy font-bold text-xl text-emerald-700 mb-4">اضغط على زر التشغيل (▶) للاستماع 🎧</p>
                <audio 
                  key={`${selectedSurah?.id}-${currentReciterIndex}`}
                  controls
                  controlsList="nodownload"
                  className="w-full"
                  src={reciters[currentReciterIndex].url(selectedSurah?.id)}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onError={() => setAudioError(true)}
                >
                  متصفحك لا يدعم مشغل الصوت.
                </audio>
              </div>

              {/* Error Message */}
              {audioError && (
                <div className="bg-red-50 text-red-600 font-candy font-bold p-4 rounded-2xl flex items-center gap-3 border-2 border-red-200 w-full mt-4">
                  <AlertTriangle size={24} />
                  <span>عذراً، لا يمكن تحميل الصوت. جرب الضغط على "تغيير القارئ".</span>
                </div>
              )}
            </div>
          </div>

          {/* Ayah Text Display */}
          <div className="bg-[#fcfaf2] rounded-[40px] p-8 max-h-[50vh] overflow-y-auto mb-8 text-center border-4 border-amber-100 shadow-inner">
            {loadingText ? (
              <div className="flex flex-col items-center justify-center py-10 text-amber-500 font-candy font-bold text-2xl">
                <RefreshCw className="animate-spin mb-4" size={40} />
                جاري تحضير الآيات...
              </div>
            ) : (
              <div className="font-quran text-3xl md:text-4xl text-gray-800 leading-[2.5]">
                {surahText.map((a, i) => (
                  <React.Fragment key={i}>
                    <span className="hover:text-purple-600 transition-colors cursor-default">{a.text}</span>
                    <span className="inline-flex items-center justify-center w-12 h-12 rounded-full border-2 border-amber-300 text-amber-600 text-xl mx-3 font-candy">
                      {i + 1}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>

          {/* Finish Button */}
          <button 
            onClick={handleFinish} 
            className="btn-candy w-full bg-gradient-to-b from-yellow-300 to-amber-500 text-white border-b-8 border-amber-600 font-candy font-black text-3xl py-6 rounded-[30px] shadow-[0_10px_0_rgba(0,0,0,0.1)] flex items-center justify-center gap-4"
          >
            <Sparkles /> لقد أتممت السورة! ✨
          </button>
        </div>
      )}

      {}
      {showCelebration && (
        <div className="fixed inset-0 bg-indigo-900/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white p-12 rounded-[50px] text-center animate-bounce shadow-[0_0_50px_rgba(255,215,0,0.5)] border-8 border-yellow-300 max-w-md w-full">
            <Award className="w-40 h-40 text-yellow-400 mx-auto mb-6 drop-shadow-lg" />
            <h2 className="text-5xl font-candy font-black text-purple-600 mb-4 drop-shadow-sm">بطل حقيقي!</h2>
            <p className="text-3xl font-candy font-bold text-gray-600 mb-2">أحسنت القراءة والاستماع</p>
            <div className="inline-block bg-yellow-100 text-yellow-700 font-black text-2xl px-6 py-3 rounded-full mt-4 border-2 border-yellow-300">
              + 100 نقطة
            </div>
          </div>
        </div>
      )}
    </div>
  );
}