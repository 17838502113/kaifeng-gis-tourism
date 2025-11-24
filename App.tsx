import React, { useState, useMemo } from 'react';
import { 
  Map as MapIcon, 
  LayoutDashboard, 
  BrainCircuit, 
  BarChart3, 
  Menu,
  X,
  Globe,
  PlusCircle,
  MinusCircle,
  MapPin,
  Smile,
  BookOpen
} from 'lucide-react';
import MapBoard from './components/MapBoard';
import SmartPlanner from './components/SmartPlanner';
import AnalyticsView from './components/AnalyticsView';
import { MOCK_POIS } from './constants';
import { ViewMode, POI, Category } from './types';
import { analyzeCulturalInsight } from './services/geminiService';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewMode>(ViewMode.MAP);
  const [selectedPoi, setSelectedPoi] = useState<POI | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [culturalData, setCulturalData] = useState<string | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  
  // State for user-customized route points
  const [plannedPoiIds, setPlannedPoiIds] = useState<string[]>([]);

  const plannedPois = useMemo(() => 
    MOCK_POIS.filter(p => plannedPoiIds.includes(p.id)), 
  [plannedPoiIds]);

  const handlePoiSelect = async (poi: POI) => {
    setSelectedPoi(poi);
    setSidebarOpen(true);
    setActiveView(ViewMode.MAP);

    setLoadingData(true);
    setCulturalData(null);
    const insight = await analyzeCulturalInsight(poi.name);
    setCulturalData(insight);
    setLoadingData(false);
  };

  const togglePlannedPoi = (id: string) => {
    setPlannedPoiIds(prev => 
      prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]
    );
  };

  // Mock Image Service - Simulating CMS Assets
  const getPoiThumbnail = (poi: POI) => {
      // 使用 DiceBear 生成具有 RPG 风格的卡通头像，作为“景点拟人化”图标
      // 这是一个完全静态的算法生成服务，不涉及 AI 模型
      return `https://api.dicebear.com/9.x/adventurer/svg?seed=${poi.id}&backgroundColor=b6e3f4,c0aede,ffd5dc,ffdfbf&radius=10`;
      
      // 或者，如果您想要风景图（非 AI），可以使用 Unsplash Source（但 Unsplash 可能会慢）
      // return `https://source.unsplash.com/400x300/?kaifeng,${poi.category === Category.NATURE ? 'nature' : 'architecture'}&sig=${poi.id}`;
  };

  const NavItem = ({ mode, icon: Icon, label }: { mode: ViewMode, icon: any, label: string }) => (
    <button
      onClick={() => {
        setActiveView(mode);
        if (window.innerWidth < 1024) setSidebarOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group border-2 ${
        activeView === mode 
          ? 'bg-indigo-100 border-indigo-600 text-indigo-800 shadow-[4px_4px_0px_0px_rgba(79,70,229,1)] translate-x-[-2px] translate-y-[-2px]' 
          : 'border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      <Icon className={`w-5 h-5 ${activeView === mode ? 'text-indigo-800' : 'text-slate-400 group-hover:text-slate-600'}`} />
      <span className="font-bold">{label}</span>
    </button>
  );

  return (
    <div className="w-full h-screen bg-[#fcfbf9] flex overflow-hidden font-sans text-slate-800">
      
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 w-full h-16 bg-white border-b-2 border-slate-900 z-50 flex items-center justify-between px-4">
        <div className="flex items-center gap-2 font-black text-indigo-600">
            <Globe className="w-6 h-6" />
            <span>开封文旅 GIS</span>
        </div>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 text-slate-900">
            {sidebarOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed lg:static top-16 lg:top-0 left-0 h-[calc(100vh-64px)] lg:h-screen w-72 bg-white border-r-2 border-slate-900 z-40 transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        flex flex-col justify-between p-4
      `}>
        <div>
            <div className="hidden lg:flex items-center gap-3 font-black text-2xl text-indigo-600 mb-8 px-4 mt-4">
                <div className="w-10 h-10 bg-indigo-600 text-white rounded-lg flex items-center justify-center border-2 border-slate-900 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
                    <Globe className="w-6 h-6" />
                </div>
                <span className="tracking-tight text-slate-900">开封漫游</span>
            </div>

            <div className="space-y-3">
                <div className="px-4 mb-2 text-xs font-black text-slate-400 uppercase tracking-wider">核心功能</div>
                <NavItem mode={ViewMode.DASHBOARD} icon={LayoutDashboard} label="数据看板" />
                <NavItem mode={ViewMode.MAP} icon={MapIcon} label="探索地图" />
                <NavItem mode={ViewMode.ANALYTICS} icon={BarChart3} label="热力分析" />
                
                <div className="px-4 mb-2 mt-8 text-xs font-black text-slate-400 uppercase tracking-wider">高级功能</div>
                <NavItem mode={ViewMode.PLANNER} icon={BrainCircuit} label="智能规划" />
            </div>
        </div>

        {/* My Plan Summary in Sidebar */}
        <div className="mt-4 p-4 bg-yellow-50 rounded-2xl border-2 border-yellow-400 border-dashed">
            <h4 className="font-bold text-yellow-800 flex items-center gap-2 mb-2">
                <Smile className="w-4 h-4" /> 我的心愿单
            </h4>
            <div className="text-sm text-yellow-700 mb-2">
                已选 <b>{plannedPoiIds.length}</b> 个必去节点
            </div>
            <button 
                onClick={() => setActiveView(ViewMode.PLANNER)}
                className="w-full py-2 bg-yellow-400 hover:bg-yellow-500 border-2 border-slate-900 rounded-lg font-bold text-slate-900 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all text-xs"
            >
                启动规划算法 →
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-full overflow-hidden relative pt-16 lg:pt-0 flex flex-col bg-slate-50">
        
        {/* Desktop Header */}
        <header className="hidden lg:flex items-center justify-between px-8 py-5 bg-white border-b-2 border-slate-200 z-10">
            <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                    {activeView === ViewMode.DASHBOARD && '全域旅游资源监测看板'}
                    {activeView === ViewMode.MAP && '开封文化资源 GIS 地图'}
                    {activeView === ViewMode.ANALYTICS && '旅游热点空间聚类分析'}
                    {activeView === ViewMode.PLANNER && '智能路径优化系统'}
                </h1>
            </div>
            <div className="flex items-center gap-4">
                 <div className="px-4 py-1.5 bg-white border-2 border-slate-900 rounded-full shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs font-bold text-slate-700">数据库连接正常</span>
                 </div>
            </div>
        </header>

        {/* Dynamic Content */}
        <div className="flex-1 p-4 lg:p-6 overflow-hidden relative">
            {activeView === ViewMode.MAP && (
                <div className="flex h-full gap-6">
                    <div className="flex-1 h-full rounded-2xl overflow-hidden border-2 border-slate-900 shadow-[6px_6px_0px_0px_rgba(0,0,0,0.1)]">
                         <MapBoard 
                            pois={MOCK_POIS} 
                            onSelectPoi={handlePoiSelect} 
                            plannedPoiIds={plannedPoiIds}
                            onTogglePlan={togglePlannedPoi}
                        />
                    </div>

                    {/* Cartoon Style Detail Sidebar */}
                    {selectedPoi && (
                        <div className="w-96 h-full bg-white rounded-3xl border-4 border-slate-900 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)] flex flex-col animate-in slide-in-from-right-20 duration-300 z-20 absolute right-6 top-6 bottom-6 lg:static overflow-hidden">
                            
                            {/* Image Header with Cartoon Element */}
                            <div className="relative h-56 bg-[#f0f4f8] shrink-0 border-b-4 border-slate-900 flex items-center justify-center overflow-hidden">
                                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                                {/* Use standard mock image service */}
                                <img 
                                    src={getPoiThumbnail(selectedPoi)} 
                                    alt={selectedPoi.name} 
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                                <button 
                                    onClick={() => setSelectedPoi(null)}
                                    className="absolute top-3 right-3 bg-white text-slate-900 border-2 border-slate-900 p-1.5 rounded-full hover:bg-red-100 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-all z-10"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                                <div className="absolute bottom-3 left-4 right-4">
                                    <h2 className="text-2xl font-black text-white drop-shadow-md leading-none mb-2">{selectedPoi.name}</h2>
                                    <div className="bg-white border-2 border-slate-900 px-3 py-0.5 rounded-full inline-block shadow-[2px_2px_0px_0px_rgba(245,158,11,1)] rotate-1">
                                        <span className="text-xs font-black text-slate-900">
                                            {selectedPoi.category === 'Culture' ? '🏛️ 文化古迹' : 
                                            selectedPoi.category === 'Food' ? '🍜 特色美食' :
                                            selectedPoi.category === 'Nature' ? '🌳 自然风光' : '🌾 乡村旅游'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 flex-1 overflow-y-auto bg-white">
                                <p className="text-sm font-medium text-slate-600 leading-relaxed mb-6 bg-yellow-50 p-4 rounded-xl border-2 border-yellow-200 border-dashed relative">
                                    <span className="absolute -top-3 -left-2 text-2xl">❝</span>
                                    {selectedPoi.description}
                                    <span className="absolute -bottom-4 -right-1 text-2xl text-yellow-400">❞</span>
                                </p>

                                {/* Action Button */}
                                <button
                                    onClick={() => togglePlannedPoi(selectedPoi.id)}
                                    className={`w-full py-3 rounded-xl border-2 border-slate-900 font-bold mb-6 flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none ${
                                        plannedPoiIds.includes(selectedPoi.id)
                                        ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                                    }`}
                                >
                                    {plannedPoiIds.includes(selectedPoi.id) ? (
                                        <>
                                            <MinusCircle className="w-5 h-5" /> 移出优先级列表
                                        </>
                                    ) : (
                                        <>
                                            <PlusCircle className="w-5 h-5" /> 加入路径分析
                                        </>
                                    )}
                                </button>
                                
                                {/* Cultural Insight Box */}
                                <div className="bg-indigo-50 rounded-2xl border-2 border-indigo-900 p-4 relative overflow-visible mt-6">
                                    <div className="absolute -top-4 left-4 bg-indigo-600 text-white px-3 py-1 rounded-lg border-2 border-slate-900 text-xs font-bold shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] -rotate-2">
                                        📂 景点文化档案
                                    </div>
                                    <div className="mt-2 text-sm text-indigo-900 font-medium leading-relaxed">
                                        {loadingData ? (
                                            <div className="flex items-center gap-2 opacity-60">
                                                <BookOpen className="w-4 h-4 animate-pulse" />
                                                <span>正在检索本地数据库...</span>
                                            </div>
                                        ) : (
                                            culturalData || "点击地图点位，查看该节点的详细文化属性。"
                                        )}
                                    </div>
                                </div>

                                <div className="mt-6 flex gap-3">
                                    <div className="flex-1 bg-white p-3 rounded-xl border-2 border-slate-900 text-center shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)]">
                                        <div className="text-xs font-bold text-slate-400 uppercase mb-1">热度指数</div>
                                        <div className="text-lg font-black text-slate-800">{selectedPoi.popularity} <span className="text-xs text-slate-400">/100</span></div>
                                    </div>
                                    <div className="flex-1 bg-white p-3 rounded-xl border-2 border-slate-900 text-center shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)]">
                                        <div className="text-xs font-bold text-slate-400 uppercase mb-1">行政区划</div>
                                        <div className="flex items-center justify-center gap-1 text-sm font-bold text-slate-800">
                                            <MapPin className="w-3 h-3" />
                                            {selectedPoi.description.match(/\[(.*?)\]/)?.[1] || '开封'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {activeView === ViewMode.PLANNER && <SmartPlanner plannedPois={plannedPois} />}
            
            {activeView === ViewMode.ANALYTICS && <AnalyticsView pois={MOCK_POIS} />}

            {activeView === ViewMode.DASHBOARD && (
                 <div className="h-full overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        {[
                            { label: '入库文化资源', value: '1,248', sub: '本周新增 12', color: 'bg-blue-500' },
                            { label: '活跃规划路线', value: '24', sub: '每日实时优化', color: 'bg-green-500' },
                            { label: '数据空间精度', value: '99.8%', sub: 'GEE 校验通过', color: 'bg-purple-500' }
                        ].map((stat, i) => (
                            <div key={i} className="bg-white p-6 rounded-2xl border-2 border-slate-100 shadow-sm flex items-center gap-4">
                                <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center text-white shadow-lg opacity-90`}>
                                    <BarChart3 className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
                                    <h3 className="text-2xl font-bold text-slate-800">{stat.value}</h3>
                                    <p className="text-xs text-green-600 font-medium">{stat.sub}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="bg-white rounded-2xl border-2 border-slate-100 shadow-sm p-6">
                         <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-slate-800">系统消息通知</h3>
                            <button className="text-indigo-600 text-sm font-medium hover:underline">查看全部</button>
                         </div>
                         <div className="space-y-4">
                            {[
                                { title: '地图数据同步完成', time: '2 小时前', desc: '已成功同步 OpenStreetMap 路网与本地测绘数据。' },
                                { title: '线路算法优化', time: '5 小时前', desc: '基于 Dijkstra 算法调整了“宋都水系游”路网权重。' },
                                { title: '新增 POI 点位', time: '1 天前', desc: '人工录入: "陈家祠堂" 已加入乡村旅游数据库。' }
                            ].map((note, i) => (
                                <div key={i} className="flex gap-4 items-start p-3 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer">
                                    <div className="w-2 h-2 mt-2 rounded-full bg-indigo-500 shrink-0" />
                                    <div>
                                        <h4 className="text-sm font-bold text-slate-800">{note.title}</h4>
                                        <p className="text-sm text-slate-500">{note.desc}</p>
                                        <p className="text-xs text-slate-400 mt-1">{note.time}</p>
                                    </div>
                                </div>
                            ))}
                         </div>
                    </div>
                 </div>
            )}
        </div>
      </main>
    </div>
  );
};

export default App;