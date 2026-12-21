const md = file => new URL(file, import.meta.url).href;
export const unit = {
  id: 'gbqp-u02', title: '事件與工作階段層', lessons: [
    { id: 'gbqp-u02-l01', title: '一事件一列：scalar UNNEST 與重複 key QA', minutes: 50,
      objectives: ['建立事件粒度 staging 並驗 raw 列數', '隔離重複參數及缺識別碼'], body: md('./l01.md'), exercises: [
      { id: 'gbqp.u02.l01.e01', type: 'mcq', title: '重複 key 的處理', difficulty: 2,
        question: '同一事件有兩個不同值的 ga_session_id。要產出一事件一列且避免任意歸入 session，下一步是？',
        options: ['CROSS JOIN UNNEST 後 GROUP BY event_name', '任選第一個值，不留 QA', '保留原事件，記錄 key_count 並隔離或設 NULL 待查', '改用 traffic_source.source 當 session ID'], answer: 2,
        explanation: 'scalar 抽取避免列倍增，但不保證重複值的政策；要明示異常並保留原事件供查核。' },
    ] },
    { id: 'gbqp-u02-l02', title: '跨日一工作階段一列與排除量對帳', minutes: 50,
      objectives: ['以 user 與 session ID 建複合鍵', '對帳 NULL 排除與跨日歸屬'], body: md('./l02.md'), exercises: [
      { id: 'gbqp.u02.l02.e01', type: 'mcq', title: '窗口左界截斷', difficulty: 3,
        question: '將三天查詢縮為 20260102；u1/101 的第一觀察日變成 20260102。哪個解讀正確？',
        options: ['證明 session 在 20260102 開始', '表示日期窗口截斷，需回看前日才可能判斷更早事件', '應依 purchase event 重設 session key', '將兩天的 distinct session 相加可恢復原本數量'], answer: 1,
        explanation: 'first observed 是窗口內代理；缺 session_start 或缺前日資料時不可宣稱真實起點。' },
    ] },
  ],
};
