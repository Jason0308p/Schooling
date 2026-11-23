const md = f => new URL(f, import.meta.url).href;
const q = (id, title, question, options, answer, explanation) => ({ id, type: 'mcq', title, difficulty: 2, question, options, answer, explanation });
export const unit = { id: 'dsc-u01', title: '詢價評分：從as-of資料到鎖定決策', lessons: [
  { id: 'dsc-u01-l01', title: '完整示範：先封住洩漏，再比較模型', minutes: 120,
    objectives: ['建立14日label、lag與entity-disjoint時間切分', '只用validation鎖定model/threshold並一次評final'], body: md('./l01.md'), exercises: [
      q('dsc.u01.l01.e01', '成熟負例', '詢價在freeze前10天送出，尚未qualified；14日horizon另有3日lag，應怎麼標？', ['0，因為目前未qualified', '1，避免漏掉正例', '排除／censor，尚未成熟', '用final_stage補值'], 2, '必須等完整14日窗與3日回報lag；否則把尚未發生或尚未回報的正例錯標成負例。'),
      q('dsc.u01.l01.e02', '門檻鎖定', 'model與threshold已用validation按成本及20% review budget鎖定。看final後發現0.3成本更低，下一步是？', ['改成0.3並報final', '維持鎖定結果；把新假說留給未來資料', '在final逐一搜尋所有門檻', '刪除被錯分的客戶'], 1, 'final只評一次。用final重新選門檻會把測試集變成開發集，使結果樂觀。')] },
  { id: 'dsc-u01-l02', title: '引導實作：換資料重做selection ledger', minutes: 150,
    objectives: ['獨立重建train-only preprocessing與三模型比較', '完成校準、成本、subgroup與六類敏感度'], body: md('./l02.md'), exercises: [
      q('dsc.u01.l02.e01', '三種診斷', '哪個配對正確？', ['把spend加10%不重訓＝因果效果', 'drop-retrain＝只打亂test一欄', 'heldout permutation＝鎖定後的依賴診斷，不證明因果', 'seed stability＝反覆看final調參'], 2, 'Permutation量度鎖定模型在指定heldout資料對欄位的依賴；相關特徵、資料分布與非因果性都限制解讀。'),
      q('dsc.u01.l02.e02', 'subgroup界線', 'south-mobile只有35列、3正例且recall較低，最可信的表述是？', ['模型歧視south-mobile已證實', '樣本少、估計不穩；報n與錯誤並規劃更多資料/監控', '刪除此群體', '把threshold調到該群final最好'], 1, '小群體誤差值得揭露，但不能用極少樣本下強公平結論或在final上事後最佳化。')] },
  { id: 'dsc-u01-l03', title: '獨立挑戰：公開reference下的完整交付', minutes: 210,
    objectives: ['從空白contract到可執行artifact與memo', '以實際數字答辯限制、drift與成本改變'], body: md('./l03.md'), exercises: [
      q('dsc.u01.l03.e01', '公開答案', 'challenge checker通過最精確代表什麼？', ['模型已可上production', '公平性已證明', '指定客觀artifact與reference一致，推理仍需人工評', '這是安全考試成績'], 2, '靜態網站的reference與checker公開；它只核對可重現數值，不評memo、方法選擇或答辯。'),
      q('dsc.u01.l03.e02', '關聯不是介入', 'logistic中prior_orders係數為正，可直接建議「製造兩筆假訂單」提高合格率嗎？', ['可以，係數是因果效果', '可以，只要p高', '不可以；模型描述條件關聯，介入會改變資料生成且可能是操弄', '只要tree也同意即可'], 2, '預測關聯不是介入效果；敏感度與模型一致也不能取代因果設計。')] },
] };
