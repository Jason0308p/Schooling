const md=f=>new URL(f,import.meta.url).href;
const checkpoint=(id,title,question,options,answer,explanation)=>({id,type:'mcq',title,difficulty:2,question,options,answer,explanation});
export const unit={id:'dac-u01',title:'到達頁改版：從原始資料到決策',lessons:[
 {id:'dac-u01-l01',title:'完整示範：先修資料，再回答是否上線',minutes:90,objectives:['從六張表建立user-level分析','重現數字、敏感度與決策備忘錄'],body:md('./l01.md'),exercises:[
 checkpoint('dac.u01.l01.e01','分母不是流量','worked專案中B曝光logging較差，primary分母應用？',['有click者','成功曝光者','eligible且窗口成熟的首派使用者','有詢價紀錄者'],2,'以處置後曝光/點擊篩選會破壞原隨機比較；成熟規則事前固定，缺失另外揭露。'),
 checkpoint('dac.u01.l01.e02','guardrail','worked的主要效果為正且p小，但error惡化超出+1pp，應？',['立即上線','先修錯誤並按新計畫驗證，不宣稱已證明安全','刪除error者','只看mobile'],1,'安全規則與顯著/商業門檻不同；觀察暫停線不是正式不劣性檢定。')]},
 {id:'dac-u01-l02',title:'引導實作：換一份資料，自己跑到備忘錄',minutes:120,objectives:['獨立寫audit與每人一列SQL','提交新資料的客觀輸出與敏感度'],body:md('./l02.md'),exercises:[
 checkpoint('dac.u01.l02.e01','JOIN膨脹','guided使用者有兩個click、兩筆詢價、兩張不同paid訂單，raw JOIN後SUM(amount)會？',['一定正確','每張訂單金額可能被重算四次','DISTINCT amount永遠能修','只COUNT user就修好收入'],1,'先去重order ID，再按人聚合；同價不同訂單不能用SUM(DISTINCT amount)。'),
 checkpoint('dac.u01.l02.e02','未知結果','guided有missing status，刪掉那些人後CI變窄，可以當無偏主結果嗎？',['可以，只要p小','可以，缺失必隨機','不可以；需保留分母並報界線、說明缺失機制','把missing一律當qualified'],2,'complete-case需要額外可辯護假設；缺失界線不是CI，兩種不確定性都要報。')]},
 {id:'dac-u01-l03',title:'獨立挑戰：沒有提示的交付與面試答辯',minutes:180,objectives:['不看reference完成第三份原始資料','以品質關卡與證據防守決策'],body:md('./l03.md'),exercises:[
 checkpoint('dac.u01.l03.e01','方法與結論分離','challenge尚未查資料，應先決定什麼？',['結論一定上線','結論一定不能上線','分析單位、成熟窗口、品質關卡與交付契約','挑最顯著的指標'],2,'事前約定規則，不預設此包結論；按實際數據執行。'),
 checkpoint('dac.u01.l03.e02','交付評分邊界','客觀JSON checker通過後代表？',['已自動評完商業推理','已自動證明因果','已通過雇主資格認證','只代表指定數字欄位吻合，方法與答辯仍需人工審查'],3,'公開靜態checker不是安全考試或自由分析評分服務。')]}]};
