/**
 * 共用學習路徑與下一門課推薦規則。
 * 只處理課程順序與統計，不存取 DOM 或瀏覽器 API。
 */
export const LEARNING_PATHS = [
  {id:'ds-job-practical',title:'DS 模型交付路徑',audience:'已會Python、統計與SQL，準備DS/ML工作者',hours:'約 9 小時實作',outcome:'從as-of資料與防洩漏切分，到成本／review budget選型、一次性final與模型答辯。',courses:['statistics-foundations','statistics-methods','statistics-practice','ds-capstone']},
  {id:'da-job-practical',title:'DA 工作交付路徑',audience:'已會SQL與推論、準備分析工作或面試者',hours:'約 7 小時實作',outcome:'從六張原始表到品質稽核、SQL/Python、決策備忘錄與面試防守；三份不同資料。',courses:['statistics-foundations','statistics-methods','statistics-practice','da-capstone']},
  { id: 'statistics-practical', title: '統計實務與面試路徑', audience: '曾學過統計的分析者、產品／數據面試準備者', hours: '約 10 小時＋重算練習', outcome: '從抽樣推論、方法選擇到可信的實驗與決策；固定運算 lab 可直接改數據。', courses: ['statistics-foundations', 'statistics-methods', 'statistics-practice'], labHref: '#/statistics-lab' },
  { id: 'sql-analyst', title: 'SQL 分析師路徑', audience: 'Excel 使用者、數據分析初學者', hours: '約 20 小時', outcome: '從試算表思維走到能獨立完成 SQL 分析與面試題。', courses: ['excel-to-sql', 'sql-foundations', 'sql-interview'] },
  { id: 'marketing-data', title: '行銷數據路徑', audience: '行銷、Growth、電商營運', hours: '約 24 小時＋BigQuery 實作', outcome: '從 SQL、GA4 事件分析到原生匯出資料整理與可對帳指標表。', courses: ['sql-foundations', 'bigquery-ga4', 'ga4-bigquery-practical', 'looker-studio', 'growth-analytics'] },
  { id: 'product-pm', title: 'PM 產品路徑', audience: 'PM、產品營運、創業團隊', hours: '約 20 小時', outcome: '用數據做產品決策，並把需求寫成可執行的 PRD。', courses: ['pm-sql', 'growth-analytics', 'prd-writing', 'ai-workflow'] },
  { id: 'ai-productivity', title: 'AI 生產力路徑', audience: '行銷、PM、內容與知識工作者', hours: '約 9 小時', outcome: '建立可靠的 AI 工作流程，寫出可重複使用的 Prompt。', courses: ['ai-workflow', 'prompt-engineering'] },
  { id: 'coding-interview', title: '程式面試路徑', audience: '程式初學者、轉職與面試準備者', hours: '約 15 小時', outcome: '理解資料結構、辨識演算法模式、掌握物件導向設計原則，並用原創題練習表達解題過程。', courses: ['data-structures', 'algorithm-interview', 'coding-practice', 'oop-fundamentals'] },
];

export function recommendNextCourse(catalog, statsById, { afterCourseId = null, onlyUnstarted = false } = {}) {
  const available = new Map(catalog.filter(entry => entry.load).map(entry => [entry.id, entry]));
  const isEligible = (id) => {
    const stats = statsById.get(id);
    return stats?.pct < 100 && (!onlyUnstarted || stats.exSolved === 0);
  };

  if (afterCourseId) {
    for (const path of LEARNING_PATHS) {
      const index = path.courses.indexOf(afterCourseId);
      if (index < 0) continue;
      const nextId = path.courses.slice(index + 1).find(id => available.has(id) && isEligible(id));
      if (nextId) {
        return {
          entry: available.get(nextId),
          path,
          reason: `你已完成上一階段，接著沿著「${path.title}」學習。`,
        };
      }
    }
  }

  const candidates = LEARNING_PATHS.map((path, pathIndex) => {
    const ids = path.courses.filter(id => available.has(id));
    const nextIndex = ids.findIndex(id => isEligible(id));
    if (nextIndex < 0) return null;
    const nextId = ids[nextIndex];
    const nextStats = statsById.get(nextId);
    const completedBefore = ids.slice(0, nextIndex).filter(id => statsById.get(id)?.pct === 100).length;
    const score = completedBefore * 10 + (nextStats?.exSolved > 0 ? 5 : 0) - pathIndex;
    return { entry: available.get(nextId), path, score, nextStats };
  }).filter(Boolean).sort((a, b) => b.score - a.score);

  const recommendation = candidates[0];
  if (!recommendation) return null;
  return {
    entry: recommendation.entry,
    path: recommendation.path,
    reason: recommendation.nextStats?.exSolved > 0
      ? `繼續完成「${recommendation.path.title}」目前的課程。`
      : `依照「${recommendation.path.title}」的順序，這門最適合作為下一步。`,
  };
}
