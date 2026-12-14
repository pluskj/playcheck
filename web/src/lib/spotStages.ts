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
        "y": 107,
        "r": 32,
        "label": "색상 변화"
      },
      {
        "id": "s1-d2",
        "x": 265,
        "y": 107,
        "r": 32,
        "label": "좌우 반전"
      },
      {
        "id": "s1-d3",
        "x": 150,
        "y": 193,
        "r": 32,
        "label": "사라진 사물"
      },
      {
        "id": "s1-d4",
        "x": 115,
        "y": 236,
        "r": 32,
        "label": "밝기 변화"
      },
      {
        "id": "s1-d5",
        "x": 289,
        "y": 244,
        "r": 32,
        "label": "모양 뒤집힘"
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
        "x": 35,
        "y": 43,
        "r": 32,
        "label": "색상 변화"
      },
      {
        "id": "s2-d2",
        "x": 265,
        "y": 107,
        "r": 32,
        "label": "좌우 반전"
      },
      {
        "id": "s2-d3",
        "x": 166,
        "y": 193,
        "r": 32,
        "label": "사라진 사물"
      },
      {
        "id": "s2-d4",
        "x": 115,
        "y": 244,
        "r": 32,
        "label": "밝기 변화"
      },
      {
        "id": "s2-d5",
        "x": 297,
        "y": 244,
        "r": 32,
        "label": "모양 뒤집힘"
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
        "x": 99,
        "y": 67,
        "r": 32,
        "label": "색상 변화"
      },
      {
        "id": "s3-d2",
        "x": 297,
        "y": 83,
        "r": 32,
        "label": "좌우 반전"
      },
      {
        "id": "s3-d3",
        "x": 222,
        "y": 153,
        "r": 32,
        "label": "사라진 사물"
      },
      {
        "id": "s3-d4",
        "x": 115,
        "y": 204,
        "r": 32,
        "label": "밝기 변화"
      },
      {
        "id": "s3-d5",
        "x": 337,
        "y": 196,
        "r": 32,
        "label": "모양 뒤집힘"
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
        "x": 107,
        "y": 107,
        "r": 32,
        "label": "색상 변화"
      },
      {
        "id": "s4-d2",
        "x": 361,
        "y": 107,
        "r": 32,
        "label": "좌우 반전"
      },
      {
        "id": "s4-d3",
        "x": 166,
        "y": 185,
        "r": 32,
        "label": "사라진 사물"
      },
      {
        "id": "s4-d4",
        "x": 83,
        "y": 188,
        "r": 32,
        "label": "밝기 변화"
      },
      {
        "id": "s4-d5",
        "x": 289,
        "y": 188,
        "r": 32,
        "label": "모양 뒤집힘"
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
        "x": 83,
        "y": 35,
        "r": 32,
        "label": "색상 변화"
      },
      {
        "id": "s5-d2",
        "x": 265,
        "y": 75,
        "r": 32,
        "label": "좌우 반전"
      },
      {
        "id": "s5-d3",
        "x": 166,
        "y": 113,
        "r": 32,
        "label": "사라진 사물"
      },
      {
        "id": "s5-d4",
        "x": 107,
        "y": 212,
        "r": 32,
        "label": "밝기 변화"
      },
      {
        "id": "s5-d5",
        "x": 265,
        "y": 220,
        "r": 32,
        "label": "모양 뒤집힘"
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
        "x": 59,
        "y": 51,
        "r": 32,
        "label": "색상 변화"
      },
      {
        "id": "s6-d2",
        "x": 289,
        "y": 75,
        "r": 32,
        "label": "좌우 반전"
      },
      {
        "id": "s6-d3",
        "x": 198,
        "y": 153,
        "r": 32,
        "label": "사라진 사물"
      },
      {
        "id": "s6-d4",
        "x": 107,
        "y": 244,
        "r": 32,
        "label": "밝기 변화"
      },
      {
        "id": "s6-d5",
        "x": 345,
        "y": 180,
        "r": 32,
        "label": "모양 뒤집힘"
      }
    ]
  },
  {
    "id": 7,
    "title": "아늑한 빈티지 도서관",
    "imageA": "/images/spot/stage7.jpg",
    "imageB": "/images/spot/stage7_diff.jpg",
    "diffs": [
      {
        "id": "s7-d1",
        "x": 91,
        "y": 107,
        "r": 25,
        "label": "색상 변화"
      },
      {
        "id": "s7-d2",
        "x": 281,
        "y": 35,
        "r": 25,
        "label": "좌우 반전"
      },
      {
        "id": "s7-d3",
        "x": 206,
        "y": 153,
        "r": 25,
        "label": "사라진 사물"
      },
      {
        "id": "s7-d4",
        "x": 107,
        "y": 180,
        "r": 25,
        "label": "밝기 변화"
      },
      {
        "id": "s7-d5",
        "x": 273,
        "y": 260,
        "r": 25,
        "label": "모양 뒤집힘"
      }
    ]
  },
  {
    "id": 8,
    "title": "네덜란드 튤립 풍차 마을",
    "imageA": "/images/spot/stage8.jpg",
    "imageB": "/images/spot/stage8_diff.jpg",
    "diffs": [
      {
        "id": "s8-d1",
        "x": 59,
        "y": 99,
        "r": 25,
        "label": "색상 변화"
      },
      {
        "id": "s8-d2",
        "x": 273,
        "y": 107,
        "r": 25,
        "label": "좌우 반전"
      },
      {
        "id": "s8-d3",
        "x": 246,
        "y": 193,
        "r": 25,
        "label": "사라진 사물"
      },
      {
        "id": "s8-d4",
        "x": 35,
        "y": 260,
        "r": 25,
        "label": "밝기 변화"
      },
      {
        "id": "s8-d5",
        "x": 329,
        "y": 180,
        "r": 25,
        "label": "모양 뒤집힘"
      }
    ]
  },
  {
    "id": 9,
    "title": "발리 계단식 논 트리하우스",
    "imageA": "/images/spot/stage9.jpg",
    "imageB": "/images/spot/stage9_diff.jpg",
    "diffs": [
      {
        "id": "s9-d1",
        "x": 67,
        "y": 75,
        "r": 25,
        "label": "색상 변화"
      },
      {
        "id": "s9-d2",
        "x": 265,
        "y": 43,
        "r": 25,
        "label": "좌우 반전"
      },
      {
        "id": "s9-d3",
        "x": 222,
        "y": 177,
        "r": 25,
        "label": "사라진 사물"
      },
      {
        "id": "s9-d4",
        "x": 67,
        "y": 204,
        "r": 25,
        "label": "밝기 변화"
      },
      {
        "id": "s9-d5",
        "x": 281,
        "y": 236,
        "r": 25,
        "label": "모양 뒤집힘"
      }
    ]
  },
  {
    "id": 10,
    "title": "베니스 운하와 곤돌라",
    "imageA": "/images/spot/stage10.jpg",
    "imageB": "/images/spot/stage10_diff.jpg",
    "diffs": [
      {
        "id": "s10-d1",
        "x": 91,
        "y": 35,
        "r": 25,
        "label": "색상 변화"
      },
      {
        "id": "s10-d2",
        "x": 361,
        "y": 91,
        "r": 25,
        "label": "좌우 반전"
      },
      {
        "id": "s10-d3",
        "x": 206,
        "y": 161,
        "r": 25,
        "label": "사라진 사물"
      },
      {
        "id": "s10-d4",
        "x": 131,
        "y": 204,
        "r": 25,
        "label": "밝기 변화"
      },
      {
        "id": "s10-d5",
        "x": 313,
        "y": 196,
        "r": 25,
        "label": "모양 뒤집힘"
      }
    ]
  },
  {
    "id": 11,
    "title": "구름 위 하늘 등대",
    "imageA": "/images/spot/stage11.jpg",
    "imageB": "/images/spot/stage11_diff.jpg",
    "diffs": [
      {
        "id": "s11-d1",
        "x": 83,
        "y": 107,
        "r": 25,
        "label": "색상 변화"
      },
      {
        "id": "s11-d2",
        "x": 289,
        "y": 43,
        "r": 25,
        "label": "좌우 반전"
      },
      {
        "id": "s11-d3",
        "x": 222,
        "y": 153,
        "r": 25,
        "label": "사라진 사물"
      },
      {
        "id": "s11-d4",
        "x": 115,
        "y": 188,
        "r": 25,
        "label": "밝기 변화"
      },
      {
        "id": "s11-d5",
        "x": 281,
        "y": 180,
        "r": 25,
        "label": "모양 뒤집힘"
      }
    ]
  },
  {
    "id": 12,
    "title": "햇살 가득한 시골 주방",
    "imageA": "/images/spot/stage12.jpg",
    "imageB": "/images/spot/stage12_diff.jpg",
    "diffs": [
      {
        "id": "s12-d1",
        "x": 43,
        "y": 75,
        "r": 25,
        "label": "색상 변화"
      },
      {
        "id": "s12-d2",
        "x": 313,
        "y": 75,
        "r": 25,
        "label": "좌우 반전"
      },
      {
        "id": "s12-d3",
        "x": 166,
        "y": 145,
        "r": 25,
        "label": "사라진 사물"
      },
      {
        "id": "s12-d4",
        "x": 123,
        "y": 236,
        "r": 25,
        "label": "밝기 변화"
      },
      {
        "id": "s12-d5",
        "x": 337,
        "y": 180,
        "r": 25,
        "label": "모양 뒤집힘"
      }
    ]
  },
  {
    "id": 13,
    "title": "유리 온실 식물원",
    "imageA": "/images/spot/stage13.jpg",
    "imageB": "/images/spot/stage13_diff.jpg",
    "diffs": [
      {
        "id": "s13-d1",
        "x": 99,
        "y": 35,
        "r": 25,
        "label": "색상 변화"
      },
      {
        "id": "s13-d2",
        "x": 337,
        "y": 51,
        "r": 25,
        "label": "좌우 반전"
      },
      {
        "id": "s13-d3",
        "x": 246,
        "y": 113,
        "r": 25,
        "label": "사라진 사물"
      },
      {
        "id": "s13-d4",
        "x": 91,
        "y": 180,
        "r": 25,
        "label": "밝기 변화"
      },
      {
        "id": "s13-d5",
        "x": 305,
        "y": 228,
        "r": 25,
        "label": "모양 뒤집힘"
      }
    ]
  },
  {
    "id": 14,
    "title": "아침 햇살 어촌 항구",
    "imageA": "/images/spot/stage14.jpg",
    "imageB": "/images/spot/stage14_diff.jpg",
    "diffs": [
      {
        "id": "s14-d1",
        "x": 35,
        "y": 107,
        "r": 20,
        "label": "색상 변화"
      },
      {
        "id": "s14-d2",
        "x": 289,
        "y": 107,
        "r": 20,
        "label": "좌우 반전"
      },
      {
        "id": "s14-d3",
        "x": 246,
        "y": 137,
        "r": 20,
        "label": "사라진 사물"
      },
      {
        "id": "s14-d4",
        "x": 83,
        "y": 228,
        "r": 20,
        "label": "밝기 변화"
      },
      {
        "id": "s14-d5",
        "x": 305,
        "y": 180,
        "r": 20,
        "label": "모양 뒤집힘"
      }
    ]
  },
  {
    "id": 15,
    "title": "카파도키아 열기구 새벽",
    "imageA": "/images/spot/stage15.jpg",
    "imageB": "/images/spot/stage15_diff.jpg",
    "diffs": [
      {
        "id": "s15-d1",
        "x": 107,
        "y": 67,
        "r": 20,
        "label": "색상 변화"
      },
      {
        "id": "s15-d2",
        "x": 337,
        "y": 67,
        "r": 20,
        "label": "좌우 반전"
      },
      {
        "id": "s15-d3",
        "x": 158,
        "y": 105,
        "r": 20,
        "label": "사라진 사물"
      },
      {
        "id": "s15-d4",
        "x": 83,
        "y": 236,
        "r": 20,
        "label": "밝기 변화"
      },
      {
        "id": "s15-d5",
        "x": 289,
        "y": 244,
        "r": 20,
        "label": "모양 뒤집힘"
      }
    ]
  },
  {
    "id": 16,
    "title": "바닷속 산호초 왕국",
    "imageA": "/images/spot/stage16.jpg",
    "imageB": "/images/spot/stage16_diff.jpg",
    "diffs": [
      {
        "id": "s16-d1",
        "x": 91,
        "y": 107,
        "r": 20,
        "label": "색상 변화"
      },
      {
        "id": "s16-d2",
        "x": 297,
        "y": 75,
        "r": 20,
        "label": "좌우 반전"
      },
      {
        "id": "s16-d3",
        "x": 174,
        "y": 161,
        "r": 20,
        "label": "사라진 사물"
      },
      {
        "id": "s16-d4",
        "x": 99,
        "y": 260,
        "r": 20,
        "label": "밝기 변화"
      },
      {
        "id": "s16-d5",
        "x": 289,
        "y": 228,
        "r": 20,
        "label": "모양 뒤집힘"
      }
    ]
  },
  {
    "id": 17,
    "title": "스위스 알프스 초원 산장",
    "imageA": "/images/spot/stage17.jpg",
    "imageB": "/images/spot/stage17_diff.jpg",
    "diffs": [
      {
        "id": "s17-d1",
        "x": 75,
        "y": 99,
        "r": 20,
        "label": "색상 변화"
      },
      {
        "id": "s17-d2",
        "x": 265,
        "y": 107,
        "r": 20,
        "label": "좌우 반전"
      },
      {
        "id": "s17-d3",
        "x": 214,
        "y": 169,
        "r": 20,
        "label": "사라진 사물"
      },
      {
        "id": "s17-d4",
        "x": 51,
        "y": 260,
        "r": 20,
        "label": "밝기 변화"
      },
      {
        "id": "s17-d5",
        "x": 305,
        "y": 188,
        "r": 20,
        "label": "모양 뒤집힘"
      }
    ]
  },
  {
    "id": 18,
    "title": "대만 홍등 야시장 골목",
    "imageA": "/images/spot/stage18.jpg",
    "imageB": "/images/spot/stage18_diff.jpg",
    "diffs": [
      {
        "id": "s18-d1",
        "x": 75,
        "y": 83,
        "r": 20,
        "label": "색상 변화"
      },
      {
        "id": "s18-d2",
        "x": 345,
        "y": 67,
        "r": 20,
        "label": "좌우 반전"
      },
      {
        "id": "s18-d3",
        "x": 238,
        "y": 193,
        "r": 20,
        "label": "사라진 사물"
      },
      {
        "id": "s18-d4",
        "x": 83,
        "y": 228,
        "r": 20,
        "label": "밝기 변화"
      },
      {
        "id": "s18-d5",
        "x": 265,
        "y": 196,
        "r": 20,
        "label": "모양 뒤집힘"
      }
    ]
  },
  {
    "id": 19,
    "title": "마스터 · 황혼의 열기구 계곡",
    "imageA": "/images/spot/stage19.jpg",
    "imageB": "/images/spot/stage19_diff.jpg",
    "diffs": [
      {
        "id": "s19-d1",
        "x": 43,
        "y": 59,
        "r": 20,
        "label": "색상 변화"
      },
      {
        "id": "s19-d2",
        "x": 297,
        "y": 59,
        "r": 20,
        "label": "좌우 반전"
      },
      {
        "id": "s19-d3",
        "x": 246,
        "y": 105,
        "r": 20,
        "label": "사라진 사물"
      },
      {
        "id": "s19-d4",
        "x": 99,
        "y": 252,
        "r": 20,
        "label": "밝기 변화"
      },
      {
        "id": "s19-d5",
        "x": 329,
        "y": 252,
        "r": 20,
        "label": "모양 뒤집힘"
      }
    ]
  },
  {
    "id": 20,
    "title": "파이널 · 알프스 정상 전망",
    "imageA": "/images/spot/stage20.jpg",
    "imageB": "/images/spot/stage20_diff.jpg",
    "diffs": [
      {
        "id": "s20-d1",
        "x": 123,
        "y": 107,
        "r": 20,
        "label": "색상 변화"
      },
      {
        "id": "s20-d2",
        "x": 273,
        "y": 99,
        "r": 20,
        "label": "좌우 반전"
      },
      {
        "id": "s20-d3",
        "x": 174,
        "y": 169,
        "r": 20,
        "label": "사라진 사물"
      },
      {
        "id": "s20-d4",
        "x": 83,
        "y": 188,
        "r": 20,
        "label": "밝기 변화"
      },
      {
        "id": "s20-d5",
        "x": 265,
        "y": 260,
        "r": 20,
        "label": "모양 뒤집힘"
      }
    ]
  }
];
