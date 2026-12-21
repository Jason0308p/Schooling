const md = file => new URL(file, import.meta.url).href;
export const unit = {
  id: 'gbqp-u06', title: '全新資料獨立挑戰', lessons: [
    { id: 'gbqp-u06-l01', title: '新窗口的獨立交付', minutes: 90,
      objectives: ['從未見過的 nested fixture 自行交付 SQL、QA 與決策 memo', '辨識 grain、跨午夜、晚到與退款窗口的取捨'],
      body: md('./l01.md'), exercises: [
        { id: 'gbqp.u06.l01.e01', type: 'mcq', title: '退款維度與日期', difficulty: 3,
          question: '交易 session 在 04-01，第一筆部分退款在 04-03，第二筆在 05-05；日報應如何呈現？',
          options: ['把兩筆退款都扣在 04-01', '在各退款事件日、原交易的 session source/device 維度分別扣款', '依到達日扣款並用 first-user source', '只保留最新一次退款'], answer: 1,
          explanation: '退款保持事件粒度與退款事件日，維度沿用交易 session；不能以到達日或 first-user 來源替代。MCQ 不批改 SQL。' },
      ] },
    { id: 'gbqp-u06-l02', title: '作答後對帳與人工簽收', minutes: 35,
      objectives: ['核對獨立 fact、報表及改窗口差額', '以人工 rubric 判定能否交付'],
      body: md('./l02.md'), exercises: [
        { id: 'gbqp.u06.l02.e01', type: 'mcq', title: '相同價格的兩筆交易', difficulty: 3,
          question: '兩筆不同 transaction_id 都是 40，另一筆交易有兩 item。何種彙總可信？',
          options: ['SUM(DISTINCT amount) 防重複', '先把 item 展開再加總訂單 amount', '先以 transaction_id 決定唯一 purchase，再於交易粒度加總 amount', '只用 purchase event 數乘以 40'], answer: 2,
          explanation: '交易身份不是價格；item 展開會乘倍，重送購買要按 transaction_id 去重。' },
      ] },
  ],
};
