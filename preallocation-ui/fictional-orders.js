window.preallocationOrders = [
  {
    "id": "YP-TEST-001",
    "so": "DEMO-BKG-001",
    "customer": "星笺样例贸易1部",
    "owner": "星帆样例船务1部",
    "docs": {
      "system": {
        "so": "DEMO-BKG-001",
        "receipt": "星汐湾港（演示区1）",
        "pol": "星汐湾港（演示区1）",
        "pod": null,
        "destination": null,
        "containers": "2×40HQ",
        "vessel_voyage": "FABLE LANTERN 1A D101E",
        "etd": "2029-03-30",
        "commodity": null,
        "cargo_nature": "普通干货",
        "weight": "16943.0",
        "contract": "FC-001-1"
      },
      "instruction": {
        "so": null,
        "receipt": "星汐湾港（演示区1）",
        "pol": "星汐湾港（演示区1）",
        "pod": "霁岚港（演示区1）",
        "destination": "晴礁外港（演示区1）",
        "containers": "2×40HQ",
        "vessel_voyage": null,
        "etd": null,
        "commodity": "木制展示架",
        "cargo_nature": null,
        "weight": "16943.0",
        "contract": null
      },
      "bc": {
        "so": "DEMO-BKG-001",
        "receipt": "星汐湾港（演示区1）",
        "pol": "星汐湾港（演示区1）",
        "pod": "霁岚港（演示区1）",
        "destination": "晴礁外港（演示区1）",
        "containers": "2×40HQ",
        "vessel_voyage": "FABLE LANTERN 1A D101E",
        "etd": "2029-03-25",
        "commodity": "木制展示用品",
        "cargo_nature": "General dry cargo",
        "weight": "16943.0",
        "contract": "FC-001-1"
      },
      "mail_update": {
        "closeVGMTi": "2029-03-27 12:00:00",
        "closeBillTi": "2029-03-27 09:00:00"
      }
    },
    "labels": {
      "so": "SO／订舱号",
      "receipt": "收货地",
      "pol": "起运港",
      "pod": "卸货港",
      "destination": "目的地",
      "containers": "箱型箱量",
      "vessel_voyage": "船名航次",
      "etd": "开船时间",
      "commodity": "品名",
      "cargo_nature": "货物性质",
      "weight": "重量",
      "contract": "合约号",
      "closeVGMTi": "截VGM时间",
      "closeBillTi": "截单时间"
    },
    "cutoff": "2029-03-27 09:00:00",
    "title": "船期更新与补料时间",
    "to": "booking1@example.invalid",
    "cc": "docs1@example.invalid",
    "reviewed": {
      "etd": [
        null,
        "2029-03-30",
        "2029-03-25"
      ],
      "commodity": [
        "木制展示架",
        null,
        "木制展示用品"
      ],
      "cargo_nature": [
        null,
        "普通干货",
        "General dry cargo"
      ]
    }
  },
  {
    "id": "YP-TEST-002",
    "so": "DEMO-BKG-002",
    "customer": "星笺样例贸易2部",
    "owner": "星帆样例船务2部",
    "docs": {
      "system": {
        "so": "DEMO-BKG-002",
        "receipt": "星汐湾港（演示区2）",
        "pol": "星汐湾港（演示区2）",
        "pod": null,
        "destination": null,
        "containers": "3×40HQ",
        "vessel_voyage": "FABLE LANTERN 2A D201E",
        "etd": "2029-04-06",
        "commodity": null,
        "cargo_nature": "普通干货",
        "weight": "10491.125",
        "contract": "FC-002-1"
      },
      "instruction": {
        "so": null,
        "receipt": null,
        "pol": "星汐湾港（演示区2）",
        "pod": "霁岚港（演示区2）",
        "destination": null,
        "containers": "3×40HQ",
        "vessel_voyage": null,
        "etd": null,
        "commodity": "竹制陈列盒",
        "cargo_nature": null,
        "weight": "11318.0",
        "contract": null
      },
      "bc": {
        "so": "DEMO-BKG-002",
        "receipt": "星汐湾港（演示区2）",
        "pol": "星汐湾港（演示区2）",
        "pod": "霁岚港（演示区2）",
        "destination": "霁岚港（演示区2）",
        "containers": "3×40HQ",
        "vessel_voyage": "FABLE LANTERN 2A D201E",
        "etd": "2029-04-06",
        "commodity": "软木包装垫",
        "cargo_nature": null,
        "weight": "6593.0",
        "contract": "FC-002-1"
      },
      "mail_update": {
        "closeVGMTi": "2029-04-04 15:00:00",
        "closeBillTi": "2029-04-03 11:00:00"
      }
    },
    "labels": {
      "so": "SO／订舱号",
      "receipt": "收货地",
      "pol": "起运港",
      "pod": "卸货港",
      "destination": "目的地",
      "containers": "箱型箱量",
      "vessel_voyage": "船名航次",
      "etd": "开船时间",
      "commodity": "品名",
      "cargo_nature": "货物性质",
      "weight": "重量",
      "contract": "合约号",
      "closeVGMTi": "截VGM时间",
      "closeBillTi": "截单时间"
    },
    "cutoff": "2029-04-03 11:00:00",
    "title": "同轮三封人工邮件",
    "to": "booking2@example.invalid",
    "cc": "docs2@example.invalid",
    "reviewed": {
      "commodity": [
        "竹制陈列盒",
        null,
        "软木包装垫"
      ],
      "weight": [
        "11318.0",
        "10491.125",
        "6593.0"
      ]
    }
  },
  {
    "id": "YP-TEST-003",
    "so": "DEMO-BKG-003",
    "customer": "星笺样例贸易3部",
    "owner": "星帆样例船务3部",
    "docs": {
      "system": {
        "so": "DEMO-BKG-003",
        "receipt": "星汐湾港（演示区3）",
        "pol": "星汐湾港（演示区3）",
        "pod": null,
        "destination": null,
        "containers": "4×40HQ",
        "vessel_voyage": "FABLE LANTERN 3A D301E",
        "etd": "2029-04-13",
        "commodity": null,
        "cargo_nature": "普通干货",
        "weight": "10430.375",
        "contract": "FC-003-1"
      },
      "instruction": {
        "so": null,
        "receipt": null,
        "pol": "星汐湾港（演示区3）",
        "pod": "霁岚港（演示区3）",
        "destination": "霁岚港（演示区3）",
        "containers": "4×40HQ",
        "vessel_voyage": "FABLE LANTERN 3B D302E",
        "etd": null,
        "commodity": "软木包装垫",
        "cargo_nature": null,
        "weight": "10430.375",
        "contract": null
      },
      "bc": {
        "so": "DEMO-BKG-003",
        "receipt": "星汐湾港（演示区3）",
        "pol": "星汐湾港（演示区3）",
        "pod": "霁岚港（演示区3）",
        "destination": "霁岚港（演示区3）",
        "containers": "4×40HQ",
        "vessel_voyage": "FABLE LANTERN 3A D301E",
        "etd": "2029-04-13",
        "commodity": null,
        "cargo_nature": null,
        "weight": null,
        "contract": "FC-003-1"
      },
      "mail_update": {}
    },
    "labels": {
      "so": "SO／订舱号",
      "receipt": "收货地",
      "pol": "起运港",
      "pod": "卸货港",
      "destination": "目的地",
      "containers": "箱型箱量",
      "vessel_voyage": "船名航次",
      "etd": "开船时间",
      "commodity": "品名",
      "cargo_nature": "货物性质",
      "weight": "重量",
      "contract": "合约号"
    },
    "cutoff": "2029-04-10 15:00:00",
    "title": "相同收抄名单与不同附件",
    "to": "booking3@example.invalid",
    "cc": "docs3@example.invalid",
    "reviewed": {
      "vessel_voyage": [
        "FABLE LANTERN 3B D302E",
        "FABLE LANTERN 3A D301E",
        "FABLE LANTERN 3A D301E"
      ]
    }
  },
  {
    "id": "YP-TEST-004",
    "so": "DEMO-BKG-004",
    "customer": "星笺样例贸易4部",
    "owner": "星帆样例船务4部",
    "docs": {
      "system": {
        "so": "DEMO-BKG-004",
        "receipt": "星汐湾港（演示区4）",
        "pol": "星汐湾港（演示区4）",
        "pod": null,
        "destination": null,
        "containers": "5×40HQ",
        "vessel_voyage": "FABLE LANTERN 4B D402E",
        "etd": "2029-05-08",
        "commodity": null,
        "cargo_nature": "普通干货",
        "weight": "20329.25",
        "contract": "FC-004-1"
      },
      "instruction": {
        "so": null,
        "receipt": null,
        "pol": "星汐湾港区（演示区4）",
        "pod": null,
        "destination": "晴礁外港（演示区4）",
        "containers": "5×40HQ",
        "vessel_voyage": null,
        "etd": "2029-04-25",
        "commodity": "竹制陈列盒",
        "cargo_nature": null,
        "weight": "26966.75",
        "contract": null
      },
      "bc": {
        "so": "DEMO-BKG-004",
        "receipt": null,
        "pol": "星汐湾港（演示区4）",
        "pod": "晴礁外港（演示区4）",
        "destination": null,
        "containers": "5×40HQ",
        "vessel_voyage": "FABLE LANTERN 4A D401E",
        "etd": "2029-04-25",
        "commodity": "软木包装垫",
        "cargo_nature": "General dry cargo",
        "weight": "24705.5",
        "contract": null
      },
      "mail_update": {
        "vessel_voyage": "FABLE LANTERN 4B D402E",
        "etd": "2029-05-08 23:00:00",
        "船名": "FABLE LANTERN 4B",
        "航次": "D402E"
      }
    },
    "labels": {
      "so": "SO／订舱号",
      "receipt": "收货地",
      "pol": "起运港",
      "pod": "卸货港",
      "destination": "目的地",
      "containers": "箱型箱量",
      "vessel_voyage": "船名航次",
      "etd": "开船时间",
      "commodity": "品名",
      "cargo_nature": "货物性质",
      "weight": "重量",
      "contract": "合约号",
      "船名": "船名",
      "航次": "航次"
    },
    "cutoff": "2029-05-05 15:00:00",
    "title": "换船通知与订舱附件",
    "to": "booking4@example.invalid",
    "cc": "docs4@example.invalid",
    "reviewed": {
      "pol": [
        "星汐湾港区（演示区4）",
        "星汐湾港（演示区4）",
        "星汐湾港（演示区4）"
      ],
      "vessel_voyage": [
        null,
        "FABLE LANTERN 4B D402E",
        "FABLE LANTERN 4A D401E"
      ],
      "etd": [
        "2029-04-25",
        "2029-05-08",
        "2029-04-25"
      ],
      "commodity": [
        "竹制陈列盒",
        null,
        "软木包装垫"
      ],
      "cargo_nature": [
        null,
        "普通干货",
        "General dry cargo"
      ],
      "weight": [
        "26966.75",
        "20329.25",
        "24705.5"
      ]
    }
  },
  {
    "id": "YP-TEST-005",
    "so": "DEMO-BKG-005",
    "customer": "星笺样例贸易5部",
    "owner": "星帆样例船务5部",
    "docs": {
      "system": {
        "so": "DEMO-BKG-005",
        "receipt": "星汐湾港（演示区5）",
        "pol": "星汐湾港（演示区5）",
        "pod": null,
        "destination": null,
        "containers": "6×40NOR",
        "vessel_voyage": "FABLE LANTERN 5A D501E",
        "etd": "2029-03-22",
        "commodity": null,
        "cargo_nature": "普通干货",
        "weight": "29655.5",
        "contract": "FC-005-1"
      },
      "instruction": {
        "so": null,
        "receipt": null,
        "pol": "星汐湾港（演示区5）",
        "pod": "霁岚港（演示区5）",
        "destination": "霁岚港（演示区5）",
        "containers": "6×40NOR",
        "vessel_voyage": null,
        "etd": null,
        "commodity": "软木包装垫",
        "cargo_nature": null,
        "weight": "31568.0",
        "contract": null
      },
      "bc": {
        "so": "DEMO-BKG-005",
        "receipt": "星汐湾港（演示区5）",
        "pol": "星汐湾港（演示区5）",
        "pod": "霁岚港（演示区5）",
        "destination": null,
        "containers": "6×40HQ",
        "vessel_voyage": "FABLE LANTERN 5A D501E",
        "etd": "2029-03-21",
        "commodity": null,
        "cargo_nature": null,
        "weight": null,
        "contract": "FC-005-1"
      },
      "mail_update": {}
    },
    "labels": {
      "so": "SO／订舱号",
      "receipt": "收货地",
      "pol": "起运港",
      "pod": "卸货港",
      "destination": "目的地",
      "containers": "箱型箱量",
      "vessel_voyage": "船名航次",
      "etd": "开船时间",
      "commodity": "品名",
      "cargo_nature": "货物性质",
      "weight": "重量",
      "contract": "合约号"
    },
    "cutoff": "2029-03-19 15:00:00",
    "title": "40NOR 货物资料",
    "to": "booking5@example.invalid",
    "cc": "docs5@example.invalid",
    "reviewed": {
      "containers": [
        "6×40NOR",
        "6×40NOR",
        "6×40HQ"
      ],
      "etd": [
        null,
        "2029-03-22",
        "2029-03-21"
      ],
      "weight": [
        "31568.0",
        "29655.5",
        null
      ]
    }
  },
  {
    "id": "YP-TEST-006",
    "so": "DEMO-BKG-006",
    "customer": "星笺样例贸易6部",
    "owner": "星帆样例船务6部",
    "docs": {
      "system": {
        "so": "DEMO-BKG-006",
        "receipt": "星汐湾港（演示区6）",
        "pol": "星汐湾港（演示区6）",
        "pod": null,
        "destination": null,
        "containers": "7×45HQ",
        "vessel_voyage": "FABLE LANTERN 6A D601E",
        "etd": "2029-05-23",
        "commodity": null,
        "cargo_nature": "普通干货",
        "weight": "31394.548",
        "contract": "FC-006-1"
      },
      "instruction": {
        "so": null,
        "receipt": null,
        "pol": "星汐湾港（演示区6）",
        "pod": "霁岚港（演示区6）",
        "destination": "霁岚港（演示区6）",
        "containers": "7×45HQ",
        "vessel_voyage": null,
        "etd": null,
        "commodity": "竹制陈列盒",
        "cargo_nature": null,
        "weight": "28193.0",
        "contract": null
      },
      "bc": {
        "so": "DEMO-BKG-006",
        "receipt": null,
        "pol": "星汐湾港（演示区6）",
        "pod": "霁岚港（演示区6）",
        "destination": null,
        "containers": "7×45HC",
        "vessel_voyage": "FABLE LANTERN 6A D601E",
        "etd": "2029-05-23",
        "commodity": "软木包装垫",
        "cargo_nature": null,
        "weight": "90.162",
        "contract": null
      },
      "mail_update": {
        "vessel_voyage": "FABLE LANTERN 6A D601E",
        "etd": "2029-05-23 19:00:00",
        "船名": "FABLE LANTERN 6A",
        "航次": "D601E"
      }
    },
    "labels": {
      "so": "SO／订舱号",
      "receipt": "收货地",
      "pol": "起运港",
      "pod": "卸货港",
      "destination": "目的地",
      "containers": "箱型箱量",
      "vessel_voyage": "船名航次",
      "etd": "开船时间",
      "commodity": "品名",
      "cargo_nature": "货物性质",
      "weight": "重量",
      "contract": "合约号",
      "船名": "船名",
      "航次": "航次"
    },
    "cutoff": "2029-05-20 15:00:00",
    "title": "对客 SO 与人工附件船名不同",
    "to": "booking6@example.invalid",
    "cc": "docs6@example.invalid",
    "reviewed": {
      "containers": [
        "7×45HQ",
        "7×45HQ",
        "7×45HC"
      ],
      "commodity": [
        "竹制陈列盒",
        null,
        "软木包装垫"
      ],
      "weight": [
        "28193.0",
        "31394.548",
        "90.162"
      ]
    }
  },
  {
    "id": "YP-TEST-007",
    "so": "DEMO-BKG-007",
    "customer": "星笺样例贸易7部",
    "owner": "星帆样例船务7部",
    "docs": {
      "system": {
        "so": "DEMO-BKG-007",
        "receipt": "星汐湾港（演示区7）",
        "pol": "星汐湾港（演示区7）",
        "pod": null,
        "destination": null,
        "containers": "8×40HQ",
        "vessel_voyage": "FABLE LANTERN 7A D701E",
        "etd": "2029-05-27",
        "commodity": null,
        "cargo_nature": "普通干货",
        "weight": "13189.91",
        "contract": "FC-007-1"
      },
      "instruction": {
        "so": null,
        "receipt": null,
        "pol": "星汐湾港（演示区7）",
        "pod": "霁岚港（演示区7）",
        "destination": "霁岚港（演示区7）",
        "containers": "8×40HQ",
        "vessel_voyage": null,
        "etd": null,
        "commodity": "木制展示架",
        "cargo_nature": null,
        "weight": "6818.0",
        "contract": null
      },
      "bc": {
        "so": "DEMO-BKG-007",
        "receipt": "星汐湾港（演示区7）",
        "pol": "星汐湾港（演示区7）",
        "pod": "霁岚港（演示区7）",
        "destination": "霁岚港（演示区7）",
        "containers": "8×40HQ",
        "vessel_voyage": "FABLE LANTERN 7A D701E",
        "etd": "2029-05-21",
        "commodity": "木制展示用品",
        "cargo_nature": null,
        "weight": null,
        "contract": "FC-007-1"
      },
      "mail_update": {}
    },
    "labels": {
      "so": "SO／订舱号",
      "receipt": "收货地",
      "pol": "起运港",
      "pod": "卸货港",
      "destination": "目的地",
      "containers": "箱型箱量",
      "vessel_voyage": "船名航次",
      "etd": "开船时间",
      "commodity": "品名",
      "cargo_nature": "货物性质",
      "weight": "重量",
      "contract": "合约号"
    },
    "cutoff": "2029-05-24 15:00:00",
    "title": "三方核对待确认",
    "to": "booking7@example.invalid",
    "cc": "docs7@example.invalid",
    "reviewed": {
      "commodity": [
        "木制展示架",
        null,
        "木制展示用品"
      ],
      "weight": [
        "6818.0",
        "13189.91",
        null
      ]
    }
  }
];
