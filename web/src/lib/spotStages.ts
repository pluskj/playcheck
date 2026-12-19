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
        "x": 343,
        "y": 46,
        "r": 26,
        "label": "사라진 랜턴"
      },
      {
        "id": "s1-d2",
        "x": 251,
        "y": 247,
        "r": 26,
        "label": "사라진 나무 상자"
      },
      {
        "id": "s1-d3",
        "x": 82,
        "y": 199,
        "r": 26,
        "label": "밤하늘 초승달"
      },
      {
        "id": "s1-d4",
        "x": 138,
        "y": 190,
        "r": 26,
        "label": "텐트 불빛 색"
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
        "x": 18,
        "y": 175,
        "r": 26,
        "label": "사라진 고양이"
      },
      {
        "id": "s2-d2",
        "x": 18,
        "y": 234,
        "r": 26,
        "label": "파라솔 줄무늬 색"
      },
      {
        "id": "s2-d3",
        "x": 268,
        "y": 224,
        "r": 26,
        "label": "사라진 요트"
      },
      {
        "id": "s2-d4",
        "x": 42,
        "y": 114,
        "r": 26,
        "label": "사라진 레몬나무"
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
        "x": 109,
        "y": 69,
        "r": 26,
        "label": "사라진 석등"
      },
      {
        "id": "s3-d2",
        "x": 339,
        "y": 172,
        "r": 26,
        "label": "연못 잉어"
      },
      {
        "id": "s3-d3",
        "x": 342,
        "y": 243,
        "r": 26,
        "label": "하늘 초승달"
      },
      {
        "id": "s3-d4",
        "x": 151,
        "y": 18,
        "r": 26,
        "label": "단풍 가지"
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
        "x": 71,
        "y": 27,
        "r": 26,
        "label": "꺼진 창문 불빛"
      },
      {
        "id": "s4-d2",
        "x": 382,
        "y": 179,
        "r": 26,
        "label": "사라진 소나무"
      },
      {
        "id": "s4-d3",
        "x": 382,
        "y": 225,
        "r": 26,
        "label": "하늘 보름달"
      },
      {
        "id": "s4-d4",
        "x": 248,
        "y": 32,
        "r": 26,
        "label": "오로라 색상"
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
        "x": 197,
        "y": 18,
        "r": 26,
        "label": "사라진 자전거"
      },
      {
        "id": "s5-d2",
        "x": 85,
        "y": 100,
        "r": 26,
        "label": "어닝 차양 색상"
      },
      {
        "id": "s5-d3",
        "x": 86,
        "y": 255,
        "r": 26,
        "label": "창가 꽃화분"
      },
      {
        "id": "s5-d4",
        "x": 70,
        "y": 171,
        "r": 26,
        "label": "진열장 바게트"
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
        "x": 301,
        "y": 251,
        "r": 26,
        "label": "강 위 오리들"
      },
      {
        "id": "s6-d2",
        "x": 341,
        "y": 158,
        "r": 26,
        "label": "피크닉 돗자리 색"
      },
      {
        "id": "s6-d3",
        "x": 89,
        "y": 42,
        "r": 26,
        "label": "강 건너 정자"
      },
      {
        "id": "s6-d4",
        "x": 356,
        "y": 265,
        "r": 26,
        "label": "노란 나비"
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
        "x": 329,
        "y": 257,
        "r": 26,
        "label": "잠자는 고양이"
      },
      {
        "id": "s7-d2",
        "x": 311,
        "y": 66,
        "r": 26,
        "label": "안락의자 색상"
      },
      {
        "id": "s7-d3",
        "x": 266,
        "y": 135,
        "r": 26,
        "label": "꺼진 벽등"
      },
      {
        "id": "s7-d4",
        "x": 382,
        "y": 219,
        "r": 26,
        "label": "창밖 초승달"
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
        "x": 348,
        "y": 150,
        "r": 26,
        "label": "풍차 옆 오두막"
      },
      {
        "id": "s8-d2",
        "x": 249,
        "y": 41,
        "r": 26,
        "label": "보라색 튤립 줄"
      },
      {
        "id": "s8-d3",
        "x": 372,
        "y": 195,
        "r": 26,
        "label": "하늘색 풍차 날개"
      },
      {
        "id": "s8-d4",
        "x": 238,
        "y": 85,
        "r": 26,
        "label": "사라진 구름"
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
        "x": 163,
        "y": 130,
        "r": 26,
        "label": "사라진 랜턴 불빛"
      },
      {
        "id": "s9-d2",
        "x": 356,
        "y": 116,
        "r": 26,
        "label": "오른쪽 야자수"
      },
      {
        "id": "s9-d3",
        "x": 97,
        "y": 135,
        "r": 26,
        "label": "언덕 위 황금 태양"
      },
      {
        "id": "s9-d4",
        "x": 228,
        "y": 131,
        "r": 26,
        "label": "초가 지붕 색상"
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
        "x": 109,
        "y": 258,
        "r": 26,
        "label": "사라진 곤돌라"
      },
      {
        "id": "s10-d2",
        "x": 34,
        "y": 243,
        "r": 26,
        "label": "노란색 건물 외벽"
      },
      {
        "id": "s10-d3",
        "x": 205,
        "y": 149,
        "r": 26,
        "label": "돌다리 위 꽃화분"
      },
      {
        "id": "s10-d4",
        "x": 48,
        "y": 282,
        "r": 26,
        "label": "하늘 위 갈매기"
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
        "x": 183,
        "y": 55,
        "r": 26,
        "label": "꺼진 등대 불빛"
      },
      {
        "id": "s11-d2",
        "x": 346,
        "y": 177,
        "r": 26,
        "label": "사라진 갈매기"
      },
      {
        "id": "s11-d3",
        "x": 106,
        "y": 40,
        "r": 26,
        "label": "파란색 오두막 지붕"
      },
      {
        "id": "s11-d4",
        "x": 226,
        "y": 132,
        "r": 26,
        "label": "하늘 초승달"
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
        "x": 382,
        "y": 201,
        "r": 26,
        "label": "색상 변화"
      },
      {
        "id": "s12-d2",
        "x": 18,
        "y": 178,
        "r": 26,
        "label": "좌우 반전"
      },
      {
        "id": "s12-d3",
        "x": 291,
        "y": 120,
        "r": 26,
        "label": "사라진 사물"
      },
      {
        "id": "s12-d4",
        "x": 34,
        "y": 250,
        "r": 26,
        "label": "밝기 변화"
      },
      {
        "id": "s12-d5",
        "x": 183,
        "y": 136,
        "r": 26,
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
        "x": 231,
        "y": 229,
        "r": 26,
        "label": "사라진 돌분수"
      },
      {
        "id": "s13-d2",
        "x": 50,
        "y": 248,
        "r": 26,
        "label": "노란 레몬 열매"
      },
      {
        "id": "s13-d3",
        "x": 288,
        "y": 221,
        "r": 26,
        "label": "천장 덩굴 화분"
      },
      {
        "id": "s13-d4",
        "x": 235,
        "y": 127,
        "r": 26,
        "label": "파란 나비"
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
        "x": 154,
        "y": 192,
        "r": 26,
        "label": "색상 변화"
      },
      {
        "id": "s14-d2",
        "x": 95,
        "y": 109,
        "r": 26,
        "label": "좌우 반전"
      },
      {
        "id": "s14-d3",
        "x": 322,
        "y": 201,
        "r": 26,
        "label": "사라진 사물"
      },
      {
        "id": "s14-d4",
        "x": 30,
        "y": 108,
        "r": 26,
        "label": "밝기 변화"
      },
      {
        "id": "s14-d5",
        "x": 377,
        "y": 244,
        "r": 26,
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
        "x": 18,
        "y": 154,
        "r": 26,
        "label": "색상 변화"
      },
      {
        "id": "s15-d2",
        "x": 30,
        "y": 92,
        "r": 26,
        "label": "좌우 반전"
      },
      {
        "id": "s15-d3",
        "x": 96,
        "y": 113,
        "r": 26,
        "label": "사라진 사물"
      },
      {
        "id": "s15-d4",
        "x": 295,
        "y": 273,
        "r": 26,
        "label": "밝기 변화"
      },
      {
        "id": "s15-d5",
        "x": 225,
        "y": 101,
        "r": 26,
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
        "x": 267,
        "y": 254,
        "r": 26,
        "label": "색상 변화"
      },
      {
        "id": "s16-d2",
        "x": 61,
        "y": 229,
        "r": 26,
        "label": "좌우 반전"
      },
      {
        "id": "s16-d3",
        "x": 217,
        "y": 103,
        "r": 26,
        "label": "사라진 사물"
      },
      {
        "id": "s16-d4",
        "x": 39,
        "y": 177,
        "r": 26,
        "label": "밝기 변화"
      },
      {
        "id": "s16-d5",
        "x": 319,
        "y": 68,
        "r": 26,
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
        "x": 295,
        "y": 93,
        "r": 26,
        "label": "색상 변화"
      },
      {
        "id": "s17-d2",
        "x": 154,
        "y": 165,
        "r": 26,
        "label": "좌우 반전"
      },
      {
        "id": "s17-d3",
        "x": 327,
        "y": 205,
        "r": 26,
        "label": "사라진 사물"
      },
      {
        "id": "s17-d4",
        "x": 27,
        "y": 238,
        "r": 26,
        "label": "밝기 변화"
      },
      {
        "id": "s17-d5",
        "x": 325,
        "y": 34,
        "r": 26,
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
        "x": 185,
        "y": 47,
        "r": 26,
        "label": "색상 변화"
      },
      {
        "id": "s18-d2",
        "x": 53,
        "y": 46,
        "r": 26,
        "label": "좌우 반전"
      },
      {
        "id": "s18-d3",
        "x": 352,
        "y": 271,
        "r": 26,
        "label": "사라진 사물"
      },
      {
        "id": "s18-d4",
        "x": 121,
        "y": 249,
        "r": 26,
        "label": "밝기 변화"
      },
      {
        "id": "s18-d5",
        "x": 322,
        "y": 150,
        "r": 26,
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
        "x": 217,
        "y": 22,
        "r": 26,
        "label": "색상 변화"
      },
      {
        "id": "s19-d2",
        "x": 113,
        "y": 116,
        "r": 26,
        "label": "좌우 반전"
      },
      {
        "id": "s19-d3",
        "x": 240,
        "y": 178,
        "r": 26,
        "label": "사라진 사물"
      },
      {
        "id": "s19-d4",
        "x": 371,
        "y": 154,
        "r": 26,
        "label": "밝기 변화"
      },
      {
        "id": "s19-d5",
        "x": 97,
        "y": 282,
        "r": 26,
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
        "x": 270,
        "y": 53,
        "r": 26,
        "label": "색상 변화"
      },
      {
        "id": "s20-d2",
        "x": 194,
        "y": 281,
        "r": 26,
        "label": "좌우 반전"
      },
      {
        "id": "s20-d3",
        "x": 355,
        "y": 279,
        "r": 26,
        "label": "사라진 사물"
      },
      {
        "id": "s20-d4",
        "x": 84,
        "y": 186,
        "r": 26,
        "label": "밝기 변화"
      },
      {
        "id": "s20-d5",
        "x": 197,
        "y": 168,
        "r": 26,
        "label": "모양 뒤집힘"
      }
    ]
  }
];
