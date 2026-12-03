const md = (f) => new URL(f, import.meta.url).href;
export const unit = { id: 'oop-u05', title: '面試實戰與設計模式入門', lessons: [
  { id: 'oop-u05-l01', title: '常見面試題與三個基礎設計模式', minutes: 20, objectives: ['回答抽象類別 vs 介面的經典問題', '認出 Strategy／Factory／Singleton 的使用情境'], body: md('./l01.md'), exercises: [
    { id: 'oop.u05.l01.q01', type: 'mcq', title: '抽象類別 vs 介面的選擇', question: '如果多個子類別需要共用一部分實作邏輯，又需要被強制實作某些方法，比較適合用抽象類別還是純介面（在沒有 interface 語法的語言裡用純抽象約定）？', options: ['一定要用介面，因為介面比較「現代」', '抽象類別，因為介面通常不提供共用實作，只定義契約；需要共用邏輯時抽象類別更合適', '兩者在任何語言裡都完全等價', '都不適合，應該用全域函式'], answer: 1, explanation: '介面的核心價值是「只定義契約，不綁定任何實作」，彈性最大但沒有共用程式碼；抽象類別可以同時提供契約跟共用邏輯。需要共用實作時選抽象類別，只需要定義「必須支援的行為」且不需要共用程式碼時選介面。' },
    { id: 'oop.u05.l01.q02', type: 'mcq', title: '認出 Strategy 模式', question: '把折扣計算拆成多個實作同一介面的策略類別（VipDiscount、SeasonalDiscount...），讓呼叫端在執行時決定要用哪個策略，這是哪個設計模式？', options: ['Singleton 模式', 'Strategy 模式', 'Observer 模式', 'Factory 模式'], answer: 1, explanation: 'Strategy 模式的定義就是「把一組可以互相替換的演算法/行為各自包成實作同一介面的類別，讓使用端可以在執行時切換用哪一個」。上一單元 OCP 的改好版本其實就是 Strategy 模式的實際應用。' },
  ] },
] };
