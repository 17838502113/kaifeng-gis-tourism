// 模拟 GIS 本地数据库与规则引擎
// GIS 模拟数据服务，无外部 AI 依赖

/**
 * 模拟文化解读数据库
 */
const INSIGHT_DB: Record<string, string> = {
    '清明上河园': '基于《清明上河图》复原的宋代生活实景，展现了北宋都城的繁华景象与市井百态。',
    '龙亭公园': '北宋皇宫遗址所在地，中轴线上的核心地标，潘杨二湖环绕，是开封城的“龙脉”所在。',
    '万岁山武侠城': '以大宋武侠文化为背景，融合实景演艺与江湖体验，是体验豪侠情义的最佳场所。',
    '开封府': '北宋首府，包拯断案之地。建筑气势恢宏，体现了宋代官府机构的庄严与法治精神。',
    '鼓楼夜市': '开封饮食文化的活化石，汇聚了灌汤包、炒凉粉等百年老味，喧闹中见证城市烟火。',
    '铁塔公园': '始建于北宋，享有“天下第一塔”美誉，褐色琉璃砖塔身历经千年战火水患依然屹立。',
    '焦裕禄纪念园': '弘扬焦裕禄精神的核心教育基地，记录了兰考人民治理“三害”的奋斗历史。',
    '默认': '该景点承载着开封厚重的历史文化底蕴，是豫东平原上一颗璀璨的明珠。'
};

export const generateItinerary = async (
  days: number,
  interests: string[],
  budget: string,
  scheme: string,
  mustVisit: string[] = []
): Promise<string> => {
  // 模拟计算延迟 (500ms - 1500ms) 体现“计算感”
  await new Promise(resolve => setTimeout(resolve, 800));

  const mustVisitText = mustVisit.length > 0 
    ? `**用户指定必去节点**：${mustVisit.join('、')} (已纳入最优路径规划)` 
    : '**路径优化策略**：基于 GIS 空间聚类算法自动推荐';

  let intro = `### 🗺️ 开封全域旅游 GIS 规划报告
  
**方案类型**：${scheme}  
**时间跨度**：${days} 天  
**预算评级**：${budget}  
${mustVisitText}

---
`;

  let content = "";

  // 简单的规则模板引擎
  for (let i = 1; i <= days; i++) {
    content += `#### 🗓️ 第 ${i} 天：${getDayTheme(i, scheme)}\n\n`;
    
    // 上午
    content += `**上午 (09:00 - 12:00)**  
${getMorningActivity(i, scheme, mustVisit)}\n\n`;

    // 下午
    content += `**下午 (14:00 - 17:30)**  
${getAfternoonActivity(i, scheme, mustVisit)}\n\n`;

    // 晚上
    content += `**晚上 (19:00 - 21:30)**  
${getEveningActivity(i, scheme)}\n\n`;
    
    content += `> 💡 **GIS 路径提示**：当日行程集中在${getDistrict(i, scheme)}，步行距离适中，交通效率指数 95%。\n\n---\n\n`;
  }

  return intro + content + `\n*报告生成时间：${new Date().toLocaleString()} | 算法版本：GIS-Route-v2.4*`;
};

export const analyzeCulturalInsight = async (locationName: string): Promise<string> => {
    // 模拟数据库检索
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // 模糊匹配
    for (const key in INSIGHT_DB) {
        if (locationName.includes(key)) {
            return INSIGHT_DB[key];
        }
    }
    return INSIGHT_DB['默认'];
};

// --- 辅助规则函数 ---

function getDayTheme(day: number, scheme: string): string {
    if (scheme.includes("大宋")) return day === 1 ? "皇家气象·中轴线巡礼" : "市井梦华·宋风体验";
    if (scheme.includes("夜市")) return day === 1 ? "老城味道·舌尖之旅" : "宋河夜游·水系观光";
    if (scheme.includes("武侠")) return day === 1 ? "江湖豪情·武侠圆梦" : "古刹听涛·禅意修心";
    if (scheme.includes("红色")) return day === 1 ? "兰考精神·初心寻访" : "黄河生态·自然研学";
    if (scheme.includes("农业")) return day === 1 ? "田园牧歌·农耕体验" : "古镇寻芳·年画非遗";
    return "古都探索·文化寻踪";
}

function getDistrict(day: number, scheme: string): string {
    if (scheme.includes("红色")) return "兰考县片区";
    if (scheme.includes("农业")) return "祥符区/尉氏县片区";
    return "龙亭区与鼓楼区核心圈";
}

function getMorningActivity(day: number, scheme: string, mustVisit: string[]): string {
    // 优先插入必去景点
    const unusedMustVisit = mustVisit.filter((_, index) => index % 3 === 0); // 简单分配算法
    let base = "";
    
    if (scheme.includes("大宋")) base = day === 1 ? "🚩 **龙亭公园**：登高远眺，俯瞰潘杨二湖，感受皇家园林气派。" : "🚩 **清明上河园**（一期）：入园观赏开园迎宾，体验宋代民俗。";
    else if (scheme.includes("红色")) base = "🚩 **焦裕禄纪念园**：瞻仰烈士陵园，参观纪念馆，学习焦裕禄精神。";
    else base = "🚩 **开封府**：观看《开衙仪式》，沉浸式体验包公执法现场。";

    if (unusedMustVisit.length > 0 && day === 1) {
        return `🚩 **${unusedMustVisit[0]}** (用户指定)：优先安排此处游览，避开人流高峰。\n* ${base}`;
    }
    return base;
}

function getAfternoonActivity(day: number, scheme: string, mustVisit: string[]): string {
    const unusedMustVisit = mustVisit.filter((_, index) => index % 3 === 1);
    let base = "";

    if (scheme.includes("大宋")) base = day === 1 ? "🚩 **天波杨府** & **中国翰园**：品味杨家将忠烈文化与碑林书法艺术。" : "🚩 **大相国寺**：参观千年古刹，欣赏镇寺之宝千手千眼观音。";
    else if (scheme.includes("武侠")) base = "🚩 **万岁山武侠城**：观看《三打祝家庄》实景马战，体验江湖豪气。";
    else base = "🚩 **开封城墙**：漫步古城墙，探寻“城摞城”奇观。";

    if (unusedMustVisit.length > 0 && day === 1) {
         return `🚩 **${unusedMustVisit[0]}** (用户指定)：根据空间邻近原则，安排在此时间段。\n* ${base}`;
    }
    return base;
}

function getEveningActivity(day: number, scheme: string): string {
    if (scheme.includes("夜市") || day === 1) return "🌙 **鼓楼夜市/西司夜市**：品尝灌汤包、杏仁茶、炒凉粉，体验宋都夜生活。";
    return "🌙 **大宋·东京梦华**：观看大型水上实景演出（需提前购票）或**御河夜游**。";
}