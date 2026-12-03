export const course = {
  id: 'oop-fundamentals',
  title: '物件導向程式設計：從類別到實務設計原則',
  subtitle: '用 JavaScript 的具體情境練習封裝、繼承、多型與 SOLID 設計原則的取捨。',
  level: '入門 → 進階',
  estimatedHours: 3,
  dataset: null,
  audience: ['準備技術面試的初學者', '想寫出可維護程式碼的開發者'],
  outcomes: ['用類別表達資料與行為的綁定關係', '分辨何時該用繼承、何時該用組合', '辨識 SOLID 原則違反並說出修法'],
  units: [
    { id: 'oop-u01', no: 1, title: '基礎：類別、物件與封裝', status: 'published', access: 'free', plannedExercises: 4, summary: '建構子、this、資訊隱藏。', load: () => import('./units/u01-basics/unit.js') },
    { id: 'oop-u02', no: 2, title: '四大支柱：抽象化、繼承、多型', status: 'published', access: 'free', plannedExercises: 4, summary: '抽象類別、覆寫、動態分派。', load: () => import('./units/u02-pillars/unit.js') },
    { id: 'oop-u03', no: 3, title: '物件關係：組合優於繼承', status: 'published', access: 'free', plannedExercises: 2, summary: 'has-a vs is-a，脆弱基底類別問題。', load: () => import('./units/u03-relationships/unit.js') },
    { id: 'oop-u04', no: 4, title: '實務設計原則：SOLID', status: 'published', access: 'free', plannedExercises: 4, summary: '五個原則，用改壞到改好的對比學。', load: () => import('./units/u04-solid/unit.js') },
    { id: 'oop-u05', no: 5, title: '面試實戰與設計模式入門', status: 'published', access: 'free', plannedExercises: 2, summary: '抽象類別 vs 介面、常見面試追問。', load: () => import('./units/u05-interview/unit.js') },
  ],
};
