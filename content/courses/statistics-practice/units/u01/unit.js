const md = f => new URL(f, import.meta.url).href;
export const unit = {
  "id": "stp-u01",
  "title": "統計實務與面試：從指標到可信決策",
  "lessons": [
    {
      "id": "stp-u01-l01",
      "title": "真實數據先定義：分母、漏斗、cohort 與缺失",
      "minutes": 45,
      "objectives": [
        "重算例題並區分估計目標與分析單位",
        "檢查假設，解釋限制與改條件後的選擇"
      ],
      "body": md('./l01.md'),
      "exercises": [
        {
          "id": "stp.u01.l01.e01",
          "type": "mcq",
          "title": "成熟cohort",
          "difficulty": 2,
          "question": "CTA專案追蹤註冊cohort，才註冊兩天的人沒有D7資料，計D7 retention應？",
          "options": [
            "當作第7天不活躍",
            "放入已成熟D7分母",
            "將未成熟cohort另列，不當0",
            "改用詢價事件代替活躍"
          ],
          "answer": 2,
          "explanation": "觀察窗口未滿不是未留存；需與已滿窗口cohort分開。"
        },
        {
          "id": "stp.u01.l01.e02",
          "type": "mcq",
          "title": "缺失界線",
          "difficulty": 2,
          "question": "獨立FUNNEL先導已知110人合資格，20人有合格詢價、10人結果缺失、80人無；可說？",
          "options": [
            "轉換必為20%",
            "轉換介於18.18%至27.27%，此為缺失情境界線不是CI",
            "95%CI為[18.18%,27.27%]",
            "直接刪10人便無偏"
          ],
          "answer": 1,
          "explanation": "分母110固定，缺失者成功數介於0與10；缺失界線與抽樣不確定性不同。"
        }
      ]
    },
    {
      "id": "stp-u01-l02",
      "title": "A/B 實戰：先查 SRM，再看 primary、guardrail 與上線門檻",
      "minutes": 45,
      "objectives": [
        "重算例題並區分估計目標與分析單位",
        "檢查假設，解釋限制與改條件後的選擇"
      ],
      "body": md('./l02.md'),
      "exercises": [
        {
          "id": "stp.u01.l02.e01",
          "type": "mcq",
          "title": "SRM處置",
          "difficulty": 2,
          "question": "SRM-FAIL先導計畫50:50卻550:450，品質p=.001565低於.01；MAIN則另有1000/1000資料。應？",
          "options": [
            "隨機刪A100人",
            "直接用轉換p值覆蓋",
            "先調查分派與logging／資格機制，不把顯著當品質通過",
            "宣布B導致使用者減少"
          ],
          "answer": 2,
          "explanation": "SRM是實驗完整性警訊，不辨識產品效果或根因；刪人修平會掩蓋問題。"
        },
        {
          "id": "stp.u01.l02.e02",
          "type": "mcq",
          "title": "決策門檻",
          "difficulty": 2,
          "question": "MAIN合格詢價CI下界+2.1095pp超過商業+2pp，但表單錯誤率觀察+2pp超過預設+1pp暫停線，依規則？",
          "options": [
            "上線，因p很小",
            "暫不上線先查安全問題，不能讓primary覆蓋guardrail",
            "宣稱已證明錯誤率因果惡化2pp",
            "改guardrail定義至通過"
          ],
          "answer": 1,
          "explanation": "依預先安全規則暫停；觀察差不等於已完成安全推論，不能事後改規則。"
        }
      ]
    },
    {
      "id": "stp-u01-l03",
      "title": "區隔與 Simpson：總體反轉、子群探索與分群不是同一回事",
      "minutes": 45,
      "objectives": [
        "重算例題並區分估計目標與分析單位",
        "檢查假設，解釋限制與改條件後的選擇"
      ],
      "body": md('./l03.md'),
      "exercises": [
        {
          "id": "stp.u01.l03.e01",
          "type": "mcq",
          "title": "反轉原因",
          "difficulty": 2,
          "question": "CTA歷史SEGMENT觀察旁支各需求群B較高，總體卻A84%、B51%；最合理解釋？",
          "options": [
            "B每群勝所以總體一定勝，資料必錯",
            "群體組成不同，需先定目標權重並檢查混淆",
            "只保留容易群便代表所有人",
            "總體A勝已證明A因果有效"
          ],
          "answer": 1,
          "explanation": "總體是群率按各自權重加權，權重不同可能反轉。標準化仍不能排除未量測混淆。"
        },
        {
          "id": "stp.u01.l03.e02",
          "type": "mcq",
          "title": "子群推論",
          "difficulty": 2,
          "question": "後續CTA試驗預設兩種需求客群，一群p=.04、一群p=.20；能證明兩群CTA效果不同嗎？",
          "options": [
            "能，兩p跨.05",
            "能，先刪舊客",
            "不能，應檢驗效果差／interaction並考慮精度及multiplicity",
            "用clustering即可證明"
          ],
          "answer": 2,
          "explanation": "顯著與不顯著之差，不等於差異顯著；需要直接估計群間效果差。"
        }
      ]
    },
    {
      "id": "stp-u01-l04",
      "title": "穩健性與 threshold：同一份決策報告如何承受追問",
      "minutes": 45,
      "objectives": [
        "重算例題並區分估計目標與分析單位",
        "檢查假設，解釋限制與改條件後的選擇"
      ],
      "body": md('./l04.md'),
      "exercises": [
        {
          "id": "stp.u01.l04.e01",
          "type": "mcq",
          "title": "敏感度報告",
          "difficulty": 2,
          "question": "CTA獨立VALUE先導原始價值均值B−A為-16，cap20後0；沒有MAIN成交資料。最誠實報告？",
          "options": [
            "只報0，因較穩健",
            "只報顯著版本",
            "兩種估計目標與結果都報，說明單一大值影響及cap理由",
            "把100當錯誤直接刪"
          ],
          "answer": 2,
          "explanation": "cap改變估計量，穩健性要揭露依賴，而非挑好看規格；大值可能是真收入。"
        },
        {
          "id": "stp.u01.l04.e02",
          "type": "mcq",
          "title": "成本閾值",
          "difficulty": 2,
          "question": "CTA銷售聯絡旁支假設合格預測機率已校準q=.2，FP成本1、FN成本9，兩個預期成本為何？",
          "options": [
            "positive .8、negative1.8，選positive",
            "positive1.8、negative.8，選negative",
            "p>.05代表統計顯著",
            "固定.5不可調"
          ],
          "answer": 0,
          "explanation": "分類positive誤判機率1-p，negative漏判機率p；成本相交p=.1，這不是檢定p值。"
        }
      ]
    }
  ]
};
