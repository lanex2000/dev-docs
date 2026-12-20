window.QUESTION_GROUPS = [

  // ================================================================
  //  1. 经济（5组）
  // ================================================================
  {
    id: 'tax',
    dim: 'economic',
    agreeQuestion: {
      id: 'tax_agree',
      text: '缩小贫富差距是否必须依赖更高的税率？',
      background: '中国基尼系数约0.47。支持方认为提高税率可增强再分配，促进社会公平；反对方认为高税率可能抑制投资、导致资本外流。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '认为高税率会损害经济活力，减税更能激发投资，间接改善分配。' },
        2: { info: '小幅增税可接受，但剧烈变动会带来市场不确定。' },
        3: { info: '觉得利弊复杂，需结合经济周期和国际竞争灵活判断。' },
        4: { info: '倾向适度提高高收入群体税负，重点在堵漏洞而非加税率。' },
        5: { info: '认为再分配是首要任务，即使抑制增长也要确保公平。' }
      }
    },
    detailQuestions: [
      {
        id: 'tax_marginal',
        text: '个人所得税最高边际税率（现45%）应如何调整？',
        background: '美国37%，日本55%，法国45%，北欧约56%。调整需平衡国际竞争力与国内公平。',
        type: 'radio',
        options: [
          { value:1, label:'大幅降低至30%以下', info:'大幅减税吸引人才和资本，但可能削弱再分配功能。' },
          { value:2, label:'分档差异化调整', info:'优化税率结构，高收入多缴、中低收入减负。' },
          { value:3, label:'保持45%左右不变', info:'稳定预期更重要，重点改进征管。' },
          { value:4, label:'提高至55%以上', info:'参考北欧经验，用高边际税率换取公共服务。' }
        ]
      },
      {
        id: 'tax_estate',
        text: '是否应该开征遗产税？',
        background: '中国尚未开征，财富代际转移加速。支持方认为可防财富过度集中；反对方担心影响家族企业传承，征收成本高。',
        type: 'radio',
        options: [
          { value:1, label:'完全不开征', info:'可能迫使家族企业出售资产，影响持续经营。' },
          { value:2, label:'仅限超高净值人群（亿元以上）', info:'极高起征点，影响面极小。' },
          { value:3, label:'仅限千万以上高额遗产', info:'覆盖更多高净值人群，适度调节。' },
          { value:4, label:'百万起征，高额累进', info:'类似日本、英国，强力再分配工具。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'welfare',
    dim: 'economic',
    agreeQuestion: {
      id: 'welfare_agree',
      text: '政府应当大幅扩大免费医疗等公共服务范围吗？',
      background: '中国基本医保覆盖率超95%，但实际报销比例约50%-70%，大病负担仍重。支持者认为健康是基本人权；反对者担忧财政不可持续和过度医疗。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '认为主要靠个人和商业保险，政府只兜底特困，免费会导致低效。' },
        2: { info: '认可现有医保，重点提高报销比例和目录，而非全面免费。' },
        3: { info: '觉得各国实践差异大，需更严谨评估后再决定扩展幅度。' },
        4: { info: '支持从基础医疗和大病保障入手，分步推进免费。' },
        5: { info: '坚信健康权不应受收入限制，应建立NHS式全面免费医疗。' }
      }
    },
    detailQuestions: [
      {
        id: 'welfare_pension',
        text: '养老金双轨制应如何改革？',
        background: '机关事业单位与企业职工待遇差异长期存在。',
        type: 'radio',
        options: [
          { value:1, label:'保持现有双轨制不变', info:'维护体制内稳定，避免改革波动。' },
          { value:2, label:'逐步缩小差距，新人新办法', info:'渐进调整，平稳过渡。' },
          { value:3, label:'分阶段过渡并轨', info:'设定时间表，最终统一。' },
          { value:4, label:'尽快全面统一并轨', info:'一步到位消除制度差异，体现平等。' }
        ]
      },
      {
        id: 'welfare_unemployment',
        text: '失业救济金标准应如何调整？',
        background: '现标准约为当地最低工资的70%-90%，最长领取24个月。过低难以保障生活，过高可能影响再就业。',
        type: 'radio',
        options: [
          { value:1, label:'降低并限制领取时长', info:'督促再就业，减轻财政负担。' },
          { value:2, label:'维持现有水平', info:'保障与成本平衡。' },
          { value:3, label:'根据地区差异灵活制定', info:'不同城市生活成本差异大。' },
          { value:4, label:'大幅提高标准并延长领取期', info:'有效稳定消费并维持体面生活。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'market',
    dim: 'economic',
    agreeQuestion: {
      id: 'market_agree',
      text: '加强反垄断、严格监管大型平台企业，你怎么看？',
      background: '阿里、腾讯等曾因"二选一"等受罚。支持者认为可保护中小企业；反对者担忧削弱国际竞争力。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '平台规模决定全球竞争力，反垄断会打击创新。' },
        2: { info: '现有《反垄断法》足够，无需额外严管。' },
        3: { info: '不同行业垄断特征各异，应个案分析。' },
        4: { info: '支持管住"二选一"等不当行为，但反对拆分。' },
        5: { info: '只有拆分才能恢复竞争，可参照分拆AT&T经验。' }
      }
    },
    detailQuestions: [
      {
        id: 'market_twoselect',
        text: '平台"二选一"行为应如何处罚？',
        background: '平台要求商家只能入驻一家，否则流量降权。',
        type: 'radio',
        options: [
          { value:1, label:'不予干预，尊重市场选择', info:'相信自发秩序。' },
          { value:2, label:'约谈整改，柔性监管', info:'行政指导促使调整。' },
          { value:3, label:'完善立法，明确法律边界', info:'让市场主体有清晰预期。' },
          { value:4, label:'严厉处罚，高额罚款', info:'形成强威慑，维护公平。' }
        ]
      },
      {
        id: 'market_minwage',
        text: '最低工资标准应如何调整？',
        background: '上海2024年最高为2690元/月。上调能保护劳动者，但可能增加企业成本。',
        type: 'radio',
        options: [
          { value:1, label:'取消最低工资制度', info:'完全由市场决定。' },
          { value:2, label:'每年根据通胀适度微调', info:'保持实际购买力。' },
          { value:3, label:'参考当地平均工资设定合理比例', info:'更科学合理。' },
          { value:4, label:'大幅提高至可支配收入中位数', info:'显著改善低收入群体生活。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'trade',
    dim: 'economic',
    agreeQuestion: {
      id: 'trade_agree',
      text: '提高关税保护国内产业，是明智之举吗？',
      background: '中美贸易摩擦凸显产业链安全。中国平均关税已从加入WTO时的15%降至约7%。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '自由贸易带来低价和效率，保护主义伤害消费者。' },
        2: { info: '当前关税已较低，稳定即可，无需大动。' },
        3: { info: '对战略性产业适度保护，成熟产业开放。' },
        4: { info: '半导体、高端装备等应设壁垒，培育自主能力。' },
        5: { info: '经济安全优先，可效仿美国用关税维护优势。' }
      }
    },
    detailQuestions: [
      {
        id: 'trade_supply',
        text: '全球供应链重构中，中国应如何选择？',
        background: '疫情和中美博弈加速供应链多元化。',
        type: 'radio',
        options: [
          { value:1, label:'全面开放，深度融入全球分工', info:'发挥比较优势，获取高效。' },
          { value:2, label:'积极参与但控制关键环节', info:'确保芯片、能源等自主可控。' },
          { value:3, label:'内外双循环，安全与效率并重', info:'以国内大循环为主，联动国际。' },
          { value:4, label:'全力自主可控，形成闭环产业链', info:'关键领域完全国产替代。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'housing',
    dim: 'economic',
    agreeQuestion: {
      id: 'housing_agree',
      text: '政府大力建设保障性住房，你支持吗？',
      background: '大城市房价收入比普遍超20倍，年轻人购房困难。大规模保障房需大量财政投入和土地。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '政府干预扭曲市场，应放开土地和容积率管制。' },
        2: { info: '现有公租房等措施已基本够用，不宜过度扩张。' },
        3: { info: '成本需仔细评估，不能因急就透支未来。' },
        4: { info: '支持以公租房和保障性租赁房为主，覆盖新市民。' },
        5: { info: '借鉴新加坡组屋模式，让多数居民有稳定住房。' }
      }
    },
    detailQuestions: [
      {
        id: 'housing_tax',
        text: '住房空置税的起征套数应为多少？',
        background: '空置税可促进存量房入市，起征点低则易误伤改善需求。',
        type: 'radio',
        options: [
          { value:1, label:'5套以上才征', info:'只针对极端囤房。' },
          { value:2, label:'3套以上', info:'打击多套房投资客。' },
          { value:3, label:'2套以上', info:'增加市场供应，覆盖面较广。' },
          { value:4, label:'1套以上', info:'全面打击投机，最大化释放房源。' }
        ]
      }
    ],
    skipThreshold: 2
  },

  // ================================================================
  //  2. 社会（5组）
  // ================================================================
  {
    id: 'speech',
    dim: 'social',
    agreeQuestion: {
      id: 'speech_agree',
      text: '加强网络言论监管、严控敏感内容，是否利大于弊？',
      background: '信息传播快、影响广。支持方认为可维护稳定；反对方担心压制言论自由。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '事前审查侵犯权利，应坚持事后追责。' },
        2: { info: '现行法律已能管理，无需加码。' },
        3: { info: '明显违法内容应管，一般言论放宽。' },
        4: { info: '支持对谣言、暴力等内容加强审核，不扩大化。' },
        5: { info: '网络空间必须严格过滤，所有潜在危害都应预防。' }
      }
    },
    detailQuestions: [
      {
        id: 'speech_anon',
        text: '互联网实名制应推行到什么程度？',
        background: '匿名带来自由，也掩护网暴。中国已要求论坛实名。',
        type: 'radio',
        options: [
          { value:1, label:'严格限制实名范围，保护匿名', info:'匿名是基石，应最大程度保护。' },
          { value:2, label:'高风险领域强制实名', info:'仅金融、政治等场景实名。' },
          { value:3, label:'根据场景分层管理', info:'不同平台、内容区别对待。' },
          { value:4, label:'全面实名制，发言可追溯', info:'最大程度减少匿名带来的网暴和虚假信息。' }
        ]
      },
      {
        id: 'speech_review',
        text: '平台内容审核责任应如何界定？',
        background: '欧盟《数字服务法》要求大型平台更严审核。',
        type: 'radio',
        options: [
          { value:1, label:'平台不承担审核责任', info:'只是技术管道。' },
          { value:2, label:'被动响应投诉，删违法内容', info:'接到通知后行动。' },
          { value:3, label:'对明显违法内容主动审核', info:'主动拦截恐怖、色情等信息。' },
          { value:4, label:'全面审核所有内容', info:'平台必须成为守门人。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'privacy',
    dim: 'social',
    agreeQuestion: {
      id: 'privacy_agree',
      text: '当公共安全需要时，个人隐私应否让位？',
      background: '监控摄像头、健康码等维护安全，也引发隐私担忧。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '隐私是基本人权，监控被滥用危害更大。' },
        2: { info: '仅在极端紧急且法律授权下，有限侵犯。' },
        3: { info: '需根据威胁紧迫性、范围等综合判断。' },
        4: { info: '在有明确威胁时可临时监控，但应设有效期。' },
        5: { info: '为预防犯罪和恐怖，政府应有权广泛监控。' }
      }
    },
    detailQuestions: [
      {
        id: 'privacy_monitor',
        text: '公共场所监控摄像头密度应如何控制？',
        background: '天网工程破案作用显著，但也引发"透明人"担忧。',
        type: 'radio',
        options: [
          { value:1, label:'大幅减少，仅留关键位置', info:'还公众日常自由。' },
          { value:2, label:'保持现有水平，加强数据保护', info:'认可密度，强化隐私安全。' },
          { value:3, label:'适度增加重点区域覆盖', info:'提升安全感，补盲区。' },
          { value:4, label:'全面覆盖，不留死角', info:'最大化预防犯罪。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'justice',
    dim: 'social',
    agreeQuestion: {
      id: 'justice_agree',
      text: '当前司法体系需要进行深度改革吗？',
      background: '司法是公平正义的最后防线。员额制、责任制等改革实施，但民众期待仍有落差。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '改革已见成效，只需细节完善。' },
        2: { info: '大方向正确，解决执行难等具体问题即可。' },
        3: { info: '进步与问题并存，在稳定前提下逐步改进。' },
        4: { info: '行政干预多、程序正义欠缺，需系统性变革。' },
        5: { info: '司法不独立是诸多不公根源，应确立司法独立。' }
      }
    },
    detailQuestions: [
      {
        id: 'justice_death',
        text: '死刑制度应如何调整？',
        background: '中国执行死刑数量较多，威慑力与误判风险并存。',
        type: 'radio',
        options: [
          { value:1, label:'全面废除死刑', info:'保障人权，避免冤案。' },
          { value:2, label:'逐步减少适用，最终废除', info:'渐进改革。' },
          { value:3, label:'保留但严格限制适用范围', info:'仅最严重犯罪，慎用。' },
          { value:4, label:'大幅扩大死刑适用', info:'严惩暴力，增强威慑。' }
        ]
      },
      {
        id: 'justice_witness',
        text: '刑事案件证人出庭率应达到多少？',
        background: '当前出庭率低，大量依赖书面证言，对质权难保障。',
        type: 'radio',
        options: [
          { value:1, label:'低于30%（现状），维持书面审理', info:'效率优先。' },
          { value:2, label:'30%-50%，逐步推进', info:'适度提高出庭率。' },
          { value:3, label:'50%-70%，作为改革目标', info:'基本保障对质权。' },
          { value:4, label:'70%以上，落实直接言辞原则', info:'最大程度程序公正。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'culture',
    dim: 'social',
    agreeQuestion: {
      id: 'culture_agree',
      text: '中小学教育大幅增加古诗文等传统文化比例，是否必要？',
      background: '教材改革中古诗文比例已有提升。支持者认为增强文化自信；反对者担心加重负担且脱离现代。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '传统文化可作为选修，科学素养和思维训练更重要。' },
        2: { info: '当前比例已不低，学生负担重，不宜再加。' },
        3: { info: '传统与现代都重要，关键在提高教学质量。' },
        4: { info: '可适当提高，但不削弱现代学科基础。' },
        5: { info: '文化自信需从小培养，古代经典应成主体内容。' }
      }
    },
    detailQuestions: [
      {
        id: 'culture_proportion',
        text: '语文课程中古文（文言文）应占多大比例？',
        background: '大陆约30%-40%，台湾约65%，香港约50%。',
        type: 'radio',
        options: [
          { value:1, label:'低于20%', info:'简要了解即可。' },
          { value:2, label:'20%-30%', info:'维持较低比重。' },
          { value:3, label:'30%-40%', info:'认可当前比例。' },
          { value:4, label:'40%以上', info:'强化经典传承。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'community',
    dim: 'social',
    agreeQuestion: {
      id: 'community_agree',
      text: '赋予业主委员会更大的社区管理权力，你赞同吗？',
      background: '城市小区业委会有名无实较普遍。加强权力可提升自治，也可能降低决策效率。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '社区管理需专业，居民不宜直接决策，业委会仅监督。' },
        2: { info: '当前法律地位和权力基本合适。' },
        3: { info: '不同小区差异允许，不可一刀切。' },
        4: { info: '维修基金、选聘物业等大事上应有更大话语权。' },
        5: { info: '应建立自下而上的居民自治体系，业委会为核心。' }
      }
    },
    detailQuestions: [
      {
        id: 'community_fund',
        text: '公共维修基金的动用该如何决定？',
        background: '使用门槛高，需三分之二业主同意。',
        type: 'radio',
        options: [
          { value:1, label:'完全由物业公司自主决定', info:'简化流程，提高效率。' },
          { value:2, label:'物业提出方案，业委会审批', info:'兼顾效率与监督。' },
          { value:3, label:'业委会投票即可决定', info:'代表决策更快捷。' },
          { value:4, label:'所有使用须全体业主投票', info:'尊重每个业主财产权。' }
        ]
      },
      {
        id: 'community_pet',
        text: '社区宠物管理应如何把握？',
        background: '遛狗不拴绳、粪便不清理等常见矛盾。',
        type: 'radio',
        options: [
          { value:1, label:'不应干涉，由养宠人自律', info:'相信自觉。' },
          { value:2, label:'仅对危险犬种限制', info:'划定禁养名单。' },
          { value:3, label:'需登记、打疫苗和基本规范', info:'规范化管理。' },
          { value:4, label:'严格限制养宠数量和种类，加大处罚', info:'维护公共秩序。' }
        ]
      }
    ],
    skipThreshold: 2
  },

  // ================================================================
  //  3. 政治体制（5组）
  // ================================================================
  {
    id: 'regime',
    dim: 'polity',
    agreeQuestion: {
      id: 'regime_agree',
      text: '现行人民代表大会制度是否需要进一步完善？',
      background: '人大制度是根本政治制度。讨论围绕增加专职代表比例、扩大直选层级、加强监督等。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '制度根本上保障了人民当家作主，无需大调。' },
        2: { info: '认可框架，只需在实施细节上改进。' },
        3: { info: '改革应慎重，吸收有益成果且符合国情。' },
        4: { info: '增加专职代表、改进选举、加强预算监督。' },
        5: { info: '代表与选民联系松散，需推动更大范围民主选举。' }
      }
    },
    detailQuestions: [
      {
        id: 'regime_direct',
        text: '扩大人大直选范围（如直选市长），你怎么看？',
        background: '目前只有县乡直选，地级市及以上间接选举。直选可增强责任感，也可能带来竞选成本等。',
        type: 'radio',
        options: [
          { value:1, label:'坚决反对扩大直选', info:'当前间接选举层级足以保证代表性与效率。' },
          { value:2, label:'倾向于维持现状，但不排除局部试点', info:'整体不动，个别发达地区可探索。' },
          { value:3, label:'支持在有条件的地方试点', info:'先试验再推广。' },
          { value:4, label:'强烈支持，尽快全面推行', info:'更多官员直接对选民负责。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'checks',
    dim: 'polity',
    agreeQuestion: {
      id: 'checks_agree',
      text: '加强司法对行政权的制衡（如扩大行政诉讼、建立违宪审查），有无必要？',
      background: '行政诉讼是监督行政权的重要途径，但面临立案难、审理难。违宪审查是法治的最后屏障。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '过多司法审查束缚行政手脚，降低治理效能。' },
        2: { info: '公民不服已有救济，无需强化。' },
        3: { info: '司法制衡必要，但需防止过度导致行政瘫痪。' },
        4: { info: '涉及重大利益的行政行为，应给更便捷司法救济。' },
        5: { info: '宪法是最高法，需有机构审查合宪性，参照德国模式。' }
      }
    },
    detailQuestions: [
      {
        id: 'checks_property',
        text: '官员财产申报制度应如何设计？',
        background: '目前领导干部内部申报，不公开。阳光是最好的防腐剂 vs 个人隐私。',
        type: 'radio',
        options: [
          { value:1, label:'不应强制申报', info:'个人隐私应受保护。' },
          { value:2, label:'内部申报即可，不向社会公开', info:'现有制度够用。' },
          { value:3, label:'部分公开，如一定级别以上', info:'渐进透明。' },
          { value:4, label:'全部公开，接受社会监督', info:'彻底反腐需阳光。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'democracy',
    dim: 'polity',
    agreeQuestion: {
      id: 'democracy_agree',
      text: '应当扩大基层选举的直选范围吗？',
      background: '村委会、社区居委会已直选。支持者认为增强民主意识；反对者担忧贿选、宗族控制。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '村民自治成效显著，无需扩大。' },
        2: { info: '现有直选实践不规范，应优先完善。' },
        3: { info: '扩大是方向，需配套制度跟上。' },
        4: { info: '发达地区或试点乡镇先行直选。' },
        5: { info: '更多层级官员直选，让选民直接评价。' }
      }
    },
    detailQuestions: [
      {
        id: 'democracy_hearing',
        text: '立法听证会是否应成为法律制定的必经程序？',
        background: '听证能提升立法质量，但增加成本和时间。',
        type: 'radio',
        options: [
          { value:1, label:'不应强制，由立法机关自行决定', info:'效率更重要。' },
          { value:2, label:'仅对重大民生法律进行听证', info:'有选择地使用。' },
          { value:3, label:'一般法律建议听证，但不强制', info:'保持灵活性。' },
          { value:4, label:'所有法律必须经过公开听证', info:'公众参与是合法性基础。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'bureaucracy',
    dim: 'polity',
    agreeQuestion: {
      id: 'bureaucracy_agree',
      text: '当前官员选拔和考核制度需要根本性改革吗？',
      background: '考试录用与政绩考核并存，存在形式主义和官僚主义。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '考试和考核制度是最公平的选人机制。' },
        2: { info: '框架是好的，只需改进考核指标。' },
        3: { info: '选人制度关系稳定，需谨慎稳妥。' },
        4: { info: '增加民众满意度权重，扩大选人视野。' },
        5: { info: '引入更多竞争，部分岗位社会招聘，取消终身制。' }
      }
    },
    detailQuestions: [
      {
        id: 'bureaucracy_central',
        text: '央地关系应如何调整？',
        background: '财权与事权不匹配，地方财政靠土地。',
        type: 'radio',
        options: [
          { value:1, label:'进一步集权，加强中央统一管理', info:'政令畅通，政策一致。' },
          { value:2, label:'维持现有格局，渐进调整', info:'不宜大动。' },
          { value:3, label:'适度下放权力，提高地方自主权', info:'发挥积极性。' },
          { value:4, label:'大幅下放财政和行政权力', info:'让地方对本地居民负责。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'participation',
    dim: 'polity',
    agreeQuestion: {
      id: 'participation_agree',
      text: '社区公共事务（停车费、绿化等）应由全体居民投票决定吗？',
      background: '直接投票提升参与感，但也面临参与率低、决策慢等问题。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '居民缺专业知识，不愿花时间，专业人做专业事。' },
        2: { info: '日常事务业委会定，重大事项才投票。' },
        3: { info: '分类管理：小事业委会，中事代表协商，大事投票。' },
        4: { info: '涉及公共资金或空间，受影响者应参与决定。' },
        5: { info: '社区是共同体，每个居民都有平等决定权。' }
      }
    },
    detailQuestions: [
      {
        id: 'participation_parking',
        text: '小区停车费调价应如何决策？',
        background: '物业想上调，车主想维持，无车业主可能无感。',
        type: 'radio',
        options: [
          { value:1, label:'物业公司单方决定', info:'市场化定价。' },
          { value:2, label:'业委会同意即可', info:'代表决策。' },
          { value:3, label:'业委会+居民代表协商', info:'协商民主。' },
          { value:4, label:'全体居民投票', info:'直接民主最公平。' }
        ]
      }
    ],
    skipThreshold: 2
  },

  // ================================================================
  //  4. 外交（4组）
  // ================================================================
  {
    id: 'defense',
    dim: 'foreign',
    agreeQuestion: {
      id: 'defense_agree',
      text: '中国应当大幅增加国防预算（占GDP比例从1.3%提升至2%以上）吗？',
      background: '中国国防预算占GDP约1.3%，远低于美国的3.6%、俄罗斯的4.3%。增加可强化军力，但可能刺激邻国并挤占民生支出。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '无紧迫战争威胁，应优先投入教育、医疗等民生。' },
        2: { info: '当前预算已够，重点提高使用效率。' },
        3: { info: '根据安全环境动态评估，不预先设定目标。' },
        4: { info: '适度增加应对挑战，但避免过度刺激他国。' },
        5: { info: '强大军力是和平崛起保障，应尽快缩小与美军差距。' }
      }
    },
    detailQuestions: [
      {
        id: 'defense_nuke',
        text: '中国的核武器数量应如何调整？',
        background: '中国估计拥有约300-500枚核弹头，远少于美俄各约6000枚。增加可提升威慑可信度，也可能引发军备竞赛。',
        type: 'radio',
        options: [
          { value:1, label:'削减至100枚以下', info:'带头裁军，减少全球核威胁。' },
          { value:2, label:'维持现有水平', info:'保持最低威慑即可。' },
          { value:3, label:'适度增加至500-1000枚', info:'提升可信度但不追求对等。' },
          { value:4, label:'大幅扩充至数千枚，追求对等', info:'确保对美俄的战略平衡。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'global',
    dim: 'foreign',
    agreeQuestion: {
      id: 'global_agree',
      text: '中国应在联合国等国际组织中承担更多的领导角色吗？',
      background: '中国是联合国第二大出资国（会费比例15.2%）。增加参与可提升话语权，但也带来财政和外交负担。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '仍是发展中国家，人均GDP刚过1.2万美元，优先国内。' },
        2: { info: '目前的国际贡献已经足够，不必再增加。' },
        3: { info: '需计算成本收益，不能只讲责任不计成本。' },
        4: { info: '选择性扩大对自己有利且能胜任的领域参与。' },
        5: { info: '作为第二大经济体，应承担匹配地位的责任，引领全球治理。' }
      }
    },
    detailQuestions: [
      {
        id: 'global_aid',
        text: '对外援助占GDP的合理比例应是多少？',
        background: '目前中国对外援助占GDP约0.04%，联合国呼吁达到0.7%。',
        type: 'radio',
        options: [
          { value:1, label:'低于0.02%', info:'先集中解决国内民生。' },
          { value:2, label:'0.02%-0.05%', info:'维持当前规模。' },
          { value:3, label:'0.05%-0.1%', info:'积极承担责任，塑造负责任大国形象。' },
          { value:4, label:'高于0.1%', info:'大规模援助，成为全球领导国。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'trade_open',
    dim: 'foreign',
    agreeQuestion: {
      id: 'trade_open_agree',
      text: '进一步降低进口关税、扩大市场开放，对中国是利大于弊吗？',
      background: '中国平均关税已从入世时的15%降至约7.5%，但部分产品仍高。降低关税可惠及消费者，也可能冲击国内产业。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '逆全球化背景下，应保护国内市场和就业，提高关税。' },
        2: { info: '当前水平已足够，进一步降低空间不大。' },
        3: { info: '不同产业不同对待，保护幼稚产业，开放成熟产业。' },
        4: { info: '遵守自由贸易承诺，促进国际国内双循环。' },
        5: { info: '全面自由贸易，让消费者享受低价，倒逼产业升级。' }
      }
    },
    detailQuestions: [
      {
        id: 'trade_open_immigrant',
        text: '外国高技术人才移民政策应如何调整？',
        background: '中国绿卡申请门槛高、审批慢，吸引力不足。',
        type: 'radio',
        options: [
          { value:1, label:'严格限制，保护本国人才就业', info:'优先保障本国人。' },
          { value:2, label:'有限度引进，重点领域开放', info:'仅在急需领域引进。' },
          { value:3, label:'适度放宽，简化绿卡申请', info:'吸引全球精英。' },
          { value:4, label:'大幅放宽，积极招揽顶尖人才', info:'人才竞争关乎国家未来。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'climate_resp',
    dim: 'foreign',
    agreeQuestion: {
      id: 'climate_resp_agree',
      text: '发达国家应为气候变化承担主要责任并赔偿发展中国家吗？',
      background: '发达国家历史累积排放多，但当前发展中国家排放增长快。发达国家承诺每年提供1000亿美元气候资金，未完全兑现。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '不能只让发达国家买单，发展中国家也应积极减排。' },
        2: { info: '认可历史责任，但发展中国家要在能力范围内尽力。' },
        3: { info: '责任分配需考虑历史、发展阶段等多因素谈判。' },
        4: { info: '发达国家应带头减排并提供资金和技术。' },
        5: { info: '造成的气候损害应予以赔偿，不限于资金援助。' }
      }
    },
    detailQuestions: [
      {
        id: 'climate_resp_tariff',
        text: '如何看待欧盟计划征收的碳边境调节税（碳关税）？',
        background: '欧盟拟2026年起根据进口商品碳排放量收费，以防止碳泄漏。',
        type: 'radio',
        options: [
          { value:1, label:'坚决反对，是新型贸易壁垒', info:'发达国家压制发展中国家的工具。' },
          { value:2, label:'谨慎评估，保护国内产业', info:'争取豁免或过渡期。' },
          { value:3, label:'在WTO框架下谈判应对', info:'通过多边机制解决分歧。' },
          { value:4, label:'积极接受并推动全球碳定价', info:'主动参与，与国际合作。' }
        ]
      }
    ],
    skipThreshold: 2
  },

  // ================================================================
  //  5. 数字治理（4组）
  // ================================================================
  {
    id: 'ai',
    dim: 'digital',
    agreeQuestion: {
      id: 'ai_agree',
      text: '应该暂停高级人工智能（AGI）的研发，直到建立全球安全框架吗？',
      background: 'AGI的潜在风险引发担忧，包括失控、偏见、失业等。2023年数千名科技人士联名呼吁暂停大型AI实验6个月。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: 'AI是未来核心竞争力，不能因风险停下脚步，必须抢先发展。' },
        2: { info: '边发展边建立规则，不必完全暂停。' },
        3: { info: '单方面暂停不现实，需要全球共识。' },
        4: { info: '支持暂停并迅速达成国际协议，防止鲁莽冒进。' },
        5: { info: 'AGI可能威胁人类生存，在安全验证充分前不应继续。' }
      }
    },
    detailQuestions: [
      {
        id: 'ai_judge',
        text: 'AI辅助司法量刑是否可以接受？',
        background: 'AI可分析案例、提出量刑建议，提高效率和一致性，但可能存在算法偏见且缺乏透明度。',
        type: 'radio',
        options: [
          { value:1, label:'可作为主要依据，比人更客观', info:'算法不受情绪干扰。' },
          { value:2, label:'仅作参考，人类终决', info:'AI辅助但保留法官裁量权。' },
          { value:3, label:'用于量刑建议，法官可否决', info:'建议有约束力但可被推翻。' },
          { value:4, label:'禁止使用，保持人类判断', info:'担心偏见和黑箱，反对司法AI。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'data',
    dim: 'digital',
    agreeQuestion: {
      id: 'data_agree',
      text: '严格限制个人数据跨境流动，是保障国家安全的必要之举吗？',
      background: '数据跨境事关隐私与安全。中国《数据安全法》对重要数据出境设安全评估，但也有企业抱怨流程繁琐影响商业。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '严格限制阻碍贸易、科研和创新，应允许数据自由流动。' },
        2: { info: '只限制国家秘密相关的数据，一般的无需限制。' },
        3: { info: '借鉴欧盟GDPR，按数据类型和风险分级管理。' },
        4: { info: '核心数据（能源、金融等）须安全评估后决定。' },
        5: { info: '任何数据都可能被外国利用，应完全数据本地化。' }
      }
    },
    detailQuestions: [
      {
        id: 'data_ownership',
        text: '你认同"数据应归国家所有"吗？',
        background: '数据权属不清是数字经济的一大争论。',
        type: 'radio',
        options: [
          { value:1, label:'不认同，数据应归个人所有', info:'个人拥有对自己数据的完全控制权。' },
          { value:2, label:'部分数据（如公共数据）归国家', info:'分类确权，不同类型归属不同。' },
          { value:3, label:'个人、企业、国家三方共享', info:'根据数据贡献分配权利。' },
          { value:4, label:'认同，国家所有有利于利用和安全', info:'最大化数据的公共价值。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'algorithm',
    dim: 'digital',
    agreeQuestion: {
      id: 'algorithm_agree',
      text: '社交媒体的推荐算法必须向监管部门公开，透明化是底线吗？',
      background: '算法推荐可能形成信息茧房、操纵舆论。欧盟《数字服务法》要求超大型平台公开算法信息。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '算法是核心竞争力，公开会损害创新。' },
        2: { info: '可通过非公开审查确保合规，无需对外披露。' },
        3: { info: '由独立第三方审计，提交报告监管，不公开细节。' },
        4: { info: '监管部门应有足够权限了解运作，进行监督。' },
        5: { info: '算法影响公众，阳光是最好的消毒剂，应公开接受监督。' }
      }
    },
    detailQuestions: [
      {
        id: 'algorithm_ban',
        text: '平台"封号"权限应如何约束？',
        background: '平台封禁账号权力巨大，且缺乏透明和救济。',
        type: 'radio',
        options: [
          { value:1, label:'平台完全自主决定', info:'自己的平台自己管，用户可离开。' },
          { value:2, label:'行业自律，制定统一规范', info:'建立行业标准。' },
          { value:3, label:'建立用户申诉和仲裁机制', info:'保障用户救济权。' },
          { value:4, label:'严格立法约束封号行为', info:'平台不能拥有准执法权。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'biometric',
    dim: 'digital',
    agreeQuestion: {
      id: 'biometric_agree',
      text: '公共场所应全面禁止使用人脸识别技术吗？',
      background: '人脸识别在安防、支付、考勤中广泛应用，但隐私泄露、滥用风险突出。上海等地已出台限制。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '是技术进步带来的便利，不应禁止，应鼓励使用。' },
        2: { info: '商业公司不得随意收集，但公安等执法部门可保留。' },
        3: { info: '明确使用范围、数据保护和处罚，而不是一律禁止。' },
        4: { info: '商场、公园等可禁，车站、机场等重要场所严格管理。' },
        5: { info: '人脸是不可更改的生物特征，泄露后果严重，应像欧盟一样严格限制。' }
      }
    },
    detailQuestions: [
      {
        id: 'biometric_gate',
        text: '小区门禁使用人脸识别是否应经居民同意？',
        background: '许多小区已安装人脸识别门禁，深圳等地规定需业主自愿同意。',
        type: 'radio',
        options: [
          { value:1, label:'物业可直接安装', info:'管理需要优先，无需征求。' },
          { value:2, label:'须经业委会同意', info:'代表同意即可。' },
          { value:3, label:'须经多数居民投票同意', info:'民主决策。' },
          { value:4, label:'必须全体居民自愿同意，不得强制', info:'个人生物信息必须自愿。' }
        ]
      }
    ],
    skipThreshold: 2
  },

  // ================================================================
  //  6. 生态主义（4组）
  // ================================================================
  {
    id: 'growth',
    dim: 'ecology',
    agreeQuestion: {
      id: 'growth_agree',
      text: '环境保护应当优先于经济增长，即使减缓发展也在所不惜吗？',
      background: '关停污染企业还是容忍一定污染换发展？不同发展阶段的国家选择不同。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '没有经济发展，环保投入也无从谈起，先发展后治理是经验。' },
        2: { info: '环保与增长可相辅相成，向绿色技术要双赢。' },
        3: { info: '东部发达地区高标准，中西部可适当放宽。' },
        4: { info: '生态一旦破坏不可逆转，关键区域应绝对优先。' },
        5: { info: '不惜代价保护环境，任何经济增长都不能弥补生态损失。' }
      }
    },
    detailQuestions: [
      {
        id: 'growth_plastic',
        text: '一次性塑料制品的禁令应推进到什么程度？',
        background: '中国已分阶段禁止部分塑料制品，但替代品成本较高。',
        type: 'radio',
        options: [
          { value:1, label:'不干预，市场自行调节', info:'消费者用行动选择。' },
          { value:2, label:'限制使用但不禁绝', info:'特定场景允许。' },
          { value:3, label:'提高使用成本，征收环保费', info:'经济手段调节。' },
          { value:4, label:'分阶段全面禁止所有一次性塑料', info:'最严厉措施遏制白色污染。' }
        ]
      },
      {
        id: 'growth_fuel',
        text: '燃油车禁售时间表应如何推进？',
        background: '多国公布禁售时间表（欧盟2035年），中国海南省已宣布2030年禁售。',
        type: 'radio',
        options: [
          { value:1, label:'暂不制定，尊重市场选择', info:'让消费者和企业自主。' },
          { value:2, label:'适度延后，给产业充分缓冲', info:'避免传统车企硬着陆。' },
          { value:3, label:'遵循既定时间表（如2035年）', info:'与国际主流节奏一致。' },
          { value:4, label:'大幅提前至2030年前，引领全球', info:'抢占新能源产业制高点。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'energy',
    dim: 'ecology',
    agreeQuestion: {
      id: 'energy_agree',
      text: '核能应当成为中国能源结构的重要组成部分吗？',
      background: '核电稳定、低碳，但核安全和核废料是持久争议。中国在建核电机组数量全球第一。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '福岛教训表明核事故是灾难性的，应全面关停，发展可再生能源。' },
        2: { info: '现有电站运行至期满后不再新建，逐步替代。' },
        3: { info: '核电是清洁能源的重要补充，但必须安全第一，可试验第四代技术。' },
        4: { info: '风光发电不稳，核电提供可靠基荷，对碳中和不可或缺。' },
        5: { info: '核电是最可靠的低碳能源，应像法国一样大规模建设（占比70%）。' }
      }
    },
    detailQuestions: [
      {
        id: 'energy_renewable',
        text: '可再生能源补贴应如何调整？',
        background: '曾给予大量补贴促进风电、光伏发展，目前补贴已逐步退坡。',
        type: 'radio',
        options: [
          { value:1, label:'取消所有补贴，完全市场化', info:'不再干预。' },
          { value:2, label:'逐步退坡，最终取消', info:'按计划退出。' },
          { value:3, label:'保持现有补贴水平', info:'储能技术成熟前需维持稳定。' },
          { value:4, label:'大幅增加补贴，加速能源转型', info:'气候危机紧迫，加大力度。' }
        ]
      },
      {
        id: 'energy_lithium',
        text: '锂矿开采的生态影响应如何权衡？',
        background: '锂是电动汽车电池关键原料，但开采消耗大量水资源并可能污染。',
        type: 'radio',
        options: [
          { value:1, label:'大力开采确保供应，生态影响可接受', info:'清洁能源转型优先。' },
          { value:2, label:'合理开采，要求生态修复同步', info:'边开采边修复。' },
          { value:3, label:'加强回收利用，减少新矿需求', info:'循环经济为主。' },
          { value:4, label:'严格限制开采，保护脆弱生态', info:'生态价值高于资源价值。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'carbon',
    dim: 'ecology',
    agreeQuestion: {
      id: 'carbon_agree',
      text: '应当征收碳税以应对气候变化吗？',
      background: '碳税是减少碳排放的经济手段，许多国家已实施。中国目前主要依靠碳排放权交易市场。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '碳税最终转嫁消费者，应通过其他非经济手段减排。' },
        2: { info: '已有碳排放交易体系，无需再叠加碳税。' },
        3: { info: '若开征，应通过退税等方式补偿低收入群体。' },
        4: { info: '碳税与碳市场结合，共同促进减排。' },
        5: { info: '只有高碳税才能产生足够激励，必须大力推行。' }
      }
    },
    detailQuestions: [
      // 碳关税题目已合并至 climate_resp_tariff，此处删除重复项
    ],
    skipThreshold: 2
  },
  {
    id: 'waste',
    dim: 'ecology',
    agreeQuestion: {
      id: 'waste_agree',
      text: '社区强制垃圾分类，并对违规者罚款，你支持吗？',
      background: '上海、北京等地已强制实施。支持者认为必要，反对者认为后端处理设施尚不完善，强制为时过早。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '强制执行成本高，居民抵触大，应先完善后端。' },
        2: { info: '鼓励分类但反对惩罚，以宣传引导为主。' },
        3: { info: '教育引导为主，逐步培养习惯。' },
        4: { info: '先配好设施再严格执法，确保分类有效。' },
        5: { info: '只有重罚才能养成习惯，必须严厉。' }
      }
    },
    detailQuestions: [
      {
        id: 'waste_fee',
        text: '垃圾处理费应按量征收还是按户固定征收？',
        background: '按量收费公平但实施成本高，按户固定简单但不够公平。',
        type: 'radio',
        options: [
          { value:1, label:'按户固定征收', info:'简单易行。' },
          { value:2, label:'按垃圾袋/桶规格收费', info:'半按量，易于执行。' },
          { value:3, label:'基础量免费+超出收费', info:'保障基本、激励减量。' },
          { value:4, label:'完全按重量收费', info:'最严格，污染者付费。' }
        ]
      }
    ],
    skipThreshold: 2
  },

  // ================================================================
  //  7. 生物伦理（4组）
  // ================================================================
  {
    id: 'euthanasia',
    dim: 'bio',
    agreeQuestion: {
      id: 'euthanasia_agree',
      text: '在严格条件下，安乐死是否应合法化？',
      background: '安乐死涉及生命自主权与伦理边界。荷兰、比利时、加拿大等国已允许。支持者认为应尊重绝症患者选择；反对者担忧被滥用且生命神圣。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '任何形式的安乐死都否定生命价值，医学应尽力救治而非协助死亡。' },
        2: { info: '担心一旦放开，弱势群体会感到压力而选择死亡。' },
        3: { info: '涉及伦理、法律、医学复杂问题，不能简单论定。' },
        4: { info: '不可逆绝症且无法忍受痛苦的患者，经严格心理评估后可实施。' },
        5: { info: '生命自主权是基本人权，在不伤害他人的前提下个人有权决定。' }
      }
    },
    detailQuestions: [
      {
        id: 'euthanasia_conditions',
        text: '如果允许安乐死，最应严格审查的条件是？',
        background: '各国标准不一：荷兰允许心理痛苦患者申请；俄勒冈州仅限绝症末期。',
        type: 'radio',
        options: [
          { value:1, label:'仅需患者书面自愿声明', info:'最低门槛，尊重个人自主，但需书面留证。' },
          { value:2, label:'仅限绝症末期且痛苦无法缓解', info:'最严格的标准。' },
          { value:3, label:'需多次心理评估和家属知情同意', info:'多方保障，防止冲动。' },
          { value:4, label:'需司法审查和伦理委员会双重批准', info:'最审慎的程序。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'reproduction',
    dim: 'bio',
    agreeQuestion: {
      id: 'reproduction_agree',
      text: '商业代孕应被完全禁止吗？',
      background: '代孕涉及女性身体自主权和生育伦理。中国严禁任何形式代孕，但地下市场仍存。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '代孕是个人自由，应全面合法化并规范市场。' },
        2: { info: '商业代孕可允许，但需严格监管和立法明确。' },
        3: { info: '仅允许无偿代孕，商业代孕应禁止。' },
        4: { info: '代孕仅在极端医疗需要时经审批允许，否则禁止。' },
        5: { info: '代孕本身侵犯女性尊严，应全面禁止一切形式。' }
      }
    },
    detailQuestions: [
      {
        id: 'reproduction_gene',
        text: '可遗传的基因编辑（如基因编辑婴儿）应如何监管？',
        background: '贺建奎事件后，全球严格限制。基因编辑有望根治遗传病，但也可能失控。',
        type: 'radio',
        options: [
          { value:1, label:'完全放开，鼓励研究应用', info:'科技进步不应被限制。' },
          { value:2, label:'仅限治疗严重遗传病', info:'用于治疗，非增强。' },
          { value:3, label:'严格审批，个案处理', info:'政府严格监管下有限研究。' },
          { value:4, label:'国际公约永久禁止', info:'不可逾越的伦理红线。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'organ_donation',
    dim: 'bio',
    agreeQuestion: {
      id: 'organ_donation_agree',
      text: '你是否支持将器官捐献模式从"选择加入"改为"默认同意"（opt-out）？',
      background: '许多国家面临器官短缺。西班牙等实施"默认同意"后捐献率较高，但需确保公民知情权和退出的自由。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '强制同意侵犯个人自主，捐献应完全自愿。' },
        2: { info: '现有登记体系尚可，更关键是加强宣传和协调。' },
        3: { info: '可试点 opt-out，但要确保信息公开和易退出。' },
        4: { info: 'opt-out 显著提高捐献率，救更多生命。' },
        5: { info: '遗体是社会资源，应全部用于移植或研究，无需同意。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'gene_data',
    dim: 'bio',
    agreeQuestion: {
      id: 'gene_data_agree',
      text: '个人基因数据（如23andMe提供的服务）是否应被严格限制商业化利用？',
      background: '基因检测可了解祖源、健康风险，但数据可能被卖给药企或保险公司。美国已通过《基因信息反歧视法案》，但仍有漏洞。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '个人有权自由出售自己的基因数据，市场会自我调节。' },
        2: { info: '要求知情同意，但不必严格限制。' },
        3: { info: '必须匿名化处理，且禁止歧视性使用。' },
        4: { info: '基因数据极其敏感，应禁止商业贩卖，仅限科研。' },
        5: { info: '基因信息属于国家战略资源，必须国有化并严格保密。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },

  // ================================================================
  //  8. 认识论（4组）
  // ================================================================
  {
    id: 'science',
    dim: 'epistemology',
    agreeQuestion: {
      id: 'science_agree',
      text: '当科学共识与大众情感冲突时，政策制定应优先遵循科学共识吗？',
      background: '转基因、核电、疫苗接种等议题中，科学共识与民意常有对立。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '政策最终要服务人民，民意即使不科学也不能强行推进。' },
        2: { info: '科学是重要参考，但需平衡公众接受度。' },
        3: { info: '争议源于沟通不足，应通过公民会议等方式增进理解。' },
        4: { info: '在科学共识明确时坚定推行，同时做好科普。' },
        5: { info: '反智主义是民主的敌人，政府应有勇气做正确的事。' }
      }
    },
    detailQuestions: [
      {
        id: 'science_anti',
        text: '如何看待反疫苗运动等反智主义倾向的应对？',
        background: '反疫苗运动导致部分传染病卷土重来。',
        type: 'radio',
        options: [
          { value:1, label:'尊重个人选择自由，不予干预', info:'自由选择是第一位的。' },
          { value:2, label:'加强科普和宣传教育', info:'用事实说服，消除误解。' },
          { value:3, label:'限制虚假科学信息的传播', info:'遏制反智信息误导公众。' },
          { value:4, label:'强制要求，不接种者受罚', info:'公共安全必须强制。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'truth',
    dim: 'epistemology',
    agreeQuestion: {
      id: 'truth_agree',
      text: '大数据分析能揭示社会运行的客观真相吗？',
      background: '数据驱动决策日益普遍，但数据采集可能带有偏见，算法也可能歧视。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '数据不是中立的，采集和分析都渗透人的偏见。' },
        2: { info: '大数据能发现模式但无法解释原因，需定性研究。' },
        3: { info: '强大工具不能替代人的判断，应定量定性结合。' },
        4: { info: '数据量大且方法严谨时，能真实反映社会面貌。' },
        5: { info: '数据是最客观的证据，比主观陈述可靠。' }
      }
    },
    detailQuestions: [
      {
        id: 'truth_conspiracy',
        text: '对阴谋论（如"精英秘密结社"）应如何应对？',
        background: '阴谋论在互联网上广泛传播，缺乏证据但影响巨大。',
        type: 'radio',
        options: [
          { value:1, label:'完全无视，不予理睬', info:'辩论反而增加关注。' },
          { value:2, label:'科普辟谣即可', info:'用事实澄清。' },
          { value:3, label:'限制谣言传播范围', info:'在传播环节阻挡。' },
          { value:4, label:'严厉打击，追究传播者法律责任', info:'遏制虚假信息。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'hist_objectivity',
    dim: 'epistemology',
    agreeQuestion: {
      id: 'hist_objectivity_agree',
      text: '历史是完全可以被客观认识的，还是永远包含叙述者的立场？',
      background: '历史学界长期争论历史是否等于"过去的事实"，还是由史料和史家建构。教材编写常涉及此类讨论。',
      type: 'radio',
      options: [
        { value:1, label:'历史就是客观发生的事实，与解读无关' },
        { value:2, label:'尽可能还原真实，但史料有限，只能接近真相' },
        { value:3, label:'历史是过往事件与当下视角的结合，无法完全客观' },
        { value:4, label:'历史本质上是胜利者的叙述，不存在单一真相' }
      ]
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'algo_research',
    dim: 'epistemology',
    agreeQuestion: {
      id: 'algo_research_agree',
      text: '用AI撰写学术论文或研究报告，是否可以接受？',
      background: 'ChatGPT等工具可生成流畅文本，部分学生和研究者已使用，但学术规范认为这涉及署名和原创性问题。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '只是工具，最终责任在人，应完全放开。' },
        2: { info: '可用于辅助查找资料、润色，但核心观点必须原创。' },
        3: { info: '需明确标注AI参与程度，保留人的主导地位。' },
        4: { info: '基础研究可借助AI，但关键决策必须人做。' },
        5: { info: '学术诚信不容侵犯，禁止AI生成任何可发表内容。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },

  // ================================================================
  //  9. 健康主权（4组）
  // ================================================================
  {
    id: 'vaccine',
    dim: 'health',
    agreeQuestion: {
      id: 'vaccine_agree',
      text: '在公共卫生紧急状态下，政府有权强制全民接种疫苗吗？',
      background: '新冠疫情期间，各国采取从自愿到强制不等的政策。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '身体自主权是基本人权，不应被强制注射。' },
        2: { info: '应通过科普和激励鼓励接种，不应强制。' },
        3: { info: '高风险岗位可强制，普通民众自愿。' },
        4: { info: '当疫情威胁社会整体时，个人自由可暂时让渡。' },
        5: { info: '应预先制定强制计划，像儿童疫苗一样。' }
      }
    },
    detailQuestions: [
      {
        id: 'vaccine_exception',
        text: '强制接种政策应允许哪些例外？',
        background: '豁免范围越宽，强制效果越弱。常见豁免包括医疗禁忌、宗教理由等。',
        type: 'radio',
        options: [
          { value:1, label:'不应有任何例外', info:'所有人都必须接种。' },
          { value:2, label:'仅限医疗禁忌症', info:'宗教或信仰不能豁免。' },
          { value:3, label:'医疗禁忌+宗教理由', info:'尊重宗教信仰。' },
          { value:4, label:'允许以个人信仰为由豁免', info:'尊重个人价值观。' }
        ]
      },
      {
        id: 'vaccine_healthcode',
        text: '健康码、行程码在疫情后应如何处理？',
        background: '防疫中发挥了重要作用，但涉及大量个人隐私。',
        type: 'radio',
        options: [
          { value:1, label:'立即销毁所有数据，永久停用', info:'彻底保护隐私。' },
          { value:2, label:'数据封存备用，只在紧急时启用', info:'保留应急能力。' },
          { value:3, label:'转化为公共卫生信息系统', info:'用于其他防疫用途。' },
          { value:4, label:'转为永久性公共卫生基础设施', info:'为未来疫情做好准备。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'medical',
    dim: 'health',
    agreeQuestion: {
      id: 'medical_agree',
      text: '医疗服务应当全面免费吗？',
      background: '中国医保覆盖率超95%，但实际报销比例约50%-70%。全面免费可消除因病致贫，但财政压力巨大。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '免费必然导致过度使用和低效，个人责任不可缺。' },
        2: { info: '当前医保可行，努力提高报销比例而非推倒重来。' },
        3: { info: '基本医疗可免费，复杂手术和高端服务仍需保险。' },
        4: { info: '从常见病开始，逐步实现全面免费。' },
        5: { info: '健康是基本人权，所有费用由国家承担，参照英国NHS。' }
      }
    },
    detailQuestions: [
      {
        id: 'medical_mental',
        text: '精神健康服务应如何纳入公共卫生体系？',
        background: '精神科医生每10万人仅约3人，资源严重不足。',
        type: 'radio',
        options: [
          { value:1, label:'市场化运作，政府监管', info:'引入社会资本扩大供给。' },
          { value:2, label:'部分纳入医保，基本服务有保障', info:'减轻患者负担。' },
          { value:3, label:'政府主导，在基层增设精神科', info:'扩大可及性。' },
          { value:4, label:'全面免费提供精神健康服务', info:'与其他医疗同等对待。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'food',
    dim: 'health',
    agreeQuestion: {
      id: 'food_agree',
      text: '政府应当严格限制食品添加剂的使用吗？',
      background: '添加剂在合理范围内安全，但滥用可能带来风险。中国有国标，但监管有漏洞。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '只要符合国标就安全，不应因公众担忧限制产业。' },
        2: { info: '现有标准已足够严格。' },
        3: { info: '安全性评价应基于科学，随研究进展更新。' },
        4: { info: '鼓励天然原料替代，严厉打击违规。' },
        5: { info: '人工添加剂是健康隐患，应像欧盟一样严格限制。' }
      }
    },
    detailQuestions: [
      {
        id: 'food_label',
        text: '外卖平台是否应强制标注食品营养信息？',
        background: '目前外卖未强制标注热量、脂肪、盐分等，消费者难以判断。',
        type: 'radio',
        options: [
          { value:1, label:'不应强制，商家自愿标注', info:'避免增加负担。' },
          { value:2, label:'大型连锁餐饮企业应强制标注', info:'大企业先行。' },
          { value:3, label:'所有餐饮企业逐步强制标注', info:'给予过渡期。' },
          { value:4, label:'立即强制所有外卖标注营养信息', info:'消费者知情权优先。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'tcm',
    dim: 'health',
    agreeQuestion: {
      id: 'tcm_agree',
      text: '传统中医药是否应纳入国家医保全额报销范围？',
      background: '中医药在中国拥有广泛群众基础，但部分人士质疑其科学依据。目前仅部分中成药和诊疗项目纳入医保。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '缺乏大样本 RCT 证据，不应占用有限医保资金。' },
        2: { info: '仅对经典方剂和确有疗效的项目报销。' },
        3: { info: '在确保安全有效的前提下，逐步扩大目录。' },
        4: { info: '承认中医药文化价值，提高报销比例但不一定全额。' },
        5: { info: '中医药是国粹，应像西药一样全额纳入，支持传承。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },

  // ================================================================
  //  10. 加密金融（4组）
  // ================================================================
  {
    id: 'crypto',
    dim: 'crypto',
    agreeQuestion: {
      id: 'crypto_agree',
      text: '应当全面禁止加密货币（如比特币）的交易和挖矿吗？',
      background: '加密货币价格波动大、可能被用于洗钱、能耗高。中国已禁止交易和挖矿。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '是金融科技的重大创新，禁不掉，应纳入监管框架。' },
        2: { info: '对不同类型（比特币、稳定币、NFT）区别监管。' },
        3: { info: '单方面禁止效果有限，应参与国际协调。' },
        4: { info: '市场混乱，先限制交易，完善法规后再考虑开放。' },
        5: { info: '没有内在价值，只会助长洗钱和资本外逃，必须铲除。' }
      }
    },
    detailQuestions: [
      {
        id: 'crypto_stable',
        text: '稳定币（如USDT）是否应与法定货币一样严格监管？',
        background: '稳定币声称锚定法币，但储备透明度不足，存在挤兑风险。',
        type: 'radio',
        options: [
          { value:1, label:'不应监管，由市场自我调节', info:'自由竞争筛选。' },
          { value:2, label:'要求100%储备并定期审计', info:'增加透明度。' },
          { value:3, label:'纳入现有金融监管体系', info:'与银行存款同等要求。' },
          { value:4, label:'必须严格监管，否则应禁止', info:'风险不可控则杜绝。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'cbdc',
    dim: 'crypto',
    agreeQuestion: {
      id: 'cbdc_agree',
      text: '数字人民币应当在全国范围内强制推广使用吗？',
      background: '数字人民币由央行发行，已在多城市试点。支持者认为可提升支付效率，反对者担心隐私监控。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '本质是监控工具，应让民众自由选择是否使用。' },
        2: { info: '不赞成强制推广，但可作为选项之一。' },
        3: { info: '若能保障可控匿名，可适度推广。' },
        4: { info: '鼓励但不强制使用，逐步扩大场景。' },
        5: { info: '是未来方向，应尽快全面推行。' }
      }
    },
    detailQuestions: [
      {
        id: 'cbdc_anonymous',
        text: '数字人民币的匿名性应如何设计？',
        background: '可控匿名是核心设计理念。完全实名可追踪每笔交易，完全匿名可能被用于洗钱。',
        type: 'radio',
        options: [
          { value:1, label:'完全匿名，类似现金', info:'保护金融隐私。' },
          { value:2, label:'小额交易匿名，大额可追溯', info:'平衡隐私与监管。' },
          { value:3, label:'分级管理，根据金额和用途设置', info:'精细化设计。' },
          { value:4, label:'完全实名制，所有交易可追溯', info:'最大化监管效能。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'nft',
    dim: 'crypto',
    agreeQuestion: {
      id: 'nft_agree',
      text: '非同质化代币（NFT）应比照证券法进行严格监管吗？',
      background: 'NFT市场曾经历疯狂炒作和崩盘，数字藏品平台曾火爆。支持监管者认为可保护投资者；反对者认为会扼杀创意产业。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: 'NFT 是新形式的创意表达，不应受金融监管束缚。' },
        2: { info: '仅对具有明显证券属性的 NFT 实行有限监管。' },
        3: { info: '设立沙盒试点，边发展边完善规则。' },
        4: { info: '凡销售给普通公众的 NFT 都需注册，防止欺诈。' },
        5: { info: '所有 NFT 交易必须纳入严格金融监管，投机一律禁止。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'blockchain_gov',
    dim: 'crypto',
    agreeQuestion: {
      id: 'blockchain_gov_agree',
      text: '政府应积极推广区块链技术在公共服务中的应用（如政务存证、溯源）吗？',
      background: '区块链具有不可篡改特性，可提升政务透明度。但技术并不成熟，且存在性能瓶颈和能源问题。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '区块链效率不如中心化数据库，不应跟风。' },
        2: { info: '可在部分领域试用，但不宜盲目推广。' },
        3: { info: '认可其在需要强信任的场景下的价值。' },
        4: { info: '应列为新型基础设施，有计划地部署。' },
        5: { info: '是建设数字政府的关键技术，必须大规模投资。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },

  // ================================================================
  //  11. 巨型工程（4组）
  // ================================================================
  {
    id: 'mega',
    dim: 'infra',
    agreeQuestion: {
      id: 'mega_agree',
      text: '中国应继续大力推进像南水北调这样的超大型工程吗？',
      background: '超级工程可解决区域发展瓶颈，但也有巨额的财政投入和生态影响。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '耗费巨额资金，生态风险不可控，应投入民生。' },
        2: { info: '不反对，但反对缺乏严谨论证就仓促开工。' },
        3: { info: '有些必要，有些可能超前，应基于中长期规划决策。' },
        4: { info: '南水北调、川藏铁路等战略价值不可估量。' },
        5: { info: '是民族自豪感的来源，应继续推进更多标志性工程。' }
      }
    },
    detailQuestions: [
      {
        id: 'mega_environment',
        text: '超级工程的环境影响评价应达到什么标准？',
        background: '生态影响往往是长期且不可逆的。',
        type: 'radio',
        options: [
          { value:1, label:'最低标准，不影响工程推进', info:'发展优先。' },
          { value:2, label:'基本达标，满足法规要求', info:'合规即可。' },
          { value:3, label:'高标准，全面评估生态影响', info:'尽可能减少破坏。' },
          { value:4, label:'生态优先，不达标不得开工', info:'保护优先于建设。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'finance',
    dim: 'infra',
    agreeQuestion: {
      id: 'finance_agree',
      text: '基础设施建设应主要依靠财政拨款还是市场化融资？',
      background: '资金需求巨大，有政府财政、地方债、社会资本（PPP）等方式。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '基础设施可商业化，由社会资本投资运营，政府监管。' },
        2: { info: 'PPP模式值得推广，减轻财政负担。' },
        3: { info: '公益性政府主导，收益性市场主导。' },
        4: { info: '应确保公共属性，政府主导投资。' },
        5: { info: '基础设施是公共产品，必须全部由政府负担。' }
      }
    },
    detailQuestions: [
      {
        id: 'finance_science',
        text: '大科学装置（如大型对撞机）的建设应如何决策？',
        background: '投入巨大（数百亿至上千亿元），科学回报不确定性高。',
        type: 'radio',
        options: [
          { value:1, label:'优先民生项目，暂缓大科学', info:'资源有限，先解决眼前。' },
          { value:2, label:'充分论证后决定', info:'科学论证优先。' },
          { value:3, label:'在保障民生的基础上支持', info:'不能饿肚子搞超前研究。' },
          { value:4, label:'全力支持，抢占科学前沿', info:'科学突破推动国家未来。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'landmark',
    dim: 'infra',
    agreeQuestion: {
      id: 'landmark_agree',
      text: '地方政府兴建"城市地标"（如超高层摩天大楼、巨型雕塑）是否妥当？',
      background: '一些城市争建"第一高楼"，耗资数十亿，但往往运营困难或遭诟病为面子工程。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '市场会调节，城市需要名片，不应一味批评。' },
        2: { info: '若资金来自市场，政府不必过度干预。' },
        3: { info: '需严格论证经济与社会效益，防止浪费。' },
        4: { info: '应禁止用公共财政建设面子工程，钱用在刀刃上。' },
        5: { info: '形象工程劳民伤财，必须立法严禁。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'nature_reserve',
    dim: 'infra',
    agreeQuestion: {
      id: 'nature_reserve_agree',
      text: '设立国家公园和扩大自然保护区，即使影响当地经济发展也值得吗？',
      background: '中国正建立以国家公园为主体的自然保护地体系，但部分保护区仍面临旅游开发、原住民生活与保护的矛盾。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '保护成本过高，应允许适度旅游和利用资源发展经济。' },
        2: { info: '划定核心区禁止开发，实验区可有限利用。' },
        3: { info: '通过生态补偿和特许经营，让保护与发展平衡。' },
        4: { info: '生态价值不可替代，宁可牺牲短期增长也要扩大保护。' },
        5: { info: '所有原始生态系统都应划为保护区，禁止一切人类活动。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },

  // ================================================================
  //  12. 家庭结构（5组）
  // ================================================================
  {
    id: 'fertility',
    dim: 'family',
    agreeQuestion: {
      id: 'fertility_agree',
      text: '政府应当大幅增加育儿补贴（每月二孩及以上不低于2000元）吗？',
      background: '生育率已降至约1.0。多国经验显示现金补贴有一定效果，但财政成本高昂。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '补贴对其他纳税人不公平，效果有限，尊重生育自由。' },
        2: { info: '主要靠其他政策，单纯补贴效果不佳。' },
        3: { info: '日韩补贴效果不理想，应综合施策而非撒钱。' },
        4: { info: '每月1000元左右可缓解部分压力，但不足以改变决策。' },
        5: { info: '育儿成本是主因，2000元以上补贴才能真正减负。' }
      }
    },
    detailQuestions: [
      {
        id: 'fertility_childcare',
        text: '托育服务应主要依靠什么模式？',
        background: '0-3岁托育是短板，公办稀缺，私立昂贵。',
        type: 'radio',
        options: [
          { value:1, label:'家庭自行解决（父母或祖辈）', info:'传统模式足够。' },
          { value:2, label:'市场化托育机构', info:'市场满足，政府定标准。' },
          { value:3, label:'政府主导建设普惠性托育', info:'降低家庭负担。' },
          { value:4, label:'政府+社会力量合作扩大供给', info:'多元化投入，快速扩大。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'care',
    dim: 'family',
    agreeQuestion: {
      id: 'care_agree',
      text: '法律应强制子女履行赡养父母的义务吗？',
      background: '《老年人权益保障法》已规定赡养义务，但执行难。老龄化加剧，家庭养老功能弱化。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '法律介入家庭让亲情变味，孝敬是道德问题。' },
        2: { info: '条款太严易激化矛盾，现有已足。' },
        3: { info: '靠法律强制不现实，应建立完善的社会养老体系。' },
        4: { info: '当子女有能力却拒绝时，法律应提供救济。' },
        5: { info: '孝道是传统美德，法律应为道德后盾。' }
      }
    },
    detailQuestions: [
      {
        id: 'care_living',
        text: '养老模式应更倾向于哪种？',
        background: '家庭养老面临冲击，社区、机构等多种模式各有优劣。',
        type: 'radio',
        options: [
          { value:1, label:'家庭养老为主，子女承担主责', info:'传统模式。' },
          { value:2, label:'社区养老为主，提供日间照料', info:'不离家即可获服务。' },
          { value:3, label:'机构养老为主，养老院等专业机构', info:'专业化照料有保障。' },
          { value:4, label:'政府统一安排集中养老', info:'国家承担养老责任。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'same_sex_marriage',
    dim: 'family',
    agreeQuestion: {
      id: 'same_sex_marriage_agree',
      text: '同性婚姻是否应该合法化？',
      background: '全球已有超过30个国家和地区承认同性婚姻。支持者认为这是平等权利的体现；反对者基于宗教、传统或生育等理由反对。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '婚姻应限于一男一女，有违自然和传统。' },
        2: { info: '可给予民事伴侣权益，但不宜称之为"婚姻"。' },
        3: { info: '尊重不同观点，可通过法律提供平等保护。' },
        4: { info: '平等权无妥协，应当全面承认同性婚姻。' },
        5: { info: '不仅应合法化，还应保障同性伴侣收养等全部权利。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'multigen_tax',
    dim: 'family',
    agreeQuestion: {
      id: 'multigen_tax_agree',
      text: '你是否支持对多代同堂家庭（如子女与父母同住）给予额外的税收减免？',
      background: '支持者认为这有利于弘扬孝道、降低养老成本；反对者认为这等于变相惩罚选择分开居住的家庭。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '居住方式属个人自由，不应通过税收干涉。' },
        2: { info: '现有个人所得税的赡养老人专项附加扣除已足够。' },
        3: { info: '可对实际承担赡养义务的家庭提供适度补贴。' },
        4: { info: '多代同堂能减轻社会养老负担，值得用税收优惠引导。' },
        5: { info: '应大力鼓励大家庭，大幅减免个税或直接补贴。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'parent_school',
    dim: 'family',
    agreeQuestion: {
      id: 'parent_school_agree',
      text: '学校是否有权对学生的课外生活（如上网时间、交友）进行约束？',
      background: '部分学校要求学生签署"远离手机"承诺书，甚至规定到校着装发型。支持者认为有利于养成良好习惯；反对者认为管得太宽。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '课外时间完全是家庭责任，学校无权干预。' },
        2: { info: '只能通过家长沟通建议，不应强制。' },
        3: { info: '可针对严重影响学习的行为制定适度规则。' },
        4: { info: '学校有责任引导学生健康生活，包括课外行为。' },
        5: { info: '严格的校规是成才的保障，应全面规范一切可能不良行为。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },

  // ================================================================
  //  13. 劳动与就业（5组）
  // ================================================================
  {
    id: 'labor_minwage',
    dim: 'labor',
    agreeQuestion: {
      id: 'labor_minwage_agree',
      text: '最低工资标准应当由哪一级政府来设定？',
      background: '美国各州可自行规定；日本由各县决定；中国各省可在国家标准上浮动。更贴近基层可反映当地物价，但可能拉大地区差距。',
      type: 'radio',
      options: [
        { value:1, label:'全国统一标准，不得浮动', info:'减少区域竞争不公，但可能脱离部分地区生活成本。' },
        { value:2, label:'国家定底线，省级微调', info:'现行模式，兼顾底线与地方差异。' },
        { value:3, label:'完全由各省自行决定', info:'更能反映各地经济水平，但隐患是地区差距扩大。' },
        { value:4, label:'由各县市根据本地生活成本自主确定', info:'最贴近基层实际，但对执法和劳动力流动提出高要求。' }
      ]
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'labor_overtime',
    dim: 'labor',
    agreeQuestion: {
      id: 'labor_overtime_agree',
      text: '公司强制8点后熄灯禁止加班，员工却抱怨项目紧急时无法赶工。你如何看待这类做法？',
      background: '互联网行业"996"现象引发广泛讨论。多国设有最高工时限制，但强制熄灯等具体措施仍存争议。',
      type: 'radio',
      options: [
        { value:1, label:'反对，加班应由劳资协商', info:'政府不宜过度干涉企业自主。' },
        { value:2, label:'可设加班上限，不强制具体作息', info:'设定月/年加班上限，但日常由企业灵活安排。' },
        { value:3, label:'支持试点，但允许紧急例外', info:'强制熄灯有效，但需应急豁免通道。' },
        { value:4, label:'全面强制下班，超时企业重罚', info:'强力遏制加班文化，即便损失部分项目弹性。' }
      ]
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'labor_gig',
    dim: 'labor',
    agreeQuestion: {
      id: 'labor_gig_agree',
      text: '外卖骑手、网约车司机应当被认定为"雇员"还是"独立承包商"？',
      background: '现行法律下骑手多为"劳务关系"，不享受社保。欧盟已出台"平台工作指令"给予部分权益。',
      type: 'radio',
      options: [
        { value:1, label:'维持现状，自愿协商', info:'维持灵活性对平台和部分从业者有利，但保障不足。' },
        { value:2, label:'引入"第三类劳动形态"，享有部分保障', info:'欧盟方案，试图平衡保障与灵活。' },
        { value:3, label:'符合一定条件（如月接单超100单）即视为雇员', info:'通过客观标准自动赋予身份，减少争议。' },
        { value:4, label:'所有平台劳动者均法定为雇员，强制签约', info:'全面雇员化可最大化保障，但可能大幅增加平台成本。' }
      ]
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'labor_union',
    dim: 'labor',
    agreeQuestion: {
      id: 'labor_union_agree',
      text: '你期望所在企业的工会最应发挥什么作用？',
      background: '《工会法》规定工会代表职工利益，但实践中企业工会主席多由管理层兼职，独立性有限。',
      type: 'radio',
      options: [
        { value:1, label:'组织文体活动、发放节日福利', info:'服务职能为主，但维权能力弱。' },
        { value:2, label:'调解劳动争议，帮助职工维权', info:'能解决具体纠纷，但易与资方摩擦。' },
        { value:3, label:'代表职工与资方进行工资集体协商', info:'集体协商提升整体待遇，需更强独立性和谈判力。' },
        { value:4, label:'有权发起职工投票，必要时组织罢工', info:'赋予罢工权是国际通行的强硬机制，但争议较大。' }
      ]
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'labor_strike',
    dim: 'labor',
    agreeQuestion: {
      id: 'labor_strike_agree',
      text: '以下哪些行业的劳动者应被允许组织罢工？（最多选2项）',
      background: '罢工是劳资争议的最后手段。国际劳工组织对关键服务行业罢工有所限制。',
      type: 'multi',
      options: [
        { value:1, label:'制造业工人', info:'传统罢工主体，影响生产但非关键服务。' },
        { value:2, label:'物流快递业', info:'涉及民生，适度允许可平衡劳资力量。' },
        { value:3, label:'教师和医护人员', info:'罢工影响公共利益，多数国家严格限制。' },
        { value:4, label:'公务员', info:'冲击政权运行，普遍被禁止或严格管制。' },
        { value:5, label:'任何行业都不应允许罢工', info:'选择此项则否定罢工权的存在。【互斥：选此项后不可再选其他】' }
      ]
    },
    detailQuestions: [],
    skipThreshold: 2
  },

  // ================================================================
  //  14. 综合交叉（4组）
  // ================================================================
  {
    id: 'equity',
    dim: 'mixed',
    agreeQuestion: {
      id: 'equity_agree',
      text: '"分配正义"（缩小贫富差距）应优先于"生产激励"（保持增长动力）吗？',
      background: '中国基尼系数约0.47，显示收入差距偏大。过度再分配可能打击企业家精神，但不干预可能危及稳定。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '没有增长，再分配无从谈起，应先发展后公平。' },
        2: { info: '保持经济活力第一，在增长前提下适度改善分配。' },
        3: { info: '发展初期侧重效率，发达后转向公平。' },
        4: { info: '当前差距已过大，应优先公平，但需考虑对效率的影响。' },
        5: { info: '贫富差距危害远超效率损失，应强力再分配。' }
      }
    },
    detailQuestions: [
      {
        id: 'equity_gini',
        text: '你希望中国的基尼系数控制在什么水平以下？',
        background: '基尼系数0.4为警戒线，0.5以上为收入差距悬殊。中国当前约0.47。',
        type: 'radio',
        options: [
          { value:1, label:'0.5以下，与现状接近', info:'当前差距可接受。' },
          { value:2, label:'0.4以下，国际警戒线', info:'应降至警戒线以下。' },
          { value:3, label:'0.35以下，较理想', info:'追求较高的公平水平。' },
          { value:4, label:'0.3以下，极高公平', info:'追求极致的平等。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'population',
    dim: 'mixed',
    agreeQuestion: {
      id: 'population_agree',
      text: '中国是否应通过引入年轻移民来缓解人口负增长问题？',
      background: '2023年中国人口首次负增长。引进移民可快速补充劳动力，但也带来文化融合、社会服务压力等挑战。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '14亿人口，不应依靠移民，应提高本地生育率。' },
        2: { info: '只引进稀缺高技术人才，避免低端移民加剧社会矛盾。' },
        3: { info: '基于严谨的人口模型和影响评估来决策。' },
        4: { info: '劳动力短缺行业可有计划引进，缓解用工荒。' },
        5: { info: '许多国家靠移民缓解危机，我们应打开国门吸引全球年轻劳动力。' }
      }
    },
    detailQuestions: [
      {
        id: 'population_retire',
        text: '延迟退休年龄，你怎么看？',
        background: '现行退休年龄（男60、女55/50）已沿用数十年，人均寿命持续提高。',
        type: 'radio',
        options: [
          { value:1, label:'反对，保持现有退休年龄', info:'尊重劳动者意愿。' },
          { value:2, label:'小幅延迟2-3年', info:'渐进式调整。' },
          { value:3, label:'逐步延迟至65岁', info:'与国际接轨。' },
          { value:4, label:'大幅延迟至70岁', info:'充分利用老年人力资源。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'tech_ethics',
    dim: 'mixed',
    agreeQuestion: {
      id: 'tech_ethics_agree',
      text: '在发展新技术时，安全与伦理应优先于创新速度吗？',
      background: 'AI、基因编辑等技术发展快于伦理和法律跟进。谨慎可能错失机遇，激进则可能带来不可控风险。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '科技竞赛中速度就是一切，因谨慎落后后果更重。' },
        2: { info: '伦理和安全应融入创新，但不能成为阻碍。' },
        3: { info: '低风险技术应快速创新，高风险需更审慎。' },
        4: { info: '某些红线绝不能跨越，红线以内鼓励创新。' },
        5: { info: '若技术可能带来不可逆风险，即使有巨大利益也应暂停或禁止。' }
      }
    },
    detailQuestions: [
      {
        id: 'tech_ethics_ai',
        text: '设立全球性AI伦理审查委员会，你觉得有无必要？',
        background: '类似国际原子能机构，支持者认为可防止AI竞赛失控；反对者认为缺乏执行力且可能被政治化。',
        type: 'radio',
        options: [
          { value:1, label:'不必要，市场和国家会找到平衡', info:'自由发展即可。' },
          { value:2, label:'各国自行设立伦理委员会即可', info:'国家主权优先。' },
          { value:3, label:'应建立国际协调机制', info:'自愿参加，无强制。' },
          { value:4, label:'必须建立具有强制力的全球监管机构', info:'像核能一样严格监管。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'sharing',
    dim: 'mixed',
    agreeQuestion: {
      id: 'sharing_agree',
      text: '社区是否应当大力推广共享经济模式（共享工具、旧物交换等）？',
      background: '共享经济可提高资源利用率、减少浪费，但也面临管理难题。社区层面的共享比商业共享更可持续，但需居民自治和规范。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '共享单车乱象表明共享经济并不美好。' },
        2: { info: '让市场自行发展，无需特意推广。' },
        3: { info: '共享可节约资源，但必须有完善的规则来规范。' },
        4: { info: '工具共享、二手市场等值得提倡，促进邻里和环保。' },
        5: { info: '共享是绿色生活体现，政府应补贴、提供场地等支持。' }
      }
    },
    detailQuestions: [
      {
        id: 'sharing_bike',
        text: '共享单车乱停放应如何管理？',
        background: '便利同时造成严重市容问题，各地已采取划定停车区、电子围栏等措施。',
        type: 'radio',
        options: [
          { value:1, label:'完全由市场调节，企业自行管理', info:'企业应负全责。' },
          { value:2, label:'企业自律，加强运维和引导', info:'以企业改进为主。' },
          { value:3, label:'划定停车区域，违规停放处罚', info:'政府介入，罚款约束。' },
          { value:4, label:'政府统一管理，违规者扣分罚款', info:'最严厉执法。' }
        ]
      }
    ],
    skipThreshold: 2
  },

  // ================================================================
  //  15. 教育公平（5组）
  // ================================================================
  {
    id: 'edu_fair',
    dim: 'education',
    agreeQuestion: {
      id: 'edu_fair_agree',
      text: '是否应当完全取消重点中小学制度，实行随机派位就近入学？',
      background: '重点学校集中优质资源，产生学区房等问题。支持者认为可促进公平；反对者担心拉低整体教育质量。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '竞争选拔是公平的，取消重点会拖慢优秀学生发展。' },
        2: { info: '已通过多校划片缓解择校，不必完全取消。' },
        3: { info: '公平与质量并不绝对矛盾，关键在均衡资源。' },
        4: { info: '通过集团化办学等渐进手段缩小差距，自然淡化重点标签。' },
        5: { info: '所有公立学校应完全平等，随机派位最公平。' }
      }
    },
    detailQuestions: [
      {
        id: 'edu_fair_teacher',
        text: '为均衡教育资源，是否应强制优秀教师在不同学校间轮岗？',
        type: 'radio',
        options: [
          { value:1, label:'不应强制，尊重教师意愿', info:'强制可能降低积极性。' },
          { value:2, label:'有限度轮岗，给予补贴和晋升优惠', info:'以激励代替行政命令。' },
          { value:3, label:'全面推行教师轮岗制度，周期3年以上', info:'让名师流动成为常态。' },
          { value:4, label:'所有公立学校教师纳入统一调配系统', info:'彻底打破校际壁垒。' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'gaokao',
    dim: 'education',
    agreeQuestion: {
      id: 'gaokao_agree',
      text: '高考录取应该更侧重综合素质评价，还是维持现有的统一分数为主？',
      background: '综合素质评价将社会实践、特长等纳入录取参考，可避免"一考定终身"，但也可能为权力寻租提供空间。',
      type: 'radio',
      options: [
        { value:1, label:'完全统一分数，杜绝主观因素', info:'最公平，但可能忽视多元才能。' },
        { value:2, label:'分数为主，素质作为参考但不决定录取', info:'小步尝试。' },
        { value:3, label:'综合素质在特定专业（如艺术）中占比可达30%', info:'有限改革。' },
        { value:4, label:'大幅增加综合素质权重，分数只占50%', info:'全面推行素质教育导向。' }
      ]
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'vocational',
    dim: 'education',
    agreeQuestion: {
      id: 'vocational_agree',
      text: '是否应提高中等职业学校的招生比例，使更多初中毕业生进入职校？',
      background: '国家倡导"普职比大体相当"，但许多家长抵触，认为职校教学质量差、上升通道窄。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '职业教育是另一条路，但不应强制分流，尊重个人选择。' },
        2: { info: '不强制设定比例，提升职校质量后自然吸引学生。' },
        3: { info: '可提高比例，但必须同步打通升学通道（职教高考）。' },
        4: { info: '以市场用工需求为导向，动态调整普职比。' },
        5: { info: '德国双元制很成功，应强力推进职业教育。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'tutoring_ban',
    dim: 'education',
    agreeQuestion: {
      id: 'tutoring_ban_agree',
      text: '学科类校外培训应当被严格禁止吗？',
      background: '"双减"政策大幅压减了校外培训。支持者认为减轻家庭负担和焦虑；反对者认为压抑了个性化需求且难以彻底禁止。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '课外辅导是正常需求，政府不应过度干涉。' },
        2: { info: '限制广告和资本即可，不宜一刀切。' },
        3: { info: '允许非营利机构提供补充服务，取缔超前教学。' },
        4: { info: '严格限制学科培训，但可保留艺术体育类。' },
        5: { info: '所有形式的课外学科辅导都应禁绝，让教育回归学校。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'tuition',
    dim: 'education',
    agreeQuestion: {
      id: 'tuition_agree',
      text: '高等教育学费应当大幅降低甚至免费吗？',
      background: '中国公立大学学费相对较低（年均5000元左右），但仍有家庭感到吃力。一些国家实行免费高等教育。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '学费已不高，提高奖学金和助学贷款更精准。' },
        2: { info: '维持现有水平，扩大资助覆盖面。' },
        3: { info: '大幅降低学费，政府补足经费。' },
        4: { info: '全面免费，像德国一样，高等教育应是公共产品。' },
        5: { info: '高等教育是公共产品，不仅应免费，还应向学生提供生活补助。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },

  // ================================================================
  //  16. 性别与性取向（4组）
  // ================================================================
  {
    id: 'gender_quota',
    dim: 'gender',
    agreeQuestion: {
      id: 'gender_quota_agree',
      text: '是否应该强制规定上市公司董事会中女性的最低比例？',
      background: '挪威、法国等国已实行40%的强制配额。支持者认为可打破"玻璃天花板"；反对者认为应凭能力而非配额。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '配额制是对能力的否定，市场会自然调节。' },
        2: { info: '鼓励企业自愿制定目标，但不强制。' },
        3: { info: '仅限国有企业先行试点。' },
        4: { info: '强制要求一定比例（如30%），并设定达成期限。' },
        5: { info: '所有管理层都应严格执行性别比例，不限于董事会。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'paternity_leave',
    dim: 'gender',
    agreeQuestion: {
      id: 'paternity_leave_agree',
      text: '男性陪产假应当延长并强制休假吗？',
      background: '目前我国产假最长可达半年，但大多数省份陪产假仅7-15天。延长可鼓励男性分担育儿，但可能增加企业负担。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '陪产假不宜过长，企业成本太大。' },
        2: { info: '适当延长至1个月，不强制，鼓励为主。' },
        3: { info: '延长至3个月，且不能转让给配偶。' },
        4: { info: '男女同等产假，强制休假，像瑞典一样。' },
        5: { info: '育儿是共同责任，应强制男女各休半年，政府补贴企业成本。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'transgender',
    dim: 'gender',
    agreeQuestion: {
      id: 'transgender_agree',
      text: '你是否支持跨性别者根据其性别认同使用公共洗手间和更改身份证性别？',
      background: '一些国家允许"自我认同"即可更改法律性别，另一些则要求手术。公共场所如厕所的使用争议较大。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '生理性别才是唯一依据，不应以心理认同为准。' },
        2: { info: '可允许激素治疗后更改证件，但保留洗手间按生理性别。' },
        3: { info: '有医学证明后更改证件，洗手间设置无性别设施。' },
        4: { info: '自我认同即可改变证件，洗手间按认同性别使用。' },
        5: { info: '性别完全自我认定，并推广全性别洗手间。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'gender_edu',
    dim: 'gender',
    agreeQuestion: {
      id: 'gender_edu_agree',
      text: '中小学是否应该开展包含性别平等和尊重多元性取向的课程？',
      background: '部分国家将相关教育纳入必修，中国目前较为保守。支持者认为可减少歧视，反对者顾虑影响儿童价值观。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '学校不应教授这些，可能误导儿童。' },
        2: { info: '仅生理卫生知识即可，不需额外涉及。' },
        3: { info: '可作为选修或课外讲座，家长可选。' },
        4: { info: '应纳入正式课程，但侧重尊重与反歧视。' },
        5: { info: '必须强制开设，与国际接轨，消除刻板印象。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },

  // ================================================================
  //  17. 民族与文化认同（3组）
  // ================================================================
  {
    id: 'minority_lang',
    dim: 'ethnicity',
    agreeQuestion: {
      id: 'minority_lang_agree',
      text: '是否应该增加对少数民族语言教育的支持（如双语教学、民族语言传媒）？',
      background: '中国有55个少数民族，约6000万人使用民族语言。保护语言多样性有助于文化传承，但可能影响通用语言推广和融入主流社会。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '国家语言应统一，民族语言可自行传承，不必特殊支持。' },
        2: { info: '维持现状，自愿学习即可。' },
        3: { info: '在民族地区加强双语教育，保障使用权利。' },
        4: { info: '国家应出资扶持民族语言文化项目，维护多元。' },
        5: { info: '像保护大熊猫一样保护每种语言，即使成本再高。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'dialect',
    dim: 'ethnicity',
    agreeQuestion: {
      id: 'dialect_agree',
      text: '地域方言（如粤语、吴语、闽南语）是否应受到公共资源的保护与推广？',
      background: '一些城市提出"保护方言"，开设方言课程或播报方言。支持者视其为文化根脉；反对者认为应集中推广普通话。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '普通话是国家共同语，方言会自然消亡，无需干预。' },
        2: { info: '家庭传承即可，公共资源不宜投入。' },
        3: { info: '可在本地媒体和文化节目中适当使用方言。' },
        4: { info: '鼓励学校开设选修方言课，予以资金支持。' },
        5: { info: '所有方言都应像保护文物一样全面保护。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'cultural_assimilation',
    dim: 'ethnicity',
    agreeQuestion: {
      id: 'cultural_assimilation_agree',
      text: '外来移民（包括国内跨区域移民）应该主动融入当地主流文化吗？',
      background: '例如农村人口进入城市、国际移民来华，是否有义务学习本地语言、风俗？自由多元主义与融合主义有不同主张。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '保持自身文化特色是权利，社会应完全包容多元。' },
        2: { info: '尊重差异，但在公共领域遵守本地规则。' },
        3: { info: '政府可提供融入课程，自愿参加。' },
        4: { info: '应要求移民学习本地语言和核心价值观。' },
        5: { info: '只有充分同化，才能维护社会稳定和凝聚力。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },

  // ================================================================
  //  18. 城乡一体化（4组）
  // ================================================================
  {
    id: 'hukou',
    dim: 'urbanization',
    agreeQuestion: {
      id: 'hukou_agree',
      text: '是否应该彻底取消户籍制度，实现人口自由迁徙？',
      background: '户籍与教育、医疗、住房等公共服务挂钩。取消可消除歧视，但可能造成大城市资源不堪重负。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '大城市承载力有限，户籍是不可或缺的管理工具。' },
        2: { info: '全面取消不现实，但应大幅降低落户门槛。' },
        3: { info: '除少数超大城市外全部放开。' },
        4: { info: '完全取消限制，公共服务随人走。' },
        5: { info: '户籍制度是不平等根源，应立即废除，所有公共服务按常住人口配置。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'rural_land',
    dim: 'urbanization',
    agreeQuestion: {
      id: 'rural_land_agree',
      text: '农村宅基地和承包地是否应允许自由交易（入市）？',
      background: '目前农村土地流转受限，保障农民基本生计。入市可增加农民财产性收入，但也可能使部分农民失去最后保障。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '土地是农民的命根子，绝不能资本化。' },
        2: { info: '仅允许在集体内部流转，不出村。' },
        3: { info: '在试点地区有限开放，设定用途管制。' },
        4: { info: '全面放开，与城市土地同权同价。' },
        5: { info: '土地私有化是农民致富关键，应允许自由买卖且受法律完整保护。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'migrant_services',
    dim: 'urbanization',
    agreeQuestion: {
      id: 'migrant_services_agree',
      text: '城市应无条件为外来务工人员的子女提供同等义务教育吗？',
      background: '许多城市以学位紧张为由设限。保障公平会造成财政压力，不予保障则形成"留守儿童"问题。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '公办教育资源有限，应优先保障户籍儿童。' },
        2: { info: '提供基本学位，但允许有差别。' },
        3: { info: '逐步扩大供给，最终实现完全平等。' },
        4: { info: '立即全面平等，经费由中央转移支付。' },
        5: { info: '教育是基本人权，所有儿童无论户籍都应享受完全同等的公立教育。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'rural_edu',
    dim: 'urbanization',
    agreeQuestion: {
      id: 'rural_edu_agree',
      text: '城乡教育差距主要靠什么手段来缩小？',
      background: '农村学校面临师资流失、硬件不足等问题。各地尝试集团化办学、互联网+教育等模式。',
      type: 'radio',
      options: [
        { value:1, label:'引入市场力量，发展民办教育', info:'竞争提升质量。' },
        { value:2, label:'改善硬件条件，提高乡村教师待遇', info:'夯实基础保障。' },
        { value:3, label:'通过信息技术（远程直播课等）共享优质资源', info:'技术赋能。' },
        { value:4, label:'实施城市教师强制轮岗，把优秀教师派下去', info:'直接输入人力。' }
      ]
    },
    detailQuestions: [],
    skipThreshold: 2
  },

  // ================================================================
  //  19. 全球化与主权（3组）
  // ================================================================
  {
    id: 'foreign_invest',
    dim: 'globalization',
    agreeQuestion: {
      id: 'foreign_invest_agree',
      text: '是否应进一步缩减外资准入负面清单，扩大开放领域？',
      background: '中国已连续多年缩减负面清单，但在金融、通信、能源等领域仍有限制。更多开放可吸引外资，但也涉及国家安全。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '关键领域必须保留限制，防止外资控制命脉。' },
        2: { info: '审慎放开，确保安全再扩大。' },
        3: { info: '除少数核心安全领域外，其余全面放开。' },
        4: { info: '给予外资国民待遇，负面清单清零。' },
        5: { info: '全面开放才是大国自信，外资国民待遇加负面清单清零。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'prof_license',
    dim: 'globalization',
    agreeQuestion: {
      id: 'prof_license_agree',
      text: '是否应承认部分外国专业资格（如医生、律师、建筑师）在中国直接执业？',
      background: '目前外国医生在华行医需重新考试，流程繁琐。开放可吸引国际人才，但可能降低行业标准和安全。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info: '涉及公共安全，必须严格考核，不可直接承认。' },
        2: { info: '可签署互认协议，但限于少数高水平国家。' },
        3: { info: '实行过渡期，通过补充考试后允许执业。' },
        4: { info: '全面开放，国际通用执照应被直接认可。' },
        5: { info: '人才无国界，任何国际公认的执照都应被直接认可。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'data_sovereignty',
    dim: 'globalization',
    agreeQuestion: {
      id: 'data_sovereignty_agree',
      text: '在数字时代，应当强调"数据主权"还是推动全球数据自由流动？',
      background: '欧盟出台GDPR，中国出台《数据安全法》。两种路径在全球角力。',
      type: 'radio',
      options: [
        { value:1, label:'完全自由流动，互联网应是全球公域', info:'打破壁垒，驱动创新。' },
        { value:2, label:'一般商业数据可自由，个人敏感数据严格管控', info:'分级管理。' },
        { value:3, label:'数据以本地化存储为主，出境需安全评估', info:'国家数据主权优先。' },
        { value:4, label:'切断与全球互联网的自由连接，构筑数字长城', info:'确保绝对安全。' }
      ]
    },
    detailQuestions: [],
    skipThreshold: 2
  },

  // ================================================================
  //  20. 二次元文化专题（6组）
  // ================================================================
  {
    id: 'anime_censor',
    dim: 'social',
    agreeQuestion: {
      id: 'anime_censor_agree',
      text: '对进口动漫中的"暴力、色情、低俗"内容进行删减或下架，是否合适？',
      background: '近年多部日本动漫因画面尺度被要求修改后播出。支持者认为保护青少年；反对者认为损害作品完整性且审查标准不透明。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info:'创作自由应被最大化尊重，删改破坏作品完整性。' },
        2: { info:'通过年龄分级让不同群体各取所需，而非一刀切。' },
        3: { info:'不同作品不同尺度，不能一概而论。' },
        4: { info:'未成年人身心发育未成熟，需要特殊保护机制。' },
        5: { info:'对违规作品应采取最严厉措施，产生震慑。' }
      }
    },
    detailQuestions: [
      {
        id: 'anime_censor_system',
        text: '动漫内容审查应如何实施？',
        type: 'radio',
        options: [
          { value:1, label:'完全由市场自律，政府不介入' },
          { value:2, label:'行业制定自律公约，无强制性' },
          { value:3, label:'政府制定分级标准，平台依规执行' },
          { value:4, label:'播出前须经广电部门审批，违规重罚' }
        ]
      }
    ],
    skipThreshold: 2
  },
  {
    id: 'doujin_copyright',
    dim: 'social',
    agreeQuestion: {
      id: 'doujin_copyright_agree',
      text: '基于原作的同人创作（同人志、同人游戏）应该被视为侵权吗？',
      background: '同人创作在日本被默许以促进IP热度，但中国同人圈常面临版权方投诉，法律边界模糊。',
      type: 'radio',
      options: [
        { value:1, label:'完全侵权，应严格禁止', info:'未经许可使用原作元素，构成侵权。' },
        { value:2, label:'非商业性可允许，商业同人需授权', info:'区分商业与非商业，多数国家折中做法。' },
        { value:3, label:'只要注明原作来源即可自由创作', info:'给予最大程度的二次创作自由。' },
        { value:4, label:'同人属于合理使用，不受限制', info:'具有转化性和非竞争性，应受保护。' }
      ]
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'virtual_idol',
    dim: 'labor',
    agreeQuestion: {
      id: 'virtual_idol_agree',
      text: '虚拟主播（VUP）的幕后真人演员（中之人）应受到劳动法保护吗？',
      background: '国内虚拟主播行业快速发展，中之人的合同往往不平等，存在长时间工作、低分成、被强迫更换等问题。',
      type: 'radio',
      options: [
        { value:1, label:'不应保护，这是自愿合作', info:'双方关系自愿，法律不宜过度介入。' },
        { value:2, label:'应适用合同法，按合同纠纷处理', info:'但中之人往往缺乏议价能力。' },
        { value:3, label:'应纳入劳动法，保障社保和工作时长', info:'保障最低工资、社保和工时。' },
        { value:4, label:'必须强制签约、限制工时并保障底薪', info:'最严格保护，防止过劳和任意更换。' }
      ]
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'otaku_stigma',
    dim: 'social',
    agreeQuestion: {
      id: 'otaku_stigma_agree',
      text: '"二次元宅"被贴上"幼稚""逃避现实"等负面标签，是一种需要纠正的偏见吗？',
      background: '二次元文化在中国主流叙事中既被资本追捧，也常被贬低为不成熟。',
      type: 'radio',
      options: 'likert5',
      optionNotes: {
        1: { info:'部分作品确实有低俗内容，批评并非全无根据。' },
        2: { info:'某些内容偏离主流价值观，适度批评可理解。' },
        3: { info:'个人爱好无需他人评判，既不提倡也不反对。' },
        4: { info:'二次元是一种正当文化消费，不应被歧视。' },
        5: { info:'社会应充分尊重多元兴趣，消除对亚文化的污名化。' }
      }
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'comic_market',
    dim: 'social',
    agreeQuestion: {
      id: 'comic_market_agree',
      text: '大型动漫展会（如CP、BW）自由设立同人摊位的经营权，是否应免受场地和内容过度限制？',
      background: '国内漫展常因"擦边球"内容被要求整改甚至取消摊位。开放派认为丰富了交流，保守派担心不良内容。',
      type: 'radio',
      options: [
        { value:1, label:'严格审核每一个摊位，不符者不予通过', info:'最大限度确保安全，但限制交流。' },
        { value:2, label:'设立成人区和年龄分级管理', info:'成熟做法，但执行成本和边界是难点。' },
        { value:3, label:'仅禁止明显违法内容，其余自主管理', info:'政府守住底线，释放活力。' },
        { value:4, label:'完全放开，事后追责', info:'最宽松，但可能引发主办方自审风险。' }
      ]
    },
    detailQuestions: [],
    skipThreshold: 2
  },
  {
    id: 'anime_stream_copyright',
    dim: 'digital',
    agreeQuestion: {
      id: 'anime_stream_copyright_agree',
      text: '如何看待"字幕组"未经授权翻译传播动漫的行为？',
      background: '字幕组曾是中国爱好者观看海外新番的重要渠道，正版平台兴起后其合法性受质疑。',
      type: 'radio',
      options: [
        { value:1, label:'侵害版权，应严厉打击', info:'未经许可传播完整作品，损害正版。' },
        { value:2, label:'存在侵权，正版引进后应引导转型', info:'将民间翻译能力转化为正版服务。' },
        { value:3, label:'为爱发电，不宜与商业盗版等同', info:'无偿劳动促进了文化传播。' },
        { value:4, label:'在当前环境下，是文化传播的无奈选择，应予宽容', info:'正版尚未完全覆盖时发挥积极作用。' }
      ]
    },
    detailQuestions: [],
    skipThreshold: 2
  }
];
// 题库结束