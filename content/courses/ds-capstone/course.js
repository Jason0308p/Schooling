export const course = {
  id: 'ds-capstone', title: 'DS 工作實戰：預測新詢價能否成為合格商機',
  subtitle: 'as-of 資料契約 → 時間／entity切分 → 鎖定模型與門檻 → 一次性final test',
  level: '實務 → 獨立交付', estimatedHours: 9, dataset: null,
  audience: ['已會Python/pandas、logistic基礎、train/validation/test與SQL JOIN的資料工作者'],
  outcomes: ['防止時間、entity與preprocessing洩漏', '以review budget與成本鎖定模型/threshold', '區分六種模型診斷並交付可防守備忘錄'],
  units: [{ id: 'dsc-u01', no: 1, title: '示範 → 引導 → 獨立模型交付', status: 'published', access: 'free',
    plannedExercises: 6, summary: '三份獨立seed CSV ZIP；站內題只驗證推理checkpoint，模型artifact與memo另採checker及人工rubric。',
    load: () => import('./units/u01/unit.js') }],
};
