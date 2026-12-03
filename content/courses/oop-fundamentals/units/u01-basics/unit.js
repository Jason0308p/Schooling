const md = (f) => new URL(f, import.meta.url).href;
export const unit = { id: 'oop-u01', title: '基礎：類別、物件與封裝', lessons: [
  { id: 'oop-u01-l01', title: '類別、物件與建構子', minutes: 15, objectives: ['區分類別與物件', '用建構子初始化狀態'], body: md('./l01.md'), exercises: [
    { id: 'oop.u01.l01.q01', type: 'mcq', title: '類別 vs 物件', question: '下面哪個說法正確描述類別與物件的關係？', options: ['類別是物件的其中一個', '物件是類別的其中一個實例', '類別與物件完全同義', '一個類別最多只能有一個物件'], answer: 1, explanation: '類別是藍圖；物件是依藍圖產生的實際資料。同一個類別可以產生任意多個物件。' },
    { id: 'oop.u01.l01.q02', type: 'mcq', title: '建構子的時機', question: '建構子（constructor）主要負責什麼？', options: ['定義類別方法的邏輯', '在 new 時初始化物件的起始狀態', '刪除物件釋放記憶體', '把方法變成靜態方法'], answer: 1, explanation: '建構子在物件被建立的那一刻執行，用來設定起始欄位值；方法邏輯寫在一般方法裡，不是建構子的職責。' },
  ] },
  { id: 'oop-u01-l02', title: '封裝與資訊隱藏', minutes: 15, objectives: ['用私有欄位保護內部狀態', '分辨封裝跟單純隱藏資料的差異'], body: md('./l02.md'), exercises: [
    { id: 'oop.u01.l02.q01', type: 'mcq', title: '封裝的目的', question: '一個 BankAccount 類別把 balance 設為私有欄位，只能透過 deposit()/withdraw() 修改，這麼做主要是為了什麼？', options: ['讓程式碼變短', '防止外部繞過檢查直接把餘額設成負數', '讓物件無法被刪除', '加快程式執行速度'], answer: 1, explanation: '封裝的核心是保護物件的不變條件（invariant）——這裡是餘額不能是負數，外部必須透過會做檢查的方法互動，不能直接改欄位。' },
    { id: 'oop.u01.l02.q02', type: 'mcq', title: '只是隱藏不是封裝', question: '一個類別把欄位設為私有，但同時提供 getBalance() 和 setBalance(x)（setBalance 不做任何檢查），這樣算不算真正的封裝？', options: ['算，因為欄位是私有的', '不算，因為 setBalance 繞過了應有的規則檢查，等於外部還是能任意改狀態', '算，因為用了 get/set 命名慣例', '不算，因為方法名稱用英文'], answer: 1, explanation: '封裝的重點不是「有沒有 private 關鍵字」，是「外部能不能繞過規則破壞不變條件」。沒有檢查的 setter 等於把私有欄位變相公開了。' },
  ] },
] };
