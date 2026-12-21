const md = (f) => new URL(f, import.meta.url).href;

export const unit = {
  id: 'u08',
  title: '寫入資料與資料表設計',
  lessons: [
    {
      id: 'u08-l01',
      title: '安全的 UPDATE：先 SELECT 再改',
      minutes: 20,
      objectives: [
        '理解 UPDATE 語法與 WHERE 條件的重要性',
        '掌握「先 SELECT 確認範圍、再 UPDATE」的安全流程',
        '了解 BEGIN TRANSACTION / ROLLBACK 如何保護資料',
      ],
      body: md('./l01.md'),
      exercises: [
        {
          id: 'sqlf.u08.l01.e01',
          title: '找出禮盒類商品（UPDATE 前驗證）',
          difficulty: 1,
          scenario:
            '業務部門要把所有上架中的禮盒類商品統一調漲 5%，執行 UPDATE 前你需要先確認影響範圍。',
          prompt: `在執行 \`UPDATE products SET price = price * 1.05 WHERE category = '禮盒' AND is_active = 1\` 之前，請先寫一個 SELECT 語句來驗證影響範圍。

回傳欄位：\`product_id\`、\`product_name\`、\`category\`、\`price\`
條件：\`is_active = 1\` 且 \`category = '禮盒'\`
排序：\`product_id\` ASC`,
          answer: `SELECT product_id, product_name, category, price
FROM products
WHERE is_active = 1
  AND category = '禮盒'
ORDER BY product_id ASC;`,
          hints: [
            "FROM 子句使用 products 表",
            "WHERE 需要同時滿足兩個條件：is_active = 1 AND category = '禮盒'",
            "ORDER BY product_id ASC 做升冪排序",
          ],
          explanation: `這個 SELECT 是執行下列 UPDATE 前的必要驗證步驟：

\`\`\`sql
UPDATE products
SET price = price * 1.05
WHERE category = '禮盒'
  AND is_active = 1;
\`\`\`

**為什麼先 SELECT？**
- 確認影響的商品數量是否符合預期
- 確認沒有不該被影響的商品混入
- 確認目前的 price 值是否是正確的調漲基準

只有 SELECT 結果看起來完全正確，才應該執行 UPDATE。這是防止「全表更新」災難的第一道防線。`,
          negatives: [
            `SELECT product_id, product_name, category, price
FROM products
WHERE is_active = 1
  AND category = '禮盒'
  AND price < 0
ORDER BY product_id ASC;`,
            `SELECT product_id, product_name, category, price
FROM products
WHERE is_active = 1
ORDER BY product_id ASC;`,
          ],
          ordered: true,
        },
        {
          id: 'sqlf.u08.l01.e02',
          title: '找出過期 pending 訂單（UPDATE 前驗證）',
          difficulty: 2,
          scenario:
            '要取消指定日期以前仍為 pending 的訂單；執行 UPDATE 前先確認影響範圍。',
          prompt: `在執行 \`UPDATE orders SET status = 'cancelled' WHERE status = 'pending' AND order_date < '2026-07-01'\` 之前，請先寫一個 SELECT 語句來驗證完整影響範圍，不要限制筆數。

回傳欄位：\`order_id\`、\`customer_id\`、\`order_date\`、\`status\`、\`total_amount\`
條件：\`status = 'pending'\` 且 \`order_date < '2026-07-01'\`
排序：\`order_date\` ASC，同日依 \`order_id\` ASC`,
          answer: `SELECT order_id, customer_id, order_date, status, total_amount
FROM orders
WHERE status = 'pending'
  AND order_date < '2026-07-01'
ORDER BY order_date ASC, order_id ASC;`,
          hints: [
            "FROM 子句使用 orders 表",
            "日期比較使用 order_date < '2026-07-01'（ISO 日期文字可直接比較）",
            "WHERE 同時滿足 status = 'pending' AND order_date < '2026-07-01'；不要加 LIMIT",
          ],
          explanation: `這個 SELECT 對應的 UPDATE 是：

\`\`\`sql
UPDATE orders
SET status = 'cancelled'
WHERE status = 'pending'
  AND order_date < '2026-07-01';
\`\`\`

**驗證重點：**
1. **筆數**：確認影響的訂單數量是否合理
2. **日期範圍**：每筆 order_date 是否都早於指定日期
3. **total_amount**：確認這些訂單的金額，評估風險

如果結果裡有很新的訂單或金額很大的訂單，就要停下來重新確認業務邏輯，不要貿然更新。`,
          negatives: [
            `SELECT order_id, customer_id, order_date, status, total_amount
FROM orders
WHERE order_date < '2026-07-01'
ORDER BY order_date ASC;`,
          ],
          ordered: true,
        },
      ],
    },
    {
      id: 'u08-l02',
      title: 'INSERT：新增資料的正確方式',
      minutes: 20,
      objectives: [
        '熟悉 INSERT INTO ... VALUES ... 的完整語法',
        '理解為何必須明確指定欄位名稱',
        '掌握 INSERT INTO ... SELECT ... 的批量新增寫法',
      ],
      body: md('./l02.md'),
      exercises: [
        {
          id: 'sqlf.u08.l02.e01',
          title: '找出最大 product_id（INSERT 前確認主鍵）',
          difficulty: 1,
          scenario:
            '準備手動新增一筆新商品到 products 表，需要先確認目前最大的 product_id，以便決定新商品要使用哪個 ID。',
          prompt: `請寫一個 SELECT 語句，找出 products 表中目前最大的 \`product_id\`。

回傳單一欄位，別名為 \`max_id\`。`,
          answer: `SELECT MAX(product_id) AS max_id
FROM products;`,
          hints: [
            "使用 MAX() 聚合函數",
            "欄位別名用 AS max_id",
            "不需要 WHERE 條件，對全表取最大值",
          ],
          explanation: `這個查詢對應的 INSERT 是：

\`\`\`sql
INSERT INTO products (product_id, sku, product_name, category, price, cost, launch_date, is_active)
VALUES (max_id + 1, 'SKU-XXX', '新商品名稱', '分類', 價格, 成本, '2026-06-15', 1);
\`\`\`

**為什麼要先確認最大 ID？**
- product_id 是主鍵，重複會報錯
- 手動指定 ID 時，新 ID 必須大於目前最大值
- 在沒有自增主鍵的情況下，這是確保主鍵唯一性的必要步驟

實際專案中，建議用 \`INTEGER PRIMARY KEY\`（SQLite 自增），就不需要手動管理 ID。`,
          negatives: [
            `SELECT MAX(product_id) + 1 AS max_id FROM products;`,
            `SELECT MIN(product_id) AS max_id FROM products;`,
          ],
          ordered: false,
        },
        {
          id: 'sqlf.u08.l02.e02',
          title: '統計孤兒訂單（INSERT 前資料完整性驗證）',
          difficulty: 2,
          scenario:
            '在為 orders 表建立外鍵約束前，先統計在 customers 中找不到對應 customer_id 的訂單（孤兒訂單）。',
          prompt: `請統計 orders 表中，\`customer_id\` 在 customers 表中**不存在**的訂單數。

回傳單一欄位 \`orphan_count\`。`,
          answer: `SELECT COUNT(*) AS orphan_count
FROM orders o
LEFT JOIN customers c ON o.customer_id = c.customer_id
WHERE c.customer_id IS NULL;`,
          hints: [
            "使用 LEFT JOIN：orders LEFT JOIN customers",
            "LEFT JOIN 後，在 customers 找不到對應記錄的列，customers 的欄位會是 NULL",
            "WHERE c.customer_id IS NULL 篩選出沒有對應客戶的訂單",
          ],
          explanation: `這個查詢統計既有訂單是否引用不存在的客戶；計數為 0 表示目前沒有孤兒訂單。SQLite 不支援用 \`ALTER TABLE ... ADD CONSTRAINT\` 補加外鍵；要重建帶外鍵的資料表並遷移資料。

**LEFT JOIN + IS NULL 的邏輯：**
- LEFT JOIN 保留左表（orders）所有列
- 右表（customers）無對應時，右表欄位為 NULL
- \`WHERE c.customer_id IS NULL\` 篩選出「沒有對應客戶」的訂單`,
          negatives: [
            `SELECT COUNT(*) AS orphan_count
FROM orders o
INNER JOIN customers c ON o.customer_id = c.customer_id;`,
            `SELECT COUNT(*) AS orphan_count
FROM orders o
LEFT JOIN customers c ON o.customer_id = c.customer_id;`,
          ],
          ordered: false,
        },
      ],
    },
    {
      id: 'u08-l03',
      title: 'CREATE TABLE 與資料表設計',
      minutes: 25,
      objectives: [
        '掌握 CREATE TABLE 語法與常用資料型別',
        '理解 PRIMARY KEY、NOT NULL、DEFAULT、UNIQUE、FOREIGN KEY 的作用',
        '能設計符合基本正規化原則的資料表',
      ],
      body: md('./l03.md'),
      exercises: [
        {
          id: 'sqlf.u08.l03.e01',
          title: '外鍵完整性計數（模擬 FOREIGN KEY 約束）',
          difficulty: 2,
          scenario:
            '在為 orders 表加上 FOREIGN KEY 約束前，先統計有多少訂單引用不存在的 customer_id。',
          prompt: `請統計 orders 表中，\`customer_id\` 在 customers 表中**不存在**的訂單數，檢查既有資料。

回傳單一欄位 \`orphan_count\`。`,
          answer: `SELECT COUNT(*) AS orphan_count
FROM orders o
LEFT JOIN customers c ON o.customer_id = c.customer_id
WHERE c.customer_id IS NULL;`,
          hints: [
            "使用 LEFT JOIN 來找出「左表有、右表無」的情況",
            "JOIN 條件：o.customer_id = c.customer_id",
            "WHERE c.customer_id IS NULL 篩選出孤兒訂單",
          ],
          explanation: `這個查詢檢查既有訂單的客戶參照；計數為 0 表示目前沒有孤兒訂單。SQLite 的外鍵定義範例：

\`\`\`sql
PRAGMA foreign_keys = ON;

CREATE TABLE orders (
    order_id    INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL,
    order_date TEXT NOT NULL,
    FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);
\`\`\`

開啟外鍵後，若嘗試插入 customer_id 不存在於 customers 的訂單，SQLite 會直接報錯拒絕。

已有資料若要補上外鍵，須先修正孤兒訂單，再重建帶外鍵的資料表並遷移資料；SQLite 不支援 \`ALTER TABLE ... ADD CONSTRAINT\`。`,
          negatives: [
            `SELECT COUNT(*) AS orphan_count
FROM orders o
INNER JOIN customers c ON o.customer_id = c.customer_id;`,
          ],
          ordered: false,
        },
      ],
    },
    {
      id: 'u08-l04',
      title: 'Transaction 與索引基礎',
      minutes: 20,
      objectives: [
        '理解 Transaction 的原子性，以及 BEGIN / COMMIT / ROLLBACK 語法',
        '判斷哪些場景需要使用 Transaction',
        '了解索引的運作原理、建立語法，以及索引的代價',
      ],
      body: md('./l04.md'),
      exercises: [
        {
          id: 'sqlf.u08.l04.e01',
          title: '統計沒有明細的訂單（資料異常檢查）',
          difficulty: 2,
          scenario:
            '建立訂單時，orders 和 order_items 應在同一個 Transaction 寫入。請統計沒有明細的訂單，檢查是否有異常。',
          prompt: `請統計 orders 表中，在 order_items 表裡**沒有任何明細記錄**的訂單數。

回傳單一欄位 \`missing_items_count\`。`,
          answer: `SELECT COUNT(*) AS missing_items_count
FROM orders o
WHERE NOT EXISTS (
  SELECT 1 FROM order_items oi WHERE oi.order_id = o.order_id
);`,
          hints: [
            "使用 NOT EXISTS 子查詢，找出在 order_items 中找不到對應 order_id 的訂單",
            "子查詢：SELECT 1 FROM order_items WHERE order_id = o.order_id",
            "也可以用 LEFT JOIN + IS NULL 達到相同效果",
          ],
          explanation: `\`NOT EXISTS\` 檢查每筆訂單是否沒有對應明細；計數為 0 表示目前沒有這類異常。要列出明細供調查，可用：

\`\`\`sql
SELECT o.order_id, o.order_date, o.total_amount
FROM orders o
WHERE NOT EXISTS (
    SELECT 1 FROM order_items oi WHERE oi.order_id = o.order_id
)
ORDER BY o.order_id ASC;
\`\`\`

等效的 LEFT JOIN 寫法：

\`\`\`sql
SELECT o.order_id, o.order_date, o.total_amount
FROM orders o
LEFT JOIN order_items oi ON o.order_id = oi.order_id
WHERE oi.order_id IS NULL
ORDER BY o.order_id ASC;
\`\`\`

若有結果，可能是未把新增訂單和明細放進同一個 Transaction，也可能是明細被刪除；不能只憑查詢判定原因。新增時應把兩步放在同一個 Transaction：

\`\`\`sql
BEGIN TRANSACTION;
INSERT INTO orders (...) VALUES (...);
INSERT INTO order_items (...) VALUES (...);
-- 兩步都成功才 COMMIT
COMMIT;
-- 任何一步失敗就 ROLLBACK
\`\`\`

若明細插入失敗，應 ROLLBACK 而不是 COMMIT；Transaction 不能阻止之後單獨刪除明細。`,
          negatives: [
            `SELECT COUNT(*) AS missing_items_count
FROM orders o
LEFT JOIN order_items oi ON o.order_id = oi.order_id;`,
            `SELECT COUNT(*) AS missing_items_count
FROM orders o
INNER JOIN order_items oi ON o.order_id = oi.order_id;`,
          ],
          ordered: false,
        },
      ],
    },
  ],
};
