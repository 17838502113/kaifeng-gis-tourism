import React, { useState } from 'react';
import { Sparkles, Map, Clock, Wallet, Loader2, Route, Compass, Database } from 'lucide-react';
import { generateItinerary } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';
import { POI } from '../types';

interface SmartPlannerProps {
    plannedPois?: POI[];
}

const SmartPlanner: React.FC<SmartPlannerProps> = ({ plannedPois = [] }) => {
  const [days, setDays] = useState(1);
  const [budget, setBudget] = useState('中等');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [routeScheme, setRouteScheme] = useState('大宋梦华·历史穿越');
  const [itinerary, setItinerary] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const interests = ['历史古迹', '乡村慢游', '地道美食', '自然风光', '摄影打卡', '红色教育', '亲子研学'];
  
  const schemes = [
    { id: '大宋梦华·历史穿越', label: '大宋梦华·历史穿越', desc: '清明上河园、龙亭、开封府' },
    { id: '市井烟火·夜市寻味', label: '市井烟火·夜市寻味', desc: '鼓楼夜市、西司夜市、书店街' },
    { id: '江湖豪情·武侠文化', label: '江湖豪情·武侠文化', desc: '万岁山武侠城、大相国寺、繁塔' },
    { id: '红色研学·焦裕禄精神', label: '红色研学·焦裕禄精神', desc: '兰考焦裕禄纪念园、黄河湾' },
    { id: '休闲农业·乡村振兴', label: '休闲农业·乡村振兴', desc: '爱思嘉农旅、朱仙镇启封故园' },
  ];

  const toggleInterest = (interest: string) => {
    setSelectedInterests(prev => 
      prev.includes(interest) 
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handleGenerate = async () => {
    setLoading(true);
    setItinerary('');
    
    const finalInterests = selectedInterests.length > 0 ? selectedInterests : ['大众观光'];
    const mustVisitNames = plannedPois.map(p => p.name);
    
    const result = await generateItinerary(days, finalInterests, budget, routeScheme, mustVisitNames);
    
    setItinerary(result);
    setLoading(false);
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6 p-1">
      {/* Input Panel */}
      <div className="w-full lg:w-1/3 flex flex-col gap-6 h-full overflow-y-auto pb-6 custom-scrollbar">
        <div className="bg-white p-6 rounded-2xl border-2 border-slate-900 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)]">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-indigo-600 text-white rounded-lg border-2 border-slate-900 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                    <Route className="w-6 h-6" />
                </div>
                <div>
                    <h2 className="text-lg font-black text-slate-900">智能路径规划控制台</h2>
                    <p className="text-xs text-slate-500 font-medium">GIS Spatial Engine 2.0</p>
                </div>
            </div>

            {/* Must Visit Section */}
            {plannedPois.length > 0 && (
                <div className="mb-6 bg-yellow-50 p-4 rounded-xl border-2 border-yellow-400 border-dashed">
                    <label className="text-xs font-black text-yellow-800 mb-2 block uppercase tracking-wider">
                        📌 用户指定必去节点 ({plannedPois.length})
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {plannedPois.map(poi => (
                            <span key={poi.id} className="inline-flex items-center gap-1 px-2 py-1 bg-white border-2 border-yellow-500 text-yellow-900 text-xs font-bold rounded-md shadow-sm">
                                {poi.name}
                            </span>
                        ))}
                    </div>
                    <p className="text-[10px] text-yellow-700 mt-2 leading-tight">
                        * 算法将提高上述节点的权重与优先级
                    </p>
                </div>
            )}

            <div className="space-y-6">
                {/* Route Scheme */}
                <div>
                    <label className="text-sm font-black text-slate-700 mb-3 flex items-center gap-2">
                        <Route className="w-4 h-4 text-indigo-500" /> 空间布局方案
                    </label>
                    <div className="space-y-2">
                        {schemes.map((s) => (
                            <button
                                key={s.id}
                                onClick={() => setRouteScheme(s.id)}
                                className={`w-full text-left p-3 rounded-xl border-2 transition-all flex flex-col ${
                                    routeScheme === s.id 
                                    ? 'border-indigo-600 bg-indigo-50 shadow-[3px_3px_0px_0px_rgba(79,70,229,1)] translate-x-[-2px] translate-y-[-2px]' 
                                    : 'border-slate-100 hover:border-slate-300 hover:bg-slate-50 text-slate-600'
                                }`}
                            >
                                <span className={`text-sm font-bold ${routeScheme === s.id ? 'text-indigo-800' : 'text-slate-700'}`}>
                                    {s.label}
                                </span>
                                <span className="text-xs text-slate-400 mt-0.5 truncate w-full">{s.desc}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="border-t-2 border-slate-100 border-dashed my-2"></div>

                {/* Controls Grid */}
                <div className="grid grid-cols-1 gap-4">
                    <div>
                        <label className="text-sm font-black text-slate-700 mb-2 flex items-center gap-2">
                            <Clock className="w-4 h-4" /> 游玩天数
                        </label>
                        <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-200">
                            <input 
                                type="range" 
                                min="1" 
                                max="5" 
                                value={days} 
                                onChange={(e) => setDays(parseInt(e.target.value))}
                                className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                            />
                            <div className="w-12 h-8 flex items-center justify-center font-black text-indigo-600 bg-white rounded border border-indigo-100 shadow-sm">
                                {days}d
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-black text-slate-700 mb-2 flex items-center gap-2">
                            <Wallet className="w-4 h-4" /> 预算因子
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {['经济', '中等', '豪华'].map((b) => (
                                <button
                                    key={b}
                                    onClick={() => setBudget(b)}
                                    className={`text-xs font-bold py-2 px-1 rounded-lg border-2 transition-all ${
                                        budget === b 
                                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800' 
                                        : 'border-slate-100 text-slate-500 hover:bg-slate-50'
                                    }`}
                                >
                                    {b}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Interests */}
                <div>
                    <label className="text-sm font-black text-slate-700 mb-2 flex items-center gap-2">
                        <Compass className="w-4 h-4" /> 偏好权重
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {interests.map((interest) => (
                            <button
                                key={interest}
                                onClick={() => toggleInterest(interest)}
                                className={`text-xs font-bold py-1.5 px-3 rounded-full transition-all border-2 ${
                                    selectedInterests.includes(interest)
                                    ? 'bg-slate-800 text-white border-slate-800'
                                    : 'bg-white text-slate-500 border-slate-200 hover:border-slate-400'
                                }`}
                            >
                                {interest}
                            </button>
                        ))}
                    </div>
                </div>

                <button
                    onClick={handleGenerate}
                    disabled={loading}
                    className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 text-white font-black text-lg transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] border-2 border-black mt-4 ${
                        loading
                        ? 'bg-slate-400 cursor-not-allowed border-slate-500 shadow-none translate-x-[2px] translate-y-[2px]'
                        : 'bg-indigo-600 hover:bg-indigo-500 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none'
                    }`}
                >
                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Map className="w-6 h-6" />}
                    {loading ? '正在进行空间拓扑分析...' : '生成路径分析报告'}
                </button>
            </div>
        </div>
      </div>

      {/* Result Panel */}
      <div className="w-full lg:w-2/3 bg-white rounded-2xl border-2 border-slate-900 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)] flex flex-col overflow-hidden h-[600px] lg:h-auto relative">
        <div className="p-4 border-b-2 border-slate-100 bg-slate-50 flex justify-between items-center">
            <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-400 border border-slate-900"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400 border border-slate-900"></div>
                <div className="w-3 h-3 rounded-full bg-green-400 border border-slate-900"></div>
                <span className="ml-2 text-xs font-mono text-slate-400">GIS-ROUTE-OUTPUT-V2</span>
            </div>
            {itinerary && !loading && (
                <span className="text-xs bg-green-100 text-green-800 border border-green-200 px-3 py-1 rounded-full font-bold flex items-center gap-1">
                    <Database className="w-3 h-3" /> 规划完成
                </span>
            )}
        </div>
        
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-white">
            {loading ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-6">
                    <div className="relative">
                        <div className="w-20 h-20 border-8 border-slate-100 border-t-indigo-600 rounded-full animate-spin"></div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                            <Map className="w-8 h-8 text-indigo-600" />
                        </div>
                    </div>
                    <p className="animate-pulse font-bold text-slate-500 text-lg">正在构建时空旅行拓扑图...</p>
                </div>
            ) : itinerary ? (
                <div className="prose prose-slate max-w-none prose-headings:font-black prose-headings:text-indigo-900 prose-p:text-slate-600 prose-li:text-slate-600 prose-strong:text-indigo-700 prose-strong:font-bold">
                    <ReactMarkdown>{itinerary}</ReactMarkdown>
                </div>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-6 text-center px-10">
                    <div className="w-24 h-24 bg-slate-50 rounded-3xl flex items-center justify-center mb-2 rotate-6 border-4 border-slate-100">
                        <Map className="w-12 h-12 text-slate-300" />
                    </div>
                    <div>
                        <h4 className="text-xl font-black text-slate-700 mb-2">待机状态</h4>
                        <p className="max-w-xs text-slate-400 font-medium">配置左侧 GIS 参数，或选择地图点位，系统将计算最佳时空路径。</p>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default SmartPlanner;