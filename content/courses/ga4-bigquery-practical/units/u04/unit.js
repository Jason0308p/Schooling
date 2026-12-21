const md = file => new URL(file, import.meta.url).href;
export const unit = {
  id: 'gbqp-u04', title: '來源 × 裝置 mart', lessons: [
    { id: 'gbqp-u04-l01', title: '固定粒度建置 30 天多維 mart', minutes: 50,
      objectives: ['以三種固定粒度彙總日 × session source × device', '分辨 first-user 與受控 session-source 映射'], body: md('./l01.md'), exercises: [
      { id: 'gbqp.u04.l01.e01', type: 'mcq', title: '退款獨有維度', difficulty: 3,
        question: '退款日 social/tablet 沒有 session，該日仍有已匹配退款 4。哪個方法保留此列且不捏造轉換率？',
        options: ['以 session_daily 為主表 LEFT JOIN 並將 NULL rate 補 0', '用三個日表的維度鍵 UNION DISTINCT，再 LEFT JOIN；SAFE_DIVIDE 的分母 0 留 NULL', '把退款回填 purchase 日，避免出現負淨額', '以 first_user_source 取代 session_source'], answer: 1,
        explanation: '鍵集合保留 refund-only 列；分母 0 的 rate 未定義，且 first-user 來源不可代替受控 session 映射。這是方法題，非 SQL 自動驗證。' },
    ] },
    { id: 'gbqp-u04-l02', title: '固定粒度對帳與窗口裁切', minutes: 45,
      objectives: ['以 fact 對 mart 做跨維度不變量檢查', '標記 unmatched 與零分母及重算窗口'], body: md('./l02.md'), exercises: [
      { id: 'gbqp.u04.l02.e01', type: 'mcq', title: '選擇獨立對帳基準', difficulty: 3,
        question: 'mart gross 與 mart 自己按日加總一致，是否足以發布？',
        options: ['足夠，同一表聚合一致就能排除 fan-out', '足夠，只要總列數 30', '不夠；必須獨立從去重 purchase_fact 重新算 gross，另列 unmatched refund 與缺鍵事件', '只要 SUM(DISTINCT amount) 與 gross 相等即可'], answer: 2,
        explanation: '自我加總會保留共同錯誤；基準要使用原始固定粒度 fact，並隔離未匹配退款。MCQ 不批改可執行 SQL。' },
    ] },
  ],
};
