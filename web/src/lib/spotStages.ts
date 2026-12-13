export interface SpotDiffPoint {
  id: string;
  x: number;
  y: number;
  r: number;
  label: string;
}

export interface SpotStage {
  id: number;
  title: string;
  imageA: string;
  imageB: string;
  diffs: SpotDiffPoint[];
}

export const SPOT_STAGES: SpotStage[] = [
  {
    "id": 1,
    "title": "별빛 호수 캠핑장",
    "imageA": "/images/spot/stage1.jpg",
    "imageB": "/images/spot/stage1_diff.jpg",
    "diffs": [
      {
        "id": "s1-d1",
        "x": 75,
        "y": 91,
        "r": 28,
        "label": "색상 변화 ①"
      },
      {
        "id": "s1-d2",
        "x": 324,
        "y": 105,
        "r": 28,
        "label": "사라진 디테일"
      },
      {
        "id": "s1-d3",
        "x": 229,
        "y": 148,
        "r": 28,
        "label": "색상 변화 ②"
      },
      {
        "id": "s1-d4",
        "x": 93,
        "y": 255,
        "r": 28,
        "label": "모양 반전"
      },
      {
        "id": "s1-d5",
        "x": 296,
        "y": 244,
        "r": 28,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 2,
    "title": "지중해 햇살 테라스 카페",
    "imageA": "/images/spot/stage2.jpg",
    "imageB": "/images/spot/stage2_diff.jpg",
    "diffs": [
      {
        "id": "s2-d1",
        "x": 82,
        "y": 76,
        "r": 28,
        "label": "색상 변화 ①"
      },
      {
        "id": "s2-d2",
        "x": 301,
        "y": 96,
        "r": 28,
        "label": "사라진 디테일"
      },
      {
        "id": "s2-d3",
        "x": 222,
        "y": 151,
        "r": 28,
        "label": "색상 변화 ②"
      },
      {
        "id": "s2-d4",
        "x": 108,
        "y": 248,
        "r": 28,
        "label": "모양 반전"
      },
      {
        "id": "s2-d5",
        "x": 307,
        "y": 229,
        "r": 28,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 3,
    "title": "가을 한옥 단풍 정원",
    "imageA": "/images/spot/stage3.jpg",
    "imageB": "/images/spot/stage3_diff.jpg",
    "diffs": [
      {
        "id": "s3-d1",
        "x": 89,
        "y": 105,
        "r": 28,
        "label": "색상 변화 ①"
      },
      {
        "id": "s3-d2",
        "x": 340,
        "y": 87,
        "r": 28,
        "label": "사라진 디테일"
      },
      {
        "id": "s3-d3",
        "x": 215,
        "y": 154,
        "r": 28,
        "label": "색상 변화 ②"
      },
      {
        "id": "s3-d4",
        "x": 123,
        "y": 241,
        "r": 28,
        "label": "모양 반전"
      },
      {
        "id": "s3-d5",
        "x": 318,
        "y": 258,
        "r": 28,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 4,
    "title": "겨울 오로라 눈마을",
    "imageA": "/images/spot/stage4.jpg",
    "imageB": "/images/spot/stage4_diff.jpg",
    "diffs": [
      {
        "id": "s4-d1",
        "x": 96,
        "y": 90,
        "r": 28,
        "label": "색상 변화 ①"
      },
      {
        "id": "s4-d2",
        "x": 317,
        "y": 78,
        "r": 28,
        "label": "사라진 디테일"
      },
      {
        "id": "s4-d3",
        "x": 208,
        "y": 157,
        "r": 28,
        "label": "색상 변화 ②"
      },
      {
        "id": "s4-d4",
        "x": 138,
        "y": 234,
        "r": 28,
        "label": "모양 반전"
      },
      {
        "id": "s4-d5",
        "x": 329,
        "y": 243,
        "r": 28,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 5,
    "title": "파리 베이커리 골목",
    "imageA": "/images/spot/stage5.jpg",
    "imageB": "/images/spot/stage5_diff.jpg",
    "diffs": [
      {
        "id": "s5-d1",
        "x": 103,
        "y": 75,
        "r": 28,
        "label": "색상 변화 ①"
      },
      {
        "id": "s5-d2",
        "x": 294,
        "y": 69,
        "r": 28,
        "label": "사라진 디테일"
      },
      {
        "id": "s5-d3",
        "x": 201,
        "y": 160,
        "r": 28,
        "label": "색상 변화 ②"
      },
      {
        "id": "s5-d4",
        "x": 91,
        "y": 227,
        "r": 28,
        "label": "모양 반전"
      },
      {
        "id": "s5-d5",
        "x": 340,
        "y": 228,
        "r": 28,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 6,
    "title": "서울 봄 벚꽃 공원",
    "imageA": "/images/spot/stage6.jpg",
    "imageB": "/images/spot/stage6_diff.jpg",
    "diffs": [
      {
        "id": "s6-d1",
        "x": 110,
        "y": 104,
        "r": 28,
        "label": "색상 변화 ①"
      },
      {
        "id": "s6-d2",
        "x": 333,
        "y": 106,
        "r": 28,
        "label": "사라진 디테일"
      },
      {
        "id": "s6-d3",
        "x": 194,
        "y": 163,
        "r": 28,
        "label": "색상 변화 ②"
      },
      {
        "id": "s6-d4",
        "x": 106,
        "y": 220,
        "r": 28,
        "label": "모양 반전"
      },
      {
        "id": "s6-d5",
        "x": 287,
        "y": 257,
        "r": 28,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 7,
    "title": "깊은 밤 캠핑장 (심화)",
    "imageA": "/images/spot/stage1.jpg",
    "imageB": "/images/spot/stage7_diff.jpg",
    "diffs": [
      {
        "id": "s7-d1",
        "x": 117,
        "y": 89,
        "r": 28,
        "label": "색상 변화 ①"
      },
      {
        "id": "s7-d2",
        "x": 310,
        "y": 97,
        "r": 28,
        "label": "사라진 디테일"
      },
      {
        "id": "s7-d3",
        "x": 187,
        "y": 166,
        "r": 28,
        "label": "색상 변화 ②"
      },
      {
        "id": "s7-d4",
        "x": 121,
        "y": 255,
        "r": 28,
        "label": "모양 반전"
      },
      {
        "id": "s7-d5",
        "x": 298,
        "y": 242,
        "r": 28,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 8,
    "title": "노을빛 지중해 테라스",
    "imageA": "/images/spot/stage2.jpg",
    "imageB": "/images/spot/stage8_diff.jpg",
    "diffs": [
      {
        "id": "s8-d1",
        "x": 124,
        "y": 74,
        "r": 28,
        "label": "색상 변화 ①"
      },
      {
        "id": "s8-d2",
        "x": 287,
        "y": 88,
        "r": 28,
        "label": "사라진 디테일"
      },
      {
        "id": "s8-d3",
        "x": 234,
        "y": 169,
        "r": 28,
        "label": "색상 변화 ②"
      },
      {
        "id": "s8-d4",
        "x": 136,
        "y": 248,
        "r": 28,
        "label": "모양 반전"
      },
      {
        "id": "s8-d5",
        "x": 309,
        "y": 227,
        "r": 28,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 9,
    "title": "황혼의 한옥 연못",
    "imageA": "/images/spot/stage3.jpg",
    "imageB": "/images/spot/stage9_diff.jpg",
    "diffs": [
      {
        "id": "s9-d1",
        "x": 73,
        "y": 103,
        "r": 28,
        "label": "색상 변화 ①"
      },
      {
        "id": "s9-d2",
        "x": 326,
        "y": 79,
        "r": 28,
        "label": "사라진 디테일"
      },
      {
        "id": "s9-d3",
        "x": 227,
        "y": 172,
        "r": 28,
        "label": "색상 변화 ②"
      },
      {
        "id": "s9-d4",
        "x": 89,
        "y": 241,
        "r": 28,
        "label": "모양 반전"
      },
      {
        "id": "s9-d5",
        "x": 320,
        "y": 256,
        "r": 28,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 10,
    "title": "푸른 새벽 눈마을",
    "imageA": "/images/spot/stage4.jpg",
    "imageB": "/images/spot/stage10_diff.jpg",
    "diffs": [
      {
        "id": "s10-d1",
        "x": 80,
        "y": 88,
        "r": 28,
        "label": "색상 변화 ①"
      },
      {
        "id": "s10-d2",
        "x": 303,
        "y": 70,
        "r": 28,
        "label": "사라진 디테일"
      },
      {
        "id": "s10-d3",
        "x": 220,
        "y": 175,
        "r": 28,
        "label": "색상 변화 ②"
      },
      {
        "id": "s10-d4",
        "x": 104,
        "y": 234,
        "r": 28,
        "label": "모양 반전"
      },
      {
        "id": "s10-d5",
        "x": 331,
        "y": 241,
        "r": 28,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 11,
    "title": "오후의 파리 골목",
    "imageA": "/images/spot/stage5.jpg",
    "imageB": "/images/spot/stage11_diff.jpg",
    "diffs": [
      {
        "id": "s11-d1",
        "x": 87,
        "y": 73,
        "r": 28,
        "label": "색상 변화 ①"
      },
      {
        "id": "s11-d2",
        "x": 342,
        "y": 107,
        "r": 28,
        "label": "사라진 디테일"
      },
      {
        "id": "s11-d3",
        "x": 213,
        "y": 178,
        "r": 28,
        "label": "색상 변화 ②"
      },
      {
        "id": "s11-d4",
        "x": 119,
        "y": 227,
        "r": 28,
        "label": "모양 반전"
      },
      {
        "id": "s11-d5",
        "x": 342,
        "y": 226,
        "r": 28,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 12,
    "title": "석양 벚꽃 피크닉",
    "imageA": "/images/spot/stage6.jpg",
    "imageB": "/images/spot/stage12_diff.jpg",
    "diffs": [
      {
        "id": "s12-d1",
        "x": 94,
        "y": 102,
        "r": 28,
        "label": "색상 변화 ①"
      },
      {
        "id": "s12-d2",
        "x": 319,
        "y": 98,
        "r": 28,
        "label": "사라진 디테일"
      },
      {
        "id": "s12-d3",
        "x": 206,
        "y": 181,
        "r": 28,
        "label": "색상 변화 ②"
      },
      {
        "id": "s12-d4",
        "x": 134,
        "y": 220,
        "r": 28,
        "label": "모양 반전"
      },
      {
        "id": "s12-d5",
        "x": 289,
        "y": 255,
        "r": 28,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 13,
    "title": "은하수 산장 캠프",
    "imageA": "/images/spot/stage1.jpg",
    "imageB": "/images/spot/stage13_diff.jpg",
    "diffs": [
      {
        "id": "s13-d1",
        "x": 101,
        "y": 87,
        "r": 24,
        "label": "색상 변화 ①"
      },
      {
        "id": "s13-d2",
        "x": 296,
        "y": 89,
        "r": 24,
        "label": "사라진 디테일"
      },
      {
        "id": "s13-d3",
        "x": 199,
        "y": 184,
        "r": 24,
        "label": "색상 변화 ②"
      },
      {
        "id": "s13-d4",
        "x": 87,
        "y": 255,
        "r": 24,
        "label": "모양 반전"
      },
      {
        "id": "s13-d5",
        "x": 300,
        "y": 240,
        "r": 24,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 14,
    "title": "에메랄드 해안 카페",
    "imageA": "/images/spot/stage2.jpg",
    "imageB": "/images/spot/stage14_diff.jpg",
    "diffs": [
      {
        "id": "s14-d1",
        "x": 108,
        "y": 72,
        "r": 24,
        "label": "색상 변화 ①"
      },
      {
        "id": "s14-d2",
        "x": 335,
        "y": 80,
        "r": 24,
        "label": "사라진 디테일"
      },
      {
        "id": "s14-d3",
        "x": 192,
        "y": 147,
        "r": 24,
        "label": "색상 변화 ②"
      },
      {
        "id": "s14-d4",
        "x": 102,
        "y": 248,
        "r": 24,
        "label": "모양 반전"
      },
      {
        "id": "s14-d5",
        "x": 311,
        "y": 225,
        "r": 24,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 15,
    "title": "붉은 단풍 돌다리",
    "imageA": "/images/spot/stage3.jpg",
    "imageB": "/images/spot/stage15_diff.jpg",
    "diffs": [
      {
        "id": "s15-d1",
        "x": 115,
        "y": 101,
        "r": 24,
        "label": "색상 변화 ①"
      },
      {
        "id": "s15-d2",
        "x": 312,
        "y": 71,
        "r": 24,
        "label": "사라진 디테일"
      },
      {
        "id": "s15-d3",
        "x": 185,
        "y": 150,
        "r": 24,
        "label": "색상 변화 ②"
      },
      {
        "id": "s15-d4",
        "x": 117,
        "y": 241,
        "r": 24,
        "label": "모양 반전"
      },
      {
        "id": "s15-d5",
        "x": 322,
        "y": 254,
        "r": 24,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 16,
    "title": "별똥별 겨울 마을",
    "imageA": "/images/spot/stage4.jpg",
    "imageB": "/images/spot/stage16_diff.jpg",
    "diffs": [
      {
        "id": "s16-d1",
        "x": 122,
        "y": 86,
        "r": 24,
        "label": "색상 변화 ①"
      },
      {
        "id": "s16-d2",
        "x": 289,
        "y": 108,
        "r": 24,
        "label": "사라진 디테일"
      },
      {
        "id": "s16-d3",
        "x": 232,
        "y": 153,
        "r": 24,
        "label": "색상 변화 ②"
      },
      {
        "id": "s16-d4",
        "x": 132,
        "y": 234,
        "r": 24,
        "label": "모양 반전"
      },
      {
        "id": "s16-d5",
        "x": 333,
        "y": 239,
        "r": 24,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 17,
    "title": "꽃향기 파리 빵집",
    "imageA": "/images/spot/stage5.jpg",
    "imageB": "/images/spot/stage17_diff.jpg",
    "diffs": [
      {
        "id": "s17-d1",
        "x": 71,
        "y": 71,
        "r": 24,
        "label": "색상 변화 ①"
      },
      {
        "id": "s17-d2",
        "x": 328,
        "y": 99,
        "r": 24,
        "label": "사라진 디테일"
      },
      {
        "id": "s17-d3",
        "x": 225,
        "y": 156,
        "r": 24,
        "label": "색상 변화 ②"
      },
      {
        "id": "s17-d4",
        "x": 85,
        "y": 227,
        "r": 24,
        "label": "모양 반전"
      },
      {
        "id": "s17-d5",
        "x": 344,
        "y": 224,
        "r": 24,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 18,
    "title": "봄바람 벚꽃 호수",
    "imageA": "/images/spot/stage6.jpg",
    "imageB": "/images/spot/stage18_diff.jpg",
    "diffs": [
      {
        "id": "s18-d1",
        "x": 78,
        "y": 100,
        "r": 24,
        "label": "색상 변화 ①"
      },
      {
        "id": "s18-d2",
        "x": 305,
        "y": 90,
        "r": 24,
        "label": "사라진 디테일"
      },
      {
        "id": "s18-d3",
        "x": 218,
        "y": 159,
        "r": 24,
        "label": "색상 변화 ②"
      },
      {
        "id": "s18-d4",
        "x": 100,
        "y": 220,
        "r": 24,
        "label": "모양 반전"
      },
      {
        "id": "s18-d5",
        "x": 291,
        "y": 253,
        "r": 24,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 19,
    "title": "마스터 챌린지 · 밤하늘",
    "imageA": "/images/spot/stage1.jpg",
    "imageB": "/images/spot/stage19_diff.jpg",
    "diffs": [
      {
        "id": "s19-d1",
        "x": 85,
        "y": 85,
        "r": 24,
        "label": "색상 변화 ①"
      },
      {
        "id": "s19-d2",
        "x": 344,
        "y": 81,
        "r": 24,
        "label": "사라진 디테일"
      },
      {
        "id": "s19-d3",
        "x": 211,
        "y": 162,
        "r": 24,
        "label": "색상 변화 ②"
      },
      {
        "id": "s19-d4",
        "x": 115,
        "y": 255,
        "r": 24,
        "label": "모양 반전"
      },
      {
        "id": "s19-d5",
        "x": 302,
        "y": 238,
        "r": 24,
        "label": "색상 변화 ③"
      }
    ]
  },
  {
    "id": 20,
    "title": "파이널 스테이지 · 한옥",
    "imageA": "/images/spot/stage3.jpg",
    "imageB": "/images/spot/stage20_diff.jpg",
    "diffs": [
      {
        "id": "s20-d1",
        "x": 92,
        "y": 70,
        "r": 24,
        "label": "색상 변화 ①"
      },
      {
        "id": "s20-d2",
        "x": 321,
        "y": 72,
        "r": 24,
        "label": "사라진 디테일"
      },
      {
        "id": "s20-d3",
        "x": 204,
        "y": 165,
        "r": 24,
        "label": "색상 변화 ②"
      },
      {
        "id": "s20-d4",
        "x": 130,
        "y": 248,
        "r": 24,
        "label": "모양 반전"
      },
      {
        "id": "s20-d5",
        "x": 313,
        "y": 223,
        "r": 24,
        "label": "색상 변화 ③"
      }
    ]
  }
];
