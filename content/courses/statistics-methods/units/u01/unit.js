const md = f => new URL(f, import.meta.url).href;
export const unit = {
  "id": "stm-u01",
  "title": "統計方法選擇：比較、回歸與診斷",
  "lessons": [
    {
      "id": "stm-u01-l01",
      "title": "方法選擇一：獨立 Welch 與配對差值",
      "minutes": 35,
      "objectives": [
        "重算例題並區分估計目標與分析單位",
        "檢查假設，解釋限制與改條件後的選擇"
      ],
      "body": md('./l01.md'),
      "exercises": [
        {
          "id": "stm.u01.l01.e01",
          "type": "mcq",
          "title": "設計先行",
          "difficulty": 2,
          "question": "同一會員更新前後各一次，最合適起點？",
          "options": [
            "任意打散後Welch",
            "按會員算差，檢查差的獨立性與分布",
            "前後總平均各當一筆",
            "按大小排序硬配對"
          ],
          "answer": 1,
          "explanation": "配對來自設計與身分鍵，不是排序；推論單位是各會員的差。"
        },
        {
          "id": "stm.u01.l01.e02",
          "type": "mcq",
          "title": "區間決策",
          "difficulty": 2,
          "question": "Welch CI [-.8877,6.8877]，業務關心+2，哪項合理？",
          "options": [
            "已排除+2",
            "已證明等效",
            "可能有+2但證據不精確，依事前規劃與成本決策",
            "因p>.05必須宣稱差為0"
          ],
          "answer": 2,
          "explanation": "區間包含0也包含+2；未拒絕不能證明沒有具實務意義的效果。"
        }
      ]
    },
    {
      "id": "stm-u01-l02",
      "title": "方法選擇二：比例、chi-square 與 Fisher",
      "minutes": 35,
      "objectives": [
        "重算例題並區分估計目標與分析單位",
        "檢查假設，解釋限制與改條件後的選擇"
      ],
      "body": md('./l02.md'),
      "exercises": [
        {
          "id": "stm.u01.l02.e01",
          "type": "mcq",
          "title": "重複事件",
          "difficulty": 2,
          "question": "B有150次購買但僅50位購買者，分母1000位分派者，二元轉換率為？",
          "options": [
            "15%",
            "5%，須用成功使用者50重算",
            "150/50=300%",
            "先刪未購買者再算"
          ],
          "answer": 1,
          "explanation": "二元每人轉換需用去重成功人數，事件數不等於成功使用者。"
        },
        {
          "id": "stm.u01.l02.e02",
          "type": "mcq",
          "title": "稀疏表",
          "difficulty": 2,
          "question": "表[[1,9],[8,2]]想推論關聯，哪個有根據？",
          "options": [
            "保留普通Wald因總樣本20夠大",
            "將每格乘100當增加樣本",
            "考慮Fisher並交代固定邊際及雙尾定義",
            "只有連續t檢定能分析"
          ],
          "answer": 2,
          "explanation": "Fisher可對2×2固定邊際條件下做精確尾端計算。複製格數會假造資訊。"
        }
      ]
    },
    {
      "id": "stm-u01-l03",
      "title": "方法選擇三：ANOVA 的整體問題與多重比較",
      "minutes": 35,
      "objectives": [
        "重算例題並區分估計目標與分析單位",
        "檢查假設，解釋限制與改條件後的選擇"
      ],
      "body": md('./l03.md'),
      "exercises": [
        {
          "id": "stm.u01.l03.e01",
          "type": "mcq",
          "title": "整體與兩兩",
          "difficulty": 2,
          "question": "三組ANOVA若顯著，最精確結論？",
          "options": [
            "全部配對都顯著",
            "至少一個母體均值不同，需合適比較定位",
            "C一定最好",
            "各組變異數不同"
          ],
          "answer": 1,
          "explanation": "ANOVA的替代假設不是每對都不同，也不直接決定商業優劣。"
        },
        {
          "id": "stm.u01.l03.e02",
          "type": "mcq",
          "title": "設計反例",
          "difficulty": 2,
          "question": "同三人各測三版本，能用本課獨立ANOVA嗎？",
          "options": [
            "可，9筆都不同列",
            "可，只需Bonferroni",
            "不能忽略人內相依，需相應重複量測設計",
            "把資料複製至30筆即可"
          ],
          "answer": 2,
          "explanation": "校正多重比較不會修復錯誤的獨立性／誤差結構。"
        }
      ]
    },
    {
      "id": "stm-u01-l04",
      "title": "回歸：可預測不等於可介入，先看殘差",
      "minutes": 35,
      "objectives": [
        "重算例題並區分估計目標與分析單位",
        "檢查假設，解釋限制與改條件後的選擇"
      ],
      "body": md('./l04.md'),
      "exercises": [
        {
          "id": "stm.u01.l04.e01",
          "type": "mcq",
          "title": "因果限制",
          "difficulty": 2,
          "question": "觀察市場的斜率.6最合理說法？",
          "options": [
            "每加1預算必使銷售增加.6",
            "此線性擬合關係為.6，因果仍需設計與識別假設",
            "R²=.6證明60%銷售由預算造成",
            "p>.05表示預測全無價值"
          ],
          "answer": 1,
          "explanation": "觀察相關可能由共同需求等混淆造成；p與R²都不自動給因果或部署績效。"
        },
        {
          "id": "stm.u01.l04.e02",
          "type": "mcq",
          "title": "穩健SE邊界",
          "difficulty": 2,
          "question": "殘差漏斗且有未量測需求混淆，使用HC標準誤會？",
          "options": [
            "消除混淆",
            "自動修正非線性",
            "只針對適用條件下的變異估計，不能修復混淆",
            "保證小樣本p精確"
          ],
          "answer": 2,
          "explanation": "SE穩健不等於模型、抽樣或因果結論全面穩健。"
        }
      ]
    }
  ]
};
