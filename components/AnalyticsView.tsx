import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { POI, Category } from '../types';

interface AnalyticsViewProps {
  pois: POI[];
}

const COLORS = ['#ef4444', '#22c55e', '#f59e0b', '#8b5cf6'];

const AnalyticsView: React.FC<AnalyticsViewProps> = ({ pois }) => {
  
  // Calculate category distribution
  const categoryData = Object.values(Category).map(cat => {
      let label: string = cat;
      if (cat === Category.CULTURE) label = '文化古迹';
      if (cat === Category.NATURE) label = '自然风光';
      if (cat === Category.FOOD) label = '特色美食';
      if (cat === Category.RURAL) label = '乡村旅游';
      return {
        name: label,
        value: pois.filter(p => p.category === cat).length
      }
  });

  // Simulate visitor popularity data
  const popularityData = pois
    .map(p => ({ name: p.name.split('·')[0].substring(0, 4), value: p.popularity })) // Truncate for chart
    .sort((a, b) => b.value - a.value);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full overflow-y-auto pb-6">
        
        {/* Card 1: Category Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-1">旅游资源类型分布</h3>
            <p className="text-sm text-gray-500 mb-6">基于 GIS 数据库的 POI 分类统计</p>
            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={categoryData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {categoryData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Card 2: Popularity Index */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-1">景点热度排行 Top</h3>
            <p className="text-sm text-gray-500 mb-6">基于历史客流与网络指数分析</p>
            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={popularityData}
                        layout="vertical"
                        margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" tick={{fontSize: 12}} width={80} />
                        <Tooltip 
                            cursor={{fill: 'transparent'}}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        />
                        <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Card 3: Seasonal Trend Simulation */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-1">客流趋势预测模型</h3>
            <p className="text-sm text-gray-500 mb-6">年度月份客流密度分析 (归一化数据)</p>
            <div className="h-[250px] w-full flex items-end justify-between gap-2 px-4">
                 {/* CSS-only simple chart for visual variety */}
                 {[40, 35, 45, 60, 80, 55, 40, 50, 95, 100, 70, 50].map((h, i) => (
                    <div key={i} className="w-full flex flex-col items-center gap-2 group">
                        <div 
                            className="w-full bg-indigo-100 rounded-t-md relative overflow-hidden transition-all hover:bg-indigo-200"
                            style={{ height: `${h * 2}px` }}
                        >
                             <div className="absolute bottom-0 w-full bg-indigo-500 transition-all duration-1000" style={{ height: `${h}%` }}></div>
                        </div>
                        <span className="text-xs text-gray-400">{i + 1}月</span>
                    </div>
                 ))}
            </div>
        </div>
    </div>
  );
};

export default AnalyticsView;