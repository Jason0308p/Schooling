const md = (f) => new URL(f, import.meta.url).href;
export const unit = { id: 'oop-u03', title: '物件關係：組合優於繼承', lessons: [
  { id: 'oop-u03-l01', title: 'has-a vs is-a：組合優於繼承', minutes: 15, objectives: ['辨識該用繼承還是組合', '說出脆弱基底類別問題的成因'], body: md('./l01.md'), exercises: [
    { id: 'oop.u03.l01.q01', type: 'mcq', title: 'is-a 還是 has-a', question: '「一台 Car 有一個 Engine」跟「一個 SportsCar 是一種 Car」，分別該怎麼設計？', options: ['兩個都用繼承', '兩個都用組合', 'Car 跟 Engine 用組合（Car 持有 Engine 物件）；SportsCar 跟 Car 用繼承（is-a 關係）', '順序相反：Car 跟 Engine 用繼承，SportsCar 跟 Car 用組合'], answer: 2, explanation: '「有一個」是 has-a，用組合（物件把另一個物件當成自己的欄位）；「是一種」是 is-a，用繼承。混用兩種關係會讓繼承樹長出不合邏輯的結構，例如讓 Car 繼承 Engine。' },
    { id: 'oop.u03.l01.q02', type: 'mcq', title: '脆弱基底類別問題', question: '「脆弱基底類別問題（fragile base class problem）」指的是什麼情況？', options: ['父類別程式碼量太大導致執行變慢', '改動父類別的實作細節，意外破壞了依賴這個細節的子類別行為，即使沒改任何公開方法簽名', '子類別數量太多導致記憶體不足', '父類別沒有建構子導致的錯誤'], answer: 1, explanation: '深的繼承鏈讓子類別跟父類別的內部實作耦合，父類別作者在不知道有哪些子類別依賴特定行為的情況下做了看似無害的修改，卻讓子類別壞掉。繼承層級越深、越多，這個風險越大。' },
  ] },
] };
