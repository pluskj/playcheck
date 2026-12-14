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
        "x": 111,
        "y": 65,
        "r": 26,
        "label": "사라진 디테일"
      },
      {
        "id": "s1-d2",
        "x": 346,
        "y": 99,
        "r": 26,
        "label": "모양 반전"
      },
      {
        "id": "s1-d3",
        "x": 221,
        "y": 184,
        "r": 26,
        "label": "위치 이동"
      },
      {
        "id": "s1-d4",
        "x": 111,
        "y": 253,
        "r": 26,
        "label": "크기 변화"
      },
      {
        "id": "s1-d5",
        "x": 329,
        "y": 216,
        "r": 26,
        "label": "명암 변화"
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
        "x": 96,
        "y": 66,
        "r": 26,
        "label": "사라진 디테일"
      },
      {
        "id": "s2-d2",
        "x": 345,
        "y": 84,
        "r": 26,
        "label": "모양 반전"
      },
      {
        "id": "s2-d3",
        "x": 208,
        "y": 183,
        "r": 26,
        "label": "위치 이동"
      },
      {
        "id": "s2-d4",
        "x": 82,
        "y": 246,
        "r": 26,
        "label": "크기 변화"
      },
      {
        "id": "s2-d5",
        "x": 312,
        "y": 217,
        "r": 26,
        "label": "명암 변화"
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
        "x": 81,
        "y": 67,
        "r": 26,
        "label": "사라진 디테일"
      },
      {
        "id": "s3-d2",
        "x": 344,
        "y": 69,
        "r": 26,
        "label": "모양 반전"
      },
      {
        "id": "s3-d3",
        "x": 195,
        "y": 182,
        "r": 26,
        "label": "위치 이동"
      },
      {
        "id": "s3-d4",
        "x": 115,
        "y": 239,
        "r": 26,
        "label": "크기 변화"
      },
      {
        "id": "s3-d5",
        "x": 295,
        "y": 218,
        "r": 26,
        "label": "명암 변화"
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
        "x": 124,
        "y": 68,
        "r": 26,
        "label": "사라진 디테일"
      },
      {
        "id": "s4-d2",
        "x": 343,
        "y": 100,
        "r": 26,
        "label": "모양 반전"
      },
      {
        "id": "s4-d3",
        "x": 182,
        "y": 181,
        "r": 26,
        "label": "위치 이동"
      },
      {
        "id": "s4-d4",
        "x": 86,
        "y": 232,
        "r": 26,
        "label": "크기 변화"
      },
      {
        "id": "s4-d5",
        "x": 342,
        "y": 219,
        "r": 26,
        "label": "명암 변화"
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
        "x": 109,
        "y": 69,
        "r": 26,
        "label": "사라진 디테일"
      },
      {
        "id": "s5-d2",
        "x": 342,
        "y": 85,
        "r": 26,
        "label": "모양 반전"
      },
      {
        "id": "s5-d3",
        "x": 223,
        "y": 180,
        "r": 26,
        "label": "위치 이동"
      },
      {
        "id": "s5-d4",
        "x": 119,
        "y": 225,
        "r": 26,
        "label": "크기 변화"
      },
      {
        "id": "s5-d5",
        "x": 325,
        "y": 220,
        "r": 26,
        "label": "명암 변화"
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
        "x": 94,
        "y": 70,
        "r": 26,
        "label": "사라진 디테일"
      },
      {
        "id": "s6-d2",
        "x": 341,
        "y": 70,
        "r": 26,
        "label": "모양 반전"
      },
      {
        "id": "s6-d3",
        "x": 210,
        "y": 179,
        "r": 26,
        "label": "위치 이동"
      },
      {
        "id": "s6-d4",
        "x": 90,
        "y": 218,
        "r": 26,
        "label": "크기 변화"
      },
      {
        "id": "s6-d5",
        "x": 308,
        "y": 221,
        "r": 26,
        "label": "명암 변화"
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
        "x": 79,
        "y": 71,
        "r": 26,
        "label": "사라진 디테일"
      },
      {
        "id": "s7-d2",
        "x": 340,
        "y": 101,
        "r": 26,
        "label": "모양 반전"
      },
      {
        "id": "s7-d3",
        "x": 197,
        "y": 178,
        "r": 26,
        "label": "위치 이동"
      },
      {
        "id": "s7-d4",
        "x": 123,
        "y": 253,
        "r": 26,
        "label": "크기 변화"
      },
      {
        "id": "s7-d5",
        "x": 291,
        "y": 222,
        "r": 26,
        "label": "명암 변화"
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
        "x": 122,
        "y": 72,
        "r": 26,
        "label": "사라진 디테일"
      },
      {
        "id": "s8-d2",
        "x": 339,
        "y": 86,
        "r": 26,
        "label": "모양 반전"
      },
      {
        "id": "s8-d3",
        "x": 184,
        "y": 177,
        "r": 26,
        "label": "위치 이동"
      },
      {
        "id": "s8-d4",
        "x": 94,
        "y": 246,
        "r": 26,
        "label": "크기 변화"
      },
      {
        "id": "s8-d5",
        "x": 338,
        "y": 223,
        "r": 26,
        "label": "명암 변화"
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
        "x": 107,
        "y": 73,
        "r": 26,
        "label": "사라진 디테일"
      },
      {
        "id": "s9-d2",
        "x": 338,
        "y": 71,
        "r": 26,
        "label": "모양 반전"
      },
      {
        "id": "s9-d3",
        "x": 225,
        "y": 176,
        "r": 26,
        "label": "위치 이동"
      },
      {
        "id": "s9-d4",
        "x": 127,
        "y": 239,
        "r": 26,
        "label": "크기 변화"
      },
      {
        "id": "s9-d5",
        "x": 321,
        "y": 224,
        "r": 26,
        "label": "명암 변화"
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
        "x": 92,
        "y": 74,
        "r": 26,
        "label": "사라진 디테일"
      },
      {
        "id": "s10-d2",
        "x": 337,
        "y": 102,
        "r": 26,
        "label": "모양 반전"
      },
      {
        "id": "s10-d3",
        "x": 212,
        "y": 175,
        "r": 26,
        "label": "위치 이동"
      },
      {
        "id": "s10-d4",
        "x": 98,
        "y": 232,
        "r": 26,
        "label": "크기 변화"
      },
      {
        "id": "s10-d5",
        "x": 304,
        "y": 225,
        "r": 26,
        "label": "명암 변화"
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
        "x": 77,
        "y": 75,
        "r": 26,
        "label": "사라진 디테일"
      },
      {
        "id": "s11-d2",
        "x": 336,
        "y": 87,
        "r": 26,
        "label": "모양 반전"
      },
      {
        "id": "s11-d3",
        "x": 199,
        "y": 174,
        "r": 26,
        "label": "위치 이동"
      },
      {
        "id": "s11-d4",
        "x": 131,
        "y": 225,
        "r": 26,
        "label": "크기 변화"
      },
      {
        "id": "s11-d5",
        "x": 287,
        "y": 226,
        "r": 26,
        "label": "명암 변화"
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
        "x": 120,
        "y": 76,
        "r": 26,
        "label": "사라진 디테일"
      },
      {
        "id": "s12-d2",
        "x": 335,
        "y": 72,
        "r": 26,
        "label": "모양 반전"
      },
      {
        "id": "s12-d3",
        "x": 186,
        "y": 173,
        "r": 26,
        "label": "위치 이동"
      },
      {
        "id": "s12-d4",
        "x": 102,
        "y": 218,
        "r": 26,
        "label": "크기 변화"
      },
      {
        "id": "s12-d5",
        "x": 334,
        "y": 227,
        "r": 26,
        "label": "명암 변화"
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
        "x": 105,
        "y": 77,
        "r": 22,
        "label": "사라진 디테일"
      },
      {
        "id": "s13-d2",
        "x": 334,
        "y": 103,
        "r": 22,
        "label": "모양 반전"
      },
      {
        "id": "s13-d3",
        "x": 227,
        "y": 172,
        "r": 22,
        "label": "위치 이동"
      },
      {
        "id": "s13-d4",
        "x": 135,
        "y": 253,
        "r": 22,
        "label": "크기 변화"
      },
      {
        "id": "s13-d5",
        "x": 317,
        "y": 228,
        "r": 22,
        "label": "명암 변화"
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
        "x": 90,
        "y": 78,
        "r": 22,
        "label": "사라진 디테일"
      },
      {
        "id": "s14-d2",
        "x": 333,
        "y": 88,
        "r": 22,
        "label": "모양 반전"
      },
      {
        "id": "s14-d3",
        "x": 214,
        "y": 171,
        "r": 22,
        "label": "위치 이동"
      },
      {
        "id": "s14-d4",
        "x": 106,
        "y": 246,
        "r": 22,
        "label": "크기 변화"
      },
      {
        "id": "s14-d5",
        "x": 300,
        "y": 229,
        "r": 22,
        "label": "명암 변화"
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
        "x": 75,
        "y": 79,
        "r": 22,
        "label": "사라진 디테일"
      },
      {
        "id": "s15-d2",
        "x": 332,
        "y": 73,
        "r": 22,
        "label": "모양 반전"
      },
      {
        "id": "s15-d3",
        "x": 201,
        "y": 170,
        "r": 22,
        "label": "위치 이동"
      },
      {
        "id": "s15-d4",
        "x": 139,
        "y": 239,
        "r": 22,
        "label": "크기 변화"
      },
      {
        "id": "s15-d5",
        "x": 283,
        "y": 230,
        "r": 22,
        "label": "명암 변화"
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
        "x": 118,
        "y": 80,
        "r": 22,
        "label": "사라진 디테일"
      },
      {
        "id": "s16-d2",
        "x": 331,
        "y": 104,
        "r": 22,
        "label": "모양 반전"
      },
      {
        "id": "s16-d3",
        "x": 188,
        "y": 169,
        "r": 22,
        "label": "위치 이동"
      },
      {
        "id": "s16-d4",
        "x": 110,
        "y": 232,
        "r": 22,
        "label": "크기 변화"
      },
      {
        "id": "s16-d5",
        "x": 330,
        "y": 231,
        "r": 22,
        "label": "명암 변화"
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
        "x": 103,
        "y": 81,
        "r": 22,
        "label": "사라진 디테일"
      },
      {
        "id": "s17-d2",
        "x": 330,
        "y": 89,
        "r": 22,
        "label": "모양 반전"
      },
      {
        "id": "s17-d3",
        "x": 229,
        "y": 168,
        "r": 22,
        "label": "위치 이동"
      },
      {
        "id": "s17-d4",
        "x": 81,
        "y": 225,
        "r": 22,
        "label": "크기 변화"
      },
      {
        "id": "s17-d5",
        "x": 313,
        "y": 232,
        "r": 22,
        "label": "명암 변화"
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
        "x": 88,
        "y": 82,
        "r": 22,
        "label": "사라진 디테일"
      },
      {
        "id": "s18-d2",
        "x": 329,
        "y": 74,
        "r": 22,
        "label": "모양 반전"
      },
      {
        "id": "s18-d3",
        "x": 216,
        "y": 167,
        "r": 22,
        "label": "위치 이동"
      },
      {
        "id": "s18-d4",
        "x": 114,
        "y": 218,
        "r": 22,
        "label": "크기 변화"
      },
      {
        "id": "s18-d5",
        "x": 296,
        "y": 233,
        "r": 22,
        "label": "명암 변화"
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
        "x": 73,
        "y": 83,
        "r": 22,
        "label": "사라진 디테일"
      },
      {
        "id": "s19-d2",
        "x": 328,
        "y": 105,
        "r": 22,
        "label": "모양 반전"
      },
      {
        "id": "s19-d3",
        "x": 203,
        "y": 166,
        "r": 22,
        "label": "위치 이동"
      },
      {
        "id": "s19-d4",
        "x": 85,
        "y": 253,
        "r": 22,
        "label": "크기 변화"
      },
      {
        "id": "s19-d5",
        "x": 343,
        "y": 234,
        "r": 22,
        "label": "명암 변화"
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
        "x": 116,
        "y": 84,
        "r": 22,
        "label": "사라진 디테일"
      },
      {
        "id": "s20-d2",
        "x": 327,
        "y": 90,
        "r": 22,
        "label": "모양 반전"
      },
      {
        "id": "s20-d3",
        "x": 190,
        "y": 165,
        "r": 22,
        "label": "위치 이동"
      },
      {
        "id": "s20-d4",
        "x": 118,
        "y": 246,
        "r": 22,
        "label": "크기 변화"
      },
      {
        "id": "s20-d5",
        "x": 326,
        "y": 235,
        "r": 22,
        "label": "명암 변화"
      }
    ]
  }
];
