const md = (f) => new URL(f, import.meta.url).href;
export const unit = { id: 'oop-u04', title: '實務設計原則：SOLID', lessons: [
  { id: 'oop-u04-l01', title: 'S：單一職責 ／ O：開放封閉', minutes: 15, objectives: ['辨識一個類別是否扛了超過一個職責', '用擴充取代修改既有程式碼'], body: md('./l01.md'), exercises: [
    { id: 'oop.u04.l01.q01', type: 'mcq', title: '單一職責原則', question: '一個 OrderService 類別同時負責「計算訂單總價」跟「把訂單寄 Email 通知客戶」，這違反了哪個原則？為什麼？', options: ['開放封閉原則，因為不能擴充', '單一職責原則，因為這個類別有兩個不相關的改動理由：計價規則變了要改它、Email 樣板變了也要改它', '里氏替換原則，因為沒有子類別', '依賴反轉原則，因為沒有注入依賴'], answer: 1, explanation: '單一職責原則（SRP）的判斷標準是「這個類別有幾個不同的改動理由」。計價邏輯跟通知邏輯是兩個獨立、不相關的改動理由，綁在一起會讓改其中一個時不小心影響到另一個。' },
    { id: 'oop.u04.l01.q02', type: 'mcq', title: '開放封閉原則', question: '原本用 if/else 判斷折扣類型（VIP折扣／季節折扣／...），每次新增一種折扣都要回來改這段 if/else。要符合開放封閉原則（OCP），該怎麼改？', options: ['把 if/else 改成 switch', '定義一個折扣策略的共同介面，新增折扣類型時只要新增一個新的策略類別，不用改動既有的判斷邏輯', '把所有折扣邏輯寫進同一個函式讓它更長', '移除所有折扣功能'], answer: 1, explanation: '開放封閉原則說：「對擴充開放，對修改封閉」。用多型取代 if/else（每種折扣是一個實作了共同介面的類別），新增折扣類型時只需要新增程式碼，不用去改既有、已經測過的判斷邏輯。' },
  ] },
  { id: 'oop-u04-l02', title: 'L：里氏替換 ／ I：介面隔離 ／ D：依賴反轉', minutes: 20, objectives: ['判斷子類別是否破壞了里氏替換', '用依賴注入降低耦合'], body: md('./l02.md'), exercises: [
    { id: 'oop.u04.l02.q01', type: 'mcq', title: '里氏替換原則', question: 'Bird 類別有一個 fly() 方法。Penguin 繼承 Bird 卻在 fly() 裡丟出 Error（因為企鵝不會飛），這樣的繼承設計違反了什麼？', options: ['單一職責原則，因為 Penguin 做了太多事', '里氏替換原則，因為把 Penguin 當成 Bird 使用時，呼叫 fly() 會爆炸，破壞了「子類別可以安全替換父類別」的假設', '開放封閉原則，因為 Penguin 不能被擴充', '封裝，因為 fly() 不是私有方法'], answer: 1, explanation: '里氏替換原則（LSP）要求：任何用到父類別的地方，換成子類別也必須正常運作，不能有額外的例外。Penguin 繼承 Bird 卻讓 fly() 報錯，意味著 is-a 關係在這裡其實站不住腳——應該重新設計繼承結構，例如把 fly() 抽出到另一個只有會飛的鳥才實作的介面。' },
    { id: 'oop.u04.l02.q02', type: 'mcq', title: '依賴反轉與依賴注入', question: '一個 OrderService 內部直接 new 一個具體的 MySQLDatabase 來存訂單。如果要符合依賴反轉原則，該怎麼改？', options: ['把 MySQLDatabase 改名成更好聽的名字', '讓 OrderService 依賴一個抽象的資料庫介面，具體要用哪個資料庫實作，從外部（建構子參數）傳進來，而不是在內部自己 new', '把所有邏輯塞進 MySQLDatabase 類別裡', '移除資料庫，改成都存在記憶體裡'], answer: 1, explanation: '依賴反轉原則（DIP）要求高層邏輯（訂單處理）不該依賴低層細節（具體用哪種資料庫），而是依賴一個抽象介面；具體實作透過建構子「注入」進來（依賴注入），這樣之後要換資料庫或在測試時換成假的資料庫，都不需要改 OrderService 的程式碼。' },
  ] },
] };
