// Independent assessed track; consumers attach the loaded ecommerce dataset to course.dataset.
// Each object is an exerciseCard-compatible SQL exercise. No published lesson IDs are reused.
export const ecommerceAdvanced = [
  {
    id: 'practice.ec.01', title: '客服：一單多商品的折扣稽核', difficulty: 2,
    scenario: '客服收到「訂單商品小計與實付不符」的客訴，要交付逐單核對表，而不是逐商品清單。',
    prompt: '只看 2025-12-01（含）至 2026-01-01（不含）的 completed 訂單。每張訂單一列，依序輸出 order_id、item_subtotal（明細 quantity × unit_price 之和）、stored_subtotal、subtotal_gap（明細小計減 orders.subtotal）、paid_amount。依 ABS(subtotal_gap) 降序、order_id 升序排列；不得只列異常訂單。金額不分攤到商品。',
    starter: 'SELECT o.order_id,\n       SUM(i.quantity * i.unit_price) AS item_subtotal\nFROM orders o JOIN order_items i ON i.order_id = o.order_id\n',
    hints: ['先決定一張訂單一列；明細聚合後才計算差額。', 'WHERE 篩選訂單狀態及半開日期區間；GROUP BY 訂單鍵。', 'subtotal_gap = SUM(quantity * unit_price) - o.subtotal；排序用 ABS(...) 再用 order_id。'],
    answer: `SELECT o.order_id, SUM(i.quantity * i.unit_price) AS item_subtotal,
       o.subtotal AS stored_subtotal,
       SUM(i.quantity * i.unit_price) - o.subtotal AS subtotal_gap,
       o.total_amount AS paid_amount
FROM orders o JOIN order_items i ON i.order_id = o.order_id
WHERE o.status = 'completed' AND o.order_date >= '2025-12-01' AND o.order_date < '2026-01-01'
GROUP BY o.order_id
ORDER BY ABS(subtotal_gap) DESC, o.order_id ASC`,
    ordered: true,
    negatives: [`SELECT o.order_id, SUM(i.quantity*i.unit_price), o.subtotal, SUM(i.quantity*i.unit_price)-o.subtotal, o.subtotal FROM orders o JOIN order_items i ON i.order_id=o.order_id WHERE o.status='completed' AND o.order_date>='2025-12-01' AND o.order_date<'2026-01-01' GROUP BY o.order_id ORDER BY ABS(SUM(i.quantity*i.unit_price)-o.subtotal) DESC,o.order_id`,
      `SELECT o.order_id, SUM(i.quantity*i.unit_price), o.subtotal, SUM(i.quantity*i.unit_price)-o.subtotal, o.total_amount FROM orders o JOIN order_items i ON i.order_id=o.order_id WHERE o.status='completed' AND o.order_date>='2025-12-01' AND o.order_date<'2026-01-01' GROUP BY o.order_id HAVING SUM(i.quantity*i.unit_price)<>o.subtotal ORDER BY ABS(SUM(i.quantity*i.unit_price)-o.subtotal) DESC, o.order_id`],
    explanation: '先在訂單粒度聚合明細，才能比對儲存的小計；實付另含折扣與運費。即使差額全為零，也應交付完整母體並解釋稽核通過。',
    verification: '抽一張多明細訂單手算；核對列數與該區間 completed 訂單數。若全為零，不能宣稱未來匯入也無誤。'
  },
  {
    id: 'practice.ec.02', title: '商品企劃：商品跨訂單滲透率', difficulty: 2,
    scenario: '商品企劃想知道 2026 年第一季哪些分類進入最多筆成交訂單；同一訂單可能含多個分類。',
    prompt: '以 2026-01-01（含）至 2026-04-01（不含）的 completed 訂單為母體。每個 products.category 一列，依序輸出 category、order_count（含該分類至少一件的不同訂單數）、unit_count（該分類明細 quantity 之和）。依 order_count 降序、category 升序排序；跨分類訂單可各分類計一次。',
    starter: 'SELECT p.category, COUNT(DISTINCT o.order_id) AS order_count,\n       SUM(i.quantity) AS unit_count\nFROM orders o\n',
    hints: ['先接 orders → order_items → products；訂單數與件數的粒度不同。', '訂單數用 COUNT(DISTINCT o.order_id)，件數直接 SUM(quantity)。', '日期採半開區間，只納入 completed。'],
    answer: `SELECT p.category, COUNT(DISTINCT o.order_id) AS order_count, SUM(i.quantity) AS unit_count
FROM orders o JOIN order_items i ON i.order_id=o.order_id
JOIN products p ON p.product_id=i.product_id
WHERE o.status='completed' AND o.order_date>='2026-01-01' AND o.order_date<'2026-04-01'
GROUP BY p.category ORDER BY order_count DESC, p.category ASC`,
    ordered: true,
    negatives: [`SELECT p.category, COUNT(o.order_id), SUM(i.quantity) FROM orders o JOIN order_items i ON i.order_id=o.order_id JOIN products p ON p.product_id=i.product_id WHERE o.status='completed' AND o.order_date>='2026-01-01' AND o.order_date<'2026-04-01' GROUP BY p.category ORDER BY 2 DESC,p.category`,
      `SELECT p.category, COUNT(DISTINCT o.order_id), SUM(i.quantity) FROM orders o JOIN order_items i ON i.order_id=o.order_id JOIN products p ON p.product_id=i.product_id WHERE o.order_date>='2026-01-01' AND o.order_date<'2026-04-01' GROUP BY p.category ORDER BY 2 DESC,p.category`],
    explanation: '同一分類可能有多件商品列，COUNT(order_id) 會膨脹訂單滲透率；數量仍須累加全部明細。跨分類訂單的分類訂單數加總不等於全站訂單數。',
    verification: '挑一筆同分類多商品訂單驗證去重；分類 order_count 之和不可當成唯一訂單總數。'
  },
  {
    id: 'practice.ec.03', title: 'CRM：未留城市的高額會員', difficulty: 2,
    scenario: 'CRM 要優先補齊城市欄位，但只找已完成交易且達門檻的會員，避免寄送無關提醒。',
    prompt: '每位 customers.city IS NULL 的會員一列，限 2025-07-01（含）至 2026-07-01（不含）completed 訂單實付累計至少 3000 元者。依序輸出 customer_id、completed_orders、paid_total；依 paid_total 降序、customer_id 升序。NULL 城市不能當空字串；沒有 completed 訂單者不入選。',
    starter: 'SELECT c.customer_id, COUNT(*) AS completed_orders,\n       SUM(o.total_amount) AS paid_total\nFROM customers c JOIN orders o ON o.customer_id=c.customer_id\n',
    hints: ['用 IS NULL 判斷城市，非 = NULL。', 'WHERE 先限完成訂單與日期；HAVING 再限制會員累計。', '不要 JOIN order_items：訂單實付若複製到每個明細會高估。'],
    answer: `SELECT c.customer_id, COUNT(*) AS completed_orders, SUM(o.total_amount) AS paid_total
FROM customers c JOIN orders o ON o.customer_id=c.customer_id
WHERE c.city IS NULL AND o.status='completed' AND o.order_date>='2025-07-01' AND o.order_date<'2026-07-01'
GROUP BY c.customer_id HAVING SUM(o.total_amount)>=3000
ORDER BY paid_total DESC, c.customer_id ASC`, ordered: true,
    negatives: [`SELECT c.customer_id, COUNT(*), SUM(o.total_amount) FROM customers c JOIN orders o ON o.customer_id=c.customer_id WHERE c.city IS NULL AND o.order_date>='2025-07-01' AND o.order_date<'2026-07-01' GROUP BY c.customer_id HAVING SUM(o.total_amount)>=3000 ORDER BY 3 DESC,c.customer_id`,
      `SELECT c.customer_id, COUNT(*), SUM(o.total_amount) FROM customers c JOIN orders o ON o.customer_id=c.customer_id JOIN order_items i ON i.order_id=o.order_id WHERE c.city IS NULL AND o.status='completed' AND o.order_date>='2025-07-01' AND o.order_date<'2026-07-01' GROUP BY c.customer_id HAVING SUM(o.total_amount)>=3000 ORDER BY 3 DESC,c.customer_id`],
    explanation: '空值需 IS NULL，且購買門檻是在會員粒度判定；直接連明細會把同一實付重複累計。',
    verification: '抽查某會員訂單逐筆實付；詢問 CRM 城市缺失是否也包含空白字串（本題不含）。'
  },
  {
    id: 'practice.ec.04', title: 'Lifecycle：註冊後 30 天購買轉換', difficulty: 3,
    scenario: 'Lifecycle 團隊要評估註冊月的新客早期轉換；尚未滿 30 天的註冊者不能混入成熟 cohort。',
    prompt: '取 2025-07-01（含）至 2025-10-01（不含）註冊會員，資料截止 2026-06-30，故均有完整觀察窗。每個註冊月份一列，依序輸出 signup_month（YYYY-MM）、members、converted_30d（註冊當日含起 30 天內至少一張 completed 訂單的不同會員數）。日期條件為 order_date >= signup_date 且 order_date < date(signup_date, \'+30 days\')；未買者留在分母。月份升序。',
    starter: 'SELECT substr(c.signup_date,1,7) AS signup_month,\n       COUNT(*) AS members\nFROM customers c\n',
    hints: ['先讓 customers 保留一列一會員。', '可用 EXISTS 判斷窗口內是否存在完成訂單，而非 JOIN 後 COUNT(*)。', '窗口是半開區間，恰好第 30 天不算；按註冊月份分組。'],
    answer: `SELECT substr(c.signup_date,1,7) AS signup_month, COUNT(*) AS members,
SUM(CASE WHEN EXISTS (SELECT 1 FROM orders o WHERE o.customer_id=c.customer_id AND o.status='completed' AND o.order_date>=c.signup_date AND o.order_date<date(c.signup_date,'+30 days')) THEN 1 ELSE 0 END) AS converted_30d
FROM customers c WHERE c.signup_date>='2025-07-01' AND c.signup_date<'2025-10-01'
GROUP BY substr(c.signup_date,1,7) ORDER BY signup_month ASC`, ordered: true,
    negatives: [`SELECT substr(c.signup_date,1,7),COUNT(*),SUM(CASE WHEN EXISTS(SELECT 1 FROM orders o WHERE o.customer_id=c.customer_id AND o.order_date>=c.signup_date AND o.order_date<date(c.signup_date,'+30 days')) THEN 1 ELSE 0 END) FROM customers c WHERE c.signup_date>='2025-07-01' AND c.signup_date<'2025-10-01' GROUP BY 1 ORDER BY 1`,
      `SELECT substr(c.signup_date,1,7),COUNT(*),SUM(CASE WHEN EXISTS(SELECT 1 FROM orders o WHERE o.customer_id=c.customer_id AND o.status='completed' AND o.order_date>=c.signup_date AND o.order_date<=date(c.signup_date,'+30 days')) THEN 1 ELSE 0 END) FROM customers c WHERE c.signup_date>='2025-07-01' AND c.signup_date<'2025-10-01' GROUP BY 1 ORDER BY 1`],
    explanation: 'EXISTS 將多張訂單壓成會員布林值，分母不會因無訂單消失。這是註冊後首 30 天「是否購買」，不是既有課程的月留存；第 30 天邊界須排除。',
    verification: '抽查邊界日及同會員多訂單；若臨時改成最近 cohort，先檢查觀察期是否成熟。'
  },
  {
    id: 'practice.ec.05', title: '產品：手機版結帳事件漏斗', difficulty: 3,
    scenario: '產品經理比較手機訪客從加入購物車到結帳的到達情況；重複點擊不能算成新訪客。',
    prompt: '只取 2025-11-01（含）至 2025-12-01（不含）開始的 mobile sessions。每個 landing_page 一列，包括沒有加購事件的頁面；依序輸出 landing_page、sessions、cart_sessions（至少一次 add_to_cart 的 session 數）、checkout_after_cart（同一 session 至少有一次 begin_checkout，其 event_time 嚴格晚於該 session 最早 add_to_cart 的 event_time）。按 sessions 降序、landing_page 升序。這不是跨 session 的使用者漏斗，也不要求商品相同。',
    starter: 'WITH session_flags AS (\n  SELECT s.session_id, s.landing_page,\n         (SELECT MIN(e.event_time) FROM events e WHERE e.session_id=s.session_id AND e.event_name=\'add_to_cart\') AS first_cart\n  FROM sessions s\n)\n',
    hints: ['先以 session 為粒度找最早 cart 時間。', 'checkout 用 EXISTS，且 event_time > first_cart；沒有 cart 時不算。', '由 sessions 作母表再按 landing_page 彙總，保留零轉換頁面。'],
    answer: `WITH session_flags AS (
 SELECT s.session_id,s.landing_page,
 (SELECT MIN(e.event_time) FROM events e WHERE e.session_id=s.session_id AND e.event_name='add_to_cart') AS first_cart
 FROM sessions s WHERE s.device='mobile' AND s.session_start>='2025-11-01' AND s.session_start<'2025-12-01'
)
SELECT landing_page,COUNT(*) AS sessions,
 SUM(CASE WHEN first_cart IS NOT NULL THEN 1 ELSE 0 END) AS cart_sessions,
 SUM(CASE WHEN EXISTS(SELECT 1 FROM events e WHERE e.session_id=session_flags.session_id AND e.event_name='begin_checkout' AND e.event_time>first_cart) THEN 1 ELSE 0 END) AS checkout_after_cart
FROM session_flags GROUP BY landing_page ORDER BY sessions DESC,landing_page ASC`, ordered: true,
    negatives: [`SELECT s.landing_page,COUNT(DISTINCT s.session_id),COUNT(CASE WHEN e.event_name='add_to_cart' THEN s.session_id END),COUNT(DISTINCT CASE WHEN e.event_name='purchase' THEN s.session_id END) FROM sessions s LEFT JOIN events e ON e.session_id=s.session_id WHERE s.device='mobile' AND s.session_start>='2025-11-01' AND s.session_start<'2025-12-01' GROUP BY s.landing_page ORDER BY 2 DESC,s.landing_page`,
      `SELECT s.landing_page,COUNT(DISTINCT s.session_id),COUNT(DISTINCT CASE WHEN e.event_name='add_to_cart' THEN s.session_id END),COUNT(DISTINCT CASE WHEN e.event_name='begin_checkout' THEN s.session_id END) FROM sessions s LEFT JOIN events e ON e.session_id=s.session_id WHERE s.session_start>='2025-11-01' AND s.session_start<'2025-12-01' GROUP BY s.landing_page ORDER BY 2 DESC,s.landing_page`],
    explanation: '事件列不是 session；先壓成一列一 session，再彙總才能防重。事件時間還能驗證順序；資料產生器通常順序合理，但不能因此省略條件。',
    verification: '手查一個多事件 session 的時間線；事件漏斗不等於真實訂單或支付成功。'
  },
  {
    id: 'practice.ec.06', title: '投放：活動追蹤覆蓋率與花費', difficulty: 3,
    scenario: '投放主管看到廣告後台每日成本，要求核對有多少帶 campaign_id 的 session 能連回活動，避免把點擊當成交。',
    prompt: '對 campaigns 中 platform = google_ads 的每個活動一列（即使期間沒有 session），依序輸出 campaign_id、tracked_sessions（sessions.campaign_id 等於此活動且 session_start 日期落在活動 start_date 含至 end_date 含的不同 session 數）、spend_total（該活動 ad_spend.cost 全期間總和，四捨五入 2 位）。按 campaign_id 升序。花費與 session 各自在活動粒度彙總後再結合；不要把 ad_spend.clicks 當成 session。',
    starter: 'WITH tracked AS (\n  SELECT c.campaign_id, COUNT(s.session_id) AS tracked_sessions\n  FROM campaigns c LEFT JOIN sessions s ON s.campaign_id=c.campaign_id\n  GROUP BY c.campaign_id\n), spend AS (\n  SELECT campaign_id, ROUND(SUM(cost),2) AS spend_total FROM ad_spend GROUP BY campaign_id\n)\n',
    hints: ['sessions 與 ad_spend 同為活動的一對多，直接一起 JOIN 會 fanout。', '在 session 連接條件中加入活動生效日期；LEFT JOIN 保留零追蹤活動。', '兩邊先各自按 campaign_id 聚合；最外層只接已聚合結果。'],
    answer: `WITH tracked AS (
 SELECT c.campaign_id,COUNT(DISTINCT s.session_id) AS tracked_sessions
 FROM campaigns c LEFT JOIN sessions s ON s.campaign_id=c.campaign_id AND date(s.session_start)>=c.start_date AND date(s.session_start)<=c.end_date
 GROUP BY c.campaign_id
), spend AS (SELECT campaign_id,ROUND(SUM(cost),2) AS spend_total FROM ad_spend GROUP BY campaign_id)
SELECT c.campaign_id,t.tracked_sessions,COALESCE(a.spend_total,0) AS spend_total
FROM campaigns c JOIN tracked t ON t.campaign_id=c.campaign_id
LEFT JOIN spend a ON a.campaign_id=c.campaign_id
WHERE c.platform='google_ads' ORDER BY c.campaign_id ASC`, ordered: true,
    negatives: [`SELECT c.campaign_id,COUNT(DISTINCT s.session_id),ROUND(SUM(a.cost),2) FROM campaigns c LEFT JOIN sessions s ON s.campaign_id=c.campaign_id AND date(s.session_start)>=c.start_date AND date(s.session_start)<=c.end_date LEFT JOIN ad_spend a ON a.campaign_id=c.campaign_id WHERE c.platform='google_ads' GROUP BY c.campaign_id ORDER BY c.campaign_id`,
      `WITH t AS(SELECT campaign_id,COUNT(*) n FROM sessions GROUP BY campaign_id),a AS(SELECT campaign_id,ROUND(SUM(cost),2) v FROM ad_spend GROUP BY campaign_id) SELECT c.campaign_id,COALESCE(t.n,0),COALESCE(a.v,0) FROM campaigns c LEFT JOIN (SELECT campaign_id,SUM(clicks) n FROM ad_spend GROUP BY campaign_id) t ON t.campaign_id=c.campaign_id LEFT JOIN a ON a.campaign_id=c.campaign_id WHERE c.platform='google_ads' ORDER BY c.campaign_id`],
    explanation: '同一活動的日花費和 session 直接接合會使成本重複；日期有效性也是追蹤定義的一部分。這裡只衡量追蹤覆蓋及花費，不是 ROAS 或增量因果效果。',
    verification: '分別核對活動的 ad_spend 總成本與期間內 session 數；若平台點擊數和 sessions 不同，先討論歸因、阻擋與時區，不直接宣稱漏單。'
  }
];

export default ecommerceAdvanced;
