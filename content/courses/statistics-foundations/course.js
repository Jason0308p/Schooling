export const course = {
  "id": "statistics-foundations",
  "title": "統計基礎與推論：從資料變異到檢定力",
  "subtitle": "先定義單位，再推導估計、CI、p值與樣本規劃。",
  "level": "複習 → 實務",
  "estimatedHours": 3,
  "dataset": null,
  "audience": [
    "曾學過統計、需要獨立複習的分析者",
    "準備數據／產品分析面試者"
  ],
  "outcomes": [
    "從數據推導估計並說出假設",
    "遇到改條件能重新選方法",
    "以效果、限制與行動回答面試問題"
  ],
  "units": [{ id: 'stf-u01', no: 1, title: '統計基礎與推論：從資料變異到檢定力', status: 'published', access: 'free', plannedExercises: 8, summary: '先定義單位，再推導估計、CI、p值與樣本規劃。', load: () => import('./units/u01/unit.js') }]
};
