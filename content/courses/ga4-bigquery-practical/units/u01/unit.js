const md = file => new URL(file, import.meta.url).href;
export const unit = {
  id: 'gbqp-u01', title: '需求契約與原始事件稽核', lessons: [
    { id: 'gbqp-u01-l01', title: '先定義報表粒度，再算購買率', minutes: 35,
      objectives: ['將含糊需求轉成可驗收口徑', '區分事件、交易與購買工作階段'], body: md('./l01.md'), exercises: [
      { id: 'gbqp.u01.l01.e01', type: 'mcq', title: '跨日歸屬', difficulty: 2,
        question: '同一 user_pseudo_id + ga_session_id 在兩個 UTC 日期都有事件。若報表是一列一個「工作階段開始日 × 來源 × 裝置」，應如何處理？',
        options: ['兩天各算一個 session', '以第一個觀察到的事件日歸屬一次，另外註記缺 session_start 時的限制', '以 purchase 日歸屬，沒有購買就刪除', '用 event_date 去重後再與 items JOIN'], answer: 1,
        explanation: '先固定 session key 與日期歸屬規則；第一觀察日只是當 session_start 缺失時可操作的代理，不等於真正開始時間。' },
    ] },
    { id: 'gbqp-u01-l02', title: '跨日稽核 event_params 與展開乘法', minutes: 55,
      objectives: ['檢查 NULL、重複參數與跨日 key', '用 GoogleSQL 保持一事件一列並辨認 fan-out'], body: md('./l02.md'), exercises: [
      { id: 'gbqp.u01.l02.e01', type: 'mcq', title: '重複訂單與 item', difficulty: 2,
        question: '兩筆 purchase event 共用 transaction_id，每筆各有兩件 item。以下哪個做法能防止交易營收重算？',
        options: ['先 UNNEST items 再 SUM(purchase_revenue)', '把 purchase event 次數當交易數', '先定義 transaction_id 去重規則，在 transaction 粒度求金額，item 另建明細', 'SUM(DISTINCT purchase_revenue)'], answer: 2,
        explanation: '同價不同訂單不能以 DISTINCT 金額去重；交易識別碼與事件重送需明確規則，items 必須在獨立粒度處理。' },
    ] },
  ],
};
