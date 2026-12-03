const md = (f) => new URL(f, import.meta.url).href;
export const unit = { id: 'oop-u02', title: '四大支柱：抽象化、繼承、多型', lessons: [
  { id: 'oop-u02-l01', title: '抽象化：抽象類別與介面', minutes: 15, objectives: ['用抽象類別定義共同契約', '分辨抽象類別跟一般繼承的差異'], body: md('./l01.md'), exercises: [
    { id: 'oop.u02.l01.q01', type: 'mcq', title: '抽象類別的用途', question: '一個抽象類別 Shape 定義了 area() 方法但不實作，要求子類別自己實作，這樣設計的主要目的是什麼？', options: ['讓 Shape 不能被繼承', '強制每個具體形狀都提供自己的面積計算方式，同時保證呼叫端可以統一用 area()', '讓程式執行更快', '避免寫建構子'], answer: 1, explanation: '抽象方法是一種契約：抽象類別保證「每個子類別都會有 area()」，呼叫端不需要知道是圓形還是矩形，就能統一呼叫 shape.area()。' },
    { id: 'oop.u02.l01.q02', type: 'mcq', title: '能不能直接 new', question: '如果一個類別把建構子寫成「只要是 abstract 類別本身被 new，就丟錯誤」，這樣做想防止什麼？', options: ['防止子類別被建立', '防止有人建立一個「沒有完整行為定義」的抽象類別實例', '讓類別變成函式', '讓繼承變慢'], answer: 1, explanation: '抽象類別本身代表「未完成的契約」，不該被直接實例化；只有補完所有抽象方法的子類別才該被 new。' },
  ] },
  { id: 'oop-u02-l02', title: '繼承與多型', minutes: 15, objectives: ['用 extends 共享共同邏輯', '理解多型如何用同一個呼叫產生不同行為'], body: md('./l02.md'), exercises: [
    { id: 'oop.u02.l02.q01', type: 'mcq', title: '多型的效果', question: '一個陣列裡混著 Circle 跟 Rectangle 物件（都繼承自 Shape），對每個元素呼叫 shape.area()，不需要用 if/else 判斷型態，這是哪個概念的效果？', options: ['封裝', '多型', '建構子鏈', '靜態方法'], answer: 1, explanation: '多型讓同一個方法呼叫 shape.area() 依照物件實際型態執行不同的程式碼——呼叫端完全不需要知道、也不用判斷「這個到底是圓形還是矩形」。' },
    { id: 'oop.u02.l02.q02', type: 'mcq', title: '覆寫跟多型的關係', question: '子類別 Rectangle 覆寫（override）了父類別 Shape 的 area() 方法。如果拿掉這個覆寫，呼叫 rect.area() 會發生什麼？', options: ['程式會報錯', '會執行父類別 Shape 的 area()（如果父類別有提供），結果可能不是矩形該有的面積', '結果會自動變成 0', '不會有任何影響'], answer: 1, explanation: '沒有覆寫時，JavaScript 會沿著原型鏈往上找到父類別的方法執行；如果父類別的 area() 回傳固定值或是拋錯，呼叫端會拿到錯誤的面積，這正是為什麼抽象方法要求每個子類別都要覆寫。' },
  ] },
] };
