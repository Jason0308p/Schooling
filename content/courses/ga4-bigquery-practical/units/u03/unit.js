const md = file => new URL(file, import.meta.url).href;
export const unit = {
  id: 'gbqp-u03', title: '交易與商品層', lessons: [
    { id: 'gbqp-u03-l01', title: '重複 purchase：交易鍵與金額對帳', minutes: 50,
      objectives: ['分開事件、交易與購買 session', '以確定性規則選取一筆交易並稽核衝突'], body: md('./l01.md'), exercises: [
      { id: 'gbqp.u03.l01.e01', type: 'mcq', title: '同額不同單', difficulty: 3,
        question: 'T1 與 T2 都是 30，T1 又重送一次。哪個 gross revenue 計算符合一 transaction_id 一列？',
        options: ['SUM(DISTINCT amount) = 45', 'SUM(原始 purchase amount) = 105', '依 transaction_id 確定性選一列後 SUM(amount) = 75', 'COUNT(DISTINCT transaction_id) = 3，因此收入為 3'], answer: 2,
        explanation: '去重鍵是 transaction_id 而非金額；同額的 T1/T2 都要入帳，重送的 T1 只取一次。' },
    ] },
    { id: 'gbqp-u03-l02', title: 'Item fan-out 與部分退款的獨立帳', minutes: 50,
      objectives: ['以去重後交易建立 item occurrence', '分開 purchase、refund 與淨額'], body: md('./l02.md'), exercises: [
      { id: 'gbqp.u03.l02.e01', type: 'mcq', title: '退款與 item 聯結', difficulty: 3,
        question: 'T1 有兩個 item，且有兩次部分退款 10 與 5。哪個處理維持正確收入粒度？',
        options: ['先展開 items 再 SUM 每列 purchase amount', '把所有 refund 依 transaction_id 去重只留一筆', '交易層 gross 75、兩筆退款合計 15、net 60，item occurrence 獨立報表', '用 SUM(DISTINCT purchase amount) 扣 15'], answer: 2,
        explanation: '交易與 item 粒度分離；退款事件須各自入帳，不能沿用 purchase 去重政策。' },
    ] },
  ],
};
