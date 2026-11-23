export const course = {
 id:'da-capstone',title:'DA 工作實戰：到達頁改版是否值得上線',subtitle:'六張原始表 → 可重現SQL/Python → 一頁決策與面試答辯；不是選擇題代替專案。',
 level:'實務 → 獨立交付', estimatedHours:7,dataset:null,
 audience:['已會SQL JOIN/CTE與統計推論、準備DA工作者'],
 outcomes:['定義分析契約並稽核資料品質','獨立處理多表JOIN與成熟cohort','用效果、品質與敏感度交付決策備忘錄'],
 units:[{id:'dac-u01',no:1,title:'示範 → 引導 → 獨立交付',status:'published',access:'free',plannedExercises:6,summary:'三個不同seed的離線專案包，學員實際寫SQL/Python與報告。站內MCQ只檢查方法，專案採人工rubric。',load:()=>import('./units/u01/unit.js')}]
};
