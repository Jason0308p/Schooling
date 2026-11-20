const md = f => new URL(f, import.meta.url).href;
export const unit = {
  "id": "stf-u01",
  "title": "統計基礎與推論：從資料變異到檢定力",
  "lessons": [
    {
      "id": "stf-u01-l01",
      "title": "抽樣、變異與分析單位：SD 不是 SE",
      "minutes": 35,
      "objectives": [
        "重算例題並區分估計目標與分析單位",
        "檢查假設，解釋限制與改條件後的選擇"
      ],
      "body": md('./l01.md'),
      "exercises": [
        {
          "id": "stf.u01.l01.e01",
          "type": "mcq",
          "title": "抽樣單位改變",
          "difficulty": 2,
          "question": "CTA專案RUN-IN審核時間平均6。把同一審核員資料複製四次，能把SE從1.414直接降至.707嗎？",
          "options": [
            "可以，總列數四倍",
            "不行，複製不是獨立新資訊",
            "可以，SD必然變成一半",
            "不行，平均會變24"
          ],
          "answer": 1,
          "explanation": "SE 的縮減依賴獨立資訊增加；複製資料不能創造新的抽樣單位。"
        },
        {
          "id": "stf.u01.l01.e02",
          "type": "mcq",
          "title": "變異的對象",
          "difficulty": 2,
          "question": "CTA專案另收20位獨立審核員，工時SD仍3.1623；與原5人先導相比，哪個解讀成立？",
          "options": [
            "每筆工單波動變為0.7071",
            "SD和SE都減半",
            "平均的SE約0.7071，但個體SD未變",
            "SE等於母體平均"
          ],
          "answer": 2,
          "explanation": "SE=s/√n 是平均估計的不確定性；個體分散依然是SD。"
        }
      ]
    },
    {
      "id": "stf-u01-l02",
      "title": "信賴區間：比例差的不確定性與未知 sigma 的 t 旁支",
      "minutes": 35,
      "objectives": [
        "重算例題並區分估計目標與分析單位",
        "檢查假設，解釋限制與改條件後的選擇"
      ],
      "body": md('./l02.md'),
      "exercises": [
        {
          "id": "stf.u01.l02.e01",
          "type": "mcq",
          "title": "未知sigma",
          "difficulty": 2,
          "question": "RUN-IN五筆審核時間算得s=3.1623，主管嫌CI太寬。哪個做法真的增加資訊，而非偷偷改模型？",
          "options": [
            "把s稱為已知sigma後用1.96",
            "收更多具代表性的獨立樣本，依條件重估CI",
            "改報80%CI但不說明",
            "去掉最大最小值直到區間夠窄"
          ],
          "answer": 1,
          "explanation": "需增加有效資訊而非改名、隱瞞信賴程度或挑資料。小樣本未知sigma應使用合適t程序。"
        },
        {
          "id": "stf.u01.l02.e02",
          "type": "mcq",
          "title": "區間對象",
          "difficulty": 2,
          "question": "RUN-IN平均審核時間95%CI [2.0735,9.9265]，主管要拿它承諾每件10分鐘內。正確解讀是？",
          "options": [
            "95%的工單都在這範圍",
            "下一筆95%會在這範圍",
            "長期相同抽樣程序產生的區間約95%涵蓋固定母體平均",
            "平均95%等於6"
          ],
          "answer": 2,
          "explanation": "涵蓋率描述建構區間的程序；不是個體數值或下一筆工單的分布。"
        }
      ]
    },
    {
      "id": "stf-u01-l03",
      "title": "虛無假設、p 值與兩種錯誤：先說你在反駁什麼",
      "minutes": 35,
      "objectives": [
        "重算例題並區分估計目標與分析單位",
        "檢查假設，解釋限制與改條件後的選擇"
      ],
      "body": md('./l03.md'),
      "exercises": [
        {
          "id": "stf.u01.l03.e01",
          "type": "mcq",
          "title": "條件機率",
          "difficulty": 2,
          "question": "MAIN合格詢價A100/1000、B150/1000，固定終點pooled雙尾p=.000723233，哪項成立？",
          "options": [
            "H0只有.0723233%機率為真",
            "若零差異與模型成立，至少如此極端統計量機率約.0723233%",
            "真實效果確定等於5pp，可以不看guardrail",
            "可以每天看，第一次小於.05就停而維持原alpha"
          ],
          "answer": 1,
          "explanation": "p的條件是H0與模型，不是資料給定後H0機率；偷看停止改變程序錯誤率。"
        },
        {
          "id": "stf.u01.l03.e02",
          "type": "mcq",
          "title": "未拒絕",
          "difficulty": 2,
          "question": "修版CTA另開新試驗，固定分析p=.08；主管說已證明無效。哪個下一步有根據？",
          "options": [
            "宣布兩組完全相同",
            "換單尾直到顯著",
            "只報最好子群",
            "查看效應CI與事前實務門檻，區分資訊不足和排除重要效果"
          ],
          "answer": 3,
          "explanation": "未拒絕可能因低檢定力。CI與事前門檻有助判斷仍可能存在的效果。"
        }
      ]
    },
    {
      "id": "stf-u01-l04",
      "title": "效應大小、MDE 與檢定力：從可接受決策倒推樣本",
      "minutes": 35,
      "objectives": [
        "重算例題並區分估計目標與分析單位",
        "檢查假設，解釋限制與改條件後的選擇"
      ],
      "body": md('./l04.md'),
      "exercises": [
        {
          "id": "stf.u01.l04.e01",
          "type": "mcq",
          "title": "規劃取捨",
          "difficulty": 2,
          "question": "CTA規劃合格詢價基準10%，想把MDE從2pp降1pp但保持alpha與power；局部近似應預期？",
          "options": [
            "n約四倍，須重新正式規劃",
            "n減半",
            "只把p門檻改成.10但不說",
            "原n一定足夠"
          ],
          "answer": 0,
          "explanation": "SE與1/√n成比例，局部近似n與1/MDE²成比例。這是規劃近似不是普遍精確等式。"
        },
        {
          "id": "stf.u01.l04.e02",
          "type": "mcq",
          "title": "效果尺度",
          "difficulty": 2,
          "question": "CTA尚未開跑，規劃要偵測合格詢價10%升12%；如何表達，才不把規劃效果混成MAIN實績？",
          "options": [
            "增加2%，相對2%",
            "增加20pp",
            "規劃2pp、相對20%；實驗後另報估計CI與成本",
            "MDE就是實際觀察到效果"
          ],
          "answer": 2,
          "explanation": "百分點是機率差；相對變化以基準為分母。MDE是事前規劃參數。"
        }
      ]
    }
  ]
};
