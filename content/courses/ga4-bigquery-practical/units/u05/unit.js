const md = file => new URL(file, import.meta.url).href;
export const unit = {
  id: 'gbqp-u05', title: '維運與交接', lessons: [
    { id: 'gbqp-u05-l01', title: '晚到重播與安全分區重建', minutes: 40,
      objectives: ['重播安全地重建受影響事件日分區', '確認日期窗口與 wildcard 掃描成本'], body: md('./l01.md'), exercises: [
        { id: 'gbqp.u05.l01.e01', type: 'mcq', title: '晚到事件的重建範圍', difficulty: 3,
          question: 'p2 於 03-03 到達但 event_date 是 03-01。哪個更新最可靠？',
          options: ['只重算 03-03 的事件分區', '把 p2 追加到 03-03 mart', '依到達紀錄找到 03-01，去重後整個事件日分區重建並獨立對帳', '用 first-user traffic_source 對齊來源'], answer: 2,
          explanation: '晚到事件必須更正原事件日；分區替換與 event_id 去重才能重播安全，來源仍採核准的 session 映射。MCQ 不驗證 SQL。' },
      ] },
    { id: 'gbqp-u05-l02', title: '指標契約與分析師交接', minutes: 35,
      objectives: ['交付可稽核的維度/指標字典', '在變更來源映射後辨識需回補的舊分區'], body: md('./l02.md'), exercises: [
        { id: 'gbqp.u05.l02.e01', type: 'mcq', title: '歷史來源更正', difficulty: 3,
          question: 'u2 的核准 session source 由 unknown 改 email，事件日 03-02。該如何交接？',
          options: ['只更新今日 mart，歷史不動', '重建 03-02 的相關分區，保留映射版本並確認全窗口總量不變', '改用 traffic_source 補回所有 unknown', '把 03-02 的 session 計入 03-03'], answer: 1,
          explanation: '維度更正要回補舊事件日並記版本；變更來源不應改變 session 總量。' },
      ] },
  ],
};
