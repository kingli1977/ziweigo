/**
 * 命理总结生成模块 - conclusion.js
 * 分两层：大众版（免费/通俗）+ 深度分析（免费开放）
 * 
 * 数据来源：js/five-elements-data.js（五行正统数据层）
 * 典籍依据：《紫微斗数全书》《三命通会》《五行大义》
 */

// ===== 宫位中文映射 =====
const PALACE_CN = {
  soulPalace: '命宫', siblingsPalace: '兄弟宫', spousePalace: '夫妻宫',
  childrenPalace: '子女宫', wealthPalace: '财帛宫', healthPalace: '疾厄宫',
  travelPalace: '迁移宫', surfacePalace: '迁移宫', friendsPalace: '交友宫',
  careerPalace: '官禄宫', propertyPalace: '田宅宫', spiritPalace: '福德宫',
  parentsPalace: '父母宫'
};

// ===== 获取五行数据层的引用 =====
function getWuxingData() {
  return window.FiveElementsData;
}

// ============================================================
// 主星深度分析数据库（大众版 - 通俗易懂）
// 每颗星包含：事业(3段)、财运(3段)、情感(3段)、健康(3段)
// + 适合行业(8个)、趋吉避凶(6条)、流年关键词、性格特质
// ============================================================

const STAR_ANALYSIS = {
  '紫微': {
    personality: '你天生自带一种气场，走到哪里都能镇住场。你骨子里有领导欲，不喜欢被人指手画脚，更愿意自己拿主意。你的自尊心很强，面子看得重，但这也是你上进的动力。你做事有格局，不会为小利所动，但有时候会让人觉得你有些高傲。其实你内心很重感情，只是不太善于表达。',
    career: {
      summary: '领导型人才，适合做决策者',
      detail: '你天生就是当领导的料。不是说你一定要当官，而是你在任何团队里都会自然而然地成为核心人物。你不喜欢被人管，更适合自己做主或者带团队。你的格局大，看问题比较长远，适合做战略决策而不是纠结细节。你在管理岗位上如鱼得水，但要注意不要过于专断，学会听取团队意见会让你的事业走得更远。',
      strengths: '决策力强、有魄力、格局大、善于用人',
      weaknesses: '容易独断、不善于倾听、有时过于好面子',
      phases: '25-35岁是事业打基础期，35-45岁是黄金发展期，45岁后事业趋于稳定。如果命盘中有左辅右弼会照，贵人运极旺，事业上升速度会更快。'
    },
    wealth: {
      summary: '财源广进但花销也大，需注意理财',
      detail: '紫微坐命的人不缺赚钱的机会，但花钱也大方。你赚钱的方式比较大气，不会在小事上斤斤计较，适合做大手笔的投资而不是小打小闹。你的财运和你的社会地位密切相关——位置越高，来钱越容易。但你的消费习惯也需要控制，应酬和面子消费是一笔不小的开支。',
      peakPeriod: '财运高峰期通常在35-50岁之间，这个阶段你的社会资源最丰富，赚钱渠道也最多。',
      advice: '建议在年轻时就开始建立理财习惯，不要等赚到了大钱才开始管理财务。紫微坐命的人容易在成功后大手大脚，要特别注意控制不必要的开支。'
    },
    love: {
      summary: '择偶眼光高，感情中占据主导',
      detail: '你对另一半的要求不低，不是随便什么人都能入得了你的眼。你欣赏有能力、有气质、有品位的伴侣，宁缺毋滥是你的态度。感情中你是主导方，习惯性地想要掌控关系的走向。你的另一半通常也很优秀，但你要注意不要过于强势而让对方有压力。',
      idealPartner: '适合找一个能包容你强势性格、同时又有自己事业和追求的伴侣。对方最好性格温和但不软弱，能给你建议但不会跟你对着干。',
      advice: '学会在感情中适当示弱，不要事事都要争上风。有时候退一步，感情反而更进一步。'
    },
    health: {
      summary: '注意脾胃和消化系统',
      detail: '紫微属土，对应脾胃。你容易因为应酬多、饮食不规律而出现消化系统问题。另外，你的性格容易给自己很大压力，长期的精神紧张也可能导致胃部不适。到了中年以后，要特别注意控制饮食和保持规律作息。',
      vulnerableOrgans: '脾胃、消化系统',
      seasonalWarning: '换季时（特别是春夏之交和秋冬之交）是脾胃最容易出问题的时候，这段时间要注意饮食清淡。',
      advice: '建议每天三餐规律，少吃辛辣油腻。如果有应酬，尽量控制饮酒量。适当运动有助于消化和减压。'
    },
    industries: ['政府机关', '企业管理', '金融投资', '高端服务业', '奢侈品行业', '房地产', '教育培训', '咨询行业'],
    remedies: [
      '紫微属土，有利方位在中央或本地发展，不宜远离家乡',
      '适合穿着黄色、棕色系衣物，有助于提升自信和运势',
      '办公桌上可放置陶瓷或玉石饰品，增强土行能量',
      '多参加高端社交活动，你的人脉就是最大的财富',
      '做事要有始有终，不要半途而废——紫微最忌虎头蛇尾',
      '保持谦逊，越是成功越要低调——紫微怕的就是傲慢自大'
    ],
    luckyItems: { color: '黄色、金色、棕色', direction: '中央、本地', numbers: [5, 6], season: '四季之交（换季时）' }
  },
  '天机': {
    personality: '你脑子转得特别快，别人还没想明白的事你已经想了两三步了。你好奇心很强，什么都想学、什么都想试，但有时候兴趣来得快去得也快。你适合做需要动脑的工作，越复杂的问题越能激发你的潜力。不过你有时候想太多，容易纠结犹豫。',
    career: {
      summary: '智慧谋划型，适合脑力工作',
      detail: '你是天生的军师和策划者。你擅长从纷繁复杂的信息中找到规律和突破口，适合做需要深度思考和分析的工作。你在团队中往往是那个出谋划策的人，虽然不一定是台前的领导者，但你的意见往往最关键。你的学习能力很强，新知识上手很快，但要注意深入钻研，不要浮在表面。',
      strengths: '思维敏捷、分析力强、学习快、善于策划',
      weaknesses: '容易犹豫不决、兴趣分散、有时想太多反而错失良机',
      phases: '20-30岁是探索期，你可能换过多个方向；30-40岁是聚焦期，你会找到真正适合的领域；40岁后是收获期，你的经验和智慧会转化为实际成果。'
    },
    wealth: {
      summary: '靠脑力赚钱，理财需果断',
      detail: '天机坐命的人不太适合体力劳动赚钱，你的财富来源于你的智慧和分析能力。你在投资理财方面有天赋，擅长做研究和分析，但容易犹豫不决错过最佳时机。你的收入可能不太稳定，时多时少，但总体来看不会太差。你适合做有技术含量的工作来赚钱。',
      peakPeriod: '财运高峰期通常在30-45岁，这个阶段你的专业技能和人脉积累到了一定程度，赚钱会比较轻松。',
      advice: '投资时不要反复纠结，分析到七成就该出手了。另外，你的副业运也不错，可以尝试把你的专业知识变现。'
    },
    love: {
      summary: '感情丰富但多变，需学会信任',
      detail: '天机是变动之星，感情上你比较多思多虑。你对另一半很好，很会体贴人，但有时候想太多反而制造了不必要的矛盾。你在感情中需要精神上的共鸣，如果两个人没有共同语言，你会很快失去兴趣。你的桃花不少，但稳定下来的时间可能比较晚。',
      idealPartner: '适合找一个能跟你聊得来、思维同步的伴侣。对方最好有自己的想法和见解，能跟你进行深度对话。太闷或者太粗线条的人会让你觉得无聊。',
      advice: '学会信任对方，不要总是猜疑和分析。感情不是数学题，不需要每件事都算得清清楚楚。有时候糊涂一点反而更幸福。'
    },
    health: {
      summary: '注意肝胆和神经系统',
      detail: '天机属木，对应肝胆。你容易因为用脑过度导致神经衰弱、失眠、头痛等问题。你的思维太活跃，有时候该休息的时候脑子还在转，导致睡眠质量不好。长期下来会影响肝胆功能。你需要学会让大脑真正放松。',
      vulnerableOrgans: '肝胆、神经系统、眼睛',
      seasonalWarning: '春季是肝气最旺的时候，容易急躁上火，这段时间要特别注意情绪管理和作息规律。',
      advice: '建议每天安排固定的放松时间，冥想、散步、听音乐都可以。睡前一小时不要看手机或做需要动脑的事。适当补充维生素B族，有助于神经健康。'
    },
    industries: ['科技研发', '策划咨询', '教育培训', '数据分析', '学术研究', '软件开发', '投资分析', '自媒体'],
    remedies: [
      '天机属木，有利方位在东方，适合向东发展事业',
      '适合穿着绿色、青色系衣物，有助于稳定情绪',
      '家中可养绿色植物，增强木行能量',
      '多做户外运动，特别是森林公园之类的地方，能帮你放松神经',
      '做事要学会专注，选定一个方向坚持到底——天机最忌三心二意',
      '减少熬夜，你的大脑需要足够的休息才能保持高效运转'
    ],
    luckyItems: { color: '绿色、青色、翠色', direction: '东方', numbers: [3, 8], season: '春季' }
  },
  '太阳': {
    personality: '你性格光明磊落，不喜欢藏着掖着，有什么说什么。你天生热心肠，看到别人有困难就会忍不住去帮忙。你的正能量感染力很强，身边的人都喜欢跟你在一起。但你的热情有时候会过度消耗自己，学会保护自己也很重要。',
    career: {
      summary: '光明正大，服务大众',
      detail: '你天生适合帮助别人的工作，在教育、媒体、公共服务领域能大放异彩。你的热心和正直会赢得很多人的信任和追随。你在团队中是那个带动气氛、鼓舞士气的人。你的事业往往和"人"密切相关，越是能影响和帮助更多人的工作，你做得越好。但要注意不要过度付出而忽略了自己的利益。',
      strengths: '热情正直、感染力强、善于激励他人、公正无私',
      weaknesses: '容易过度付出、不善于保护自己、有时太直白容易得罪人',
      phases: '25-35岁是积累期，你在建立自己的影响力；35-50岁是发光期，你的事业和社会影响力达到巅峰；50岁后要注意控制节奏，不要过度操劳。'
    },
    wealth: {
      summary: '先付出后收获，慷慨但需节制',
      detail: '太阳坐命的人财运和你的付出成正比——你付出越多，回报也越多。你不吝啬为别人花钱，大方是你的优点，但也可能变成缺点。你的财运有"日照中天"的特点，中年时期（35-50岁）通常是财运最好的时候。但你的钱来得快去得也快，需要养成储蓄习惯。',
      peakPeriod: '35-50岁是财运黄金期，你的社会影响力和人脉资源在这个阶段最为丰富，赚钱相对轻松。',
      advice: '学会为自己留一份。你可以大方，但不要大方到让自己为难。建议建立一个固定储蓄账户，每月自动转入。'
    },
    love: {
      summary: '热情主动但容易过度付出',
      detail: '你在感情中很主动很热情，一旦喜欢上一个人就会全力以赴。但有时候付出太多反而让对方觉得理所当然，甚至有压力。男性太阳坐命比较有阳刚之气，女性则有巾帼不让须眉的气魄。你的感情世界比较光明，不太搞暧昧那一套，喜欢就是喜欢，不喜欢就是不喜欢。',
      idealPartner: '适合找一个能欣赏你的热情、同时也能提醒你注意分寸的伴侣。对方最好性格沉稳，能让你在冲动时冷静下来。',
      advice: '学会在感情中保留三分给自己。你不需要为了爱一个人而完全燃烧自己，健康的感情是双方都在发光，而不是一方照亮另一方。'
    },
    health: {
      summary: '注意心血管和眼睛',
      detail: '太阳属火，对应心脏。你容易因为操劳过度导致心血管问题，也要注意用眼卫生。你的性格比较急躁，情绪波动大的时候容易心跳加速、血压升高。长期下来对心脏不利。你的眼睛也容易出问题，特别是经常对着电脑工作的人。',
      vulnerableOrgans: '心脏、眼睛、血液循环',
      seasonalWarning: '夏季是心火最旺的时候，容易心烦气躁，这段时间要注意控制情绪，避免过度暴晒。',
      advice: '控制情绪波动，学会放松。建议每天做30分钟有氧运动（散步、游泳等），既保护心脏又缓解压力。定期检查视力和心脏。'
    },
    industries: ['教育培训', '媒体传播', '公共服务', '医疗健康', '社会工作', '公益组织', '法律维权', '文化传媒'],
    remedies: [
      '太阳属火，有利方位在南方，适合向南发展',
      '适合穿着红色、橙色系衣物，有助于提升活力和气场',
      '佩戴红色饰品（如红玛瑙）可增强个人魅力',
      '适度晒太阳（早晨或傍晚），有助于补充阳气',
      '做事要学会收放自如，不要总是全力冲刺——太阳最忌过度消耗',
      '减少不必要的应酬，把精力留给真正重要的人和事'
    ],
    luckyItems: { color: '红色、橙色、紫色', direction: '南方', numbers: [2, 7], season: '夏季' }
  },
  '武曲': {
    personality: '你对钱有天生的敏感度，知道怎么赚钱怎么省钱。你做事果断，不拖泥带水，执行力很强。你看起来可能有些严肃，但其实很讲义气。你不喜欢拐弯抹角，说话做事都很直接。你的原则性很强，一旦决定了的事很难改变。',
    career: {
      summary: '财星坐命，擅长经营和理财',
      detail: '你是天生的生意人和管理者。你对数字敏感，善于发现商机，也有勇气去把握机会。你做事雷厉风行，不喜欢拖泥带水。你在金融、创业、管理领域有天然优势。但要注意不要过于功利，人际关系中的情感投入也是一种投资。你的事业通常在30岁后开始加速，40-50岁达到高峰。',
      strengths: '执行力强、判断果断、善于理财、吃苦耐劳',
      weaknesses: '有时过于功利、不善于表达感情、可能显得冷漠',
      phases: '25-35岁是学习和积累期，适合在别人的平台上磨练技能；35-45岁是创业或晋升的黄金期；45岁后财富积累进入稳定增长期。'
    },
    wealth: {
      summary: '天生财运好，正财运旺',
      detail: '武曲是正财星，你的财运基础比大多数人要好。你善于发现商机，也有勇气去把握。你的赚钱方式比较务实，不是靠运气而是靠实力。但你有的时候太贪心，容易在高风险投资上栽跟头。你的财路通常和你的专业技能或生意头脑直接相关。',
      peakPeriod: '35-55岁是财运最旺的20年，这个阶段你的经验和资源都在巅峰。',
      advice: '稳扎稳打是你的财运密码。不要因为一时的贪念去做超出能力范围的投资。设置止损线，保住本金比赚大钱更重要。'
    },
    love: {
      summary: '感情中较务实，需多表达爱意',
      detail: '武曲坐命的人在感情中比较务实，不太会说甜言蜜语，但会用行动证明你的爱。你给伴侣的安全感主要来自物质上的保障和实际行动。但你的伴侣可能更需要情感上的表达和陪伴。你需要注意不要因为太重视事业而忽略了感情生活。',
      idealPartner: '适合找一个理解你事业心、同时能引导你表达感情的伴侣。对方最好善解人意，不会因为你不够浪漫而抱怨。',
      advice: '多花时间陪伴另一半，不要只用钱来表达爱。一句真心的话、一个拥抱，有时候比一份昂贵的礼物更让人感动。'
    },
    health: {
      summary: '注意呼吸系统和骨骼',
      detail: '武曲属金，对应肺。你容易因为压力大导致呼吸系统问题，注意预防感冒、咳嗽和气喘。另外，武曲也主骨骼和关节，中年以后要注意关节保养。你的性格容易给自己很大压力，长期精神紧张也会影响免疫系统。',
      vulnerableOrgans: '肺、呼吸系统、骨骼关节',
      seasonalWarning: '秋季是肺气最旺的时候，容易咳嗽、咽干，这段时间要注意润肺，多喝温水。',
      advice: '多做有氧运动增强肺功能，保持空气清新。秋冬季节注意保暖，预防呼吸道感染。适当补充钙质，保护骨骼健康。'
    },
    industries: ['金融理财', '创业经营', '房地产', '制造业', '投资管理', '财务会计', '贸易', '矿业'],
    remedies: [
      '武曲属金，有利方位在西方，适合向西发展或从事与金属相关的行业',
      '适合穿着白色、银色、金色系衣物，有助于提升财运',
      '佩戴金属饰品（如金戒指、银手镯）可增强财运',
      '办公桌保持整洁有序，武曲最喜干净利落的环境',
      '学会适当放手，不要事事亲力亲为——武曲最忌独断专行',
      '多参加行业交流活动，你的人际网络就是你的钱脉'
    ],
    luckyItems: { color: '白色、银色、金色', direction: '西方', numbers: [4, 9], season: '秋季' }
  },
  '天同': {
    personality: '你是那种让人觉得舒服的人，天生有好福气。你不喜欢太累太拼的生活，更注重生活品质和内心的满足感。你的脾气好，很少跟人红脸，朋友也多。但有时候你的好脾气会被别人利用。你有艺术天赋，对美的事物有独特的品味。',
    career: {
      summary: '福星坐命，人缘是最大的资产',
      detail: '你天生有好人缘和高情商，这是你事业上最大的隐形资产。你不喜欢高压竞争的环境，更适合在和谐的氛围中工作。你的创意和审美能力很强，在文艺、设计、心理咨询等领域能发挥特长。你的事业可能不会像有些人那样大起大落，但总体会比较平顺，而且越老越吃香。',
      strengths: '情商高、人缘好、有创意、审美力强',
      weaknesses: '有时过于安逸、缺乏进取心、容易满足于现状',
      phases: '20-30岁比较迷茫，可能在多个方向之间摇摆；30-40岁逐渐找到方向；40岁后进入舒适期，事业和生活趋于平衡。'
    },
    wealth: {
      summary: '有福气但不聚财，需养成储蓄习惯',
      detail: '天同是福星，你一生不愁吃穿，但也不太容易发大财。你的钱来得容易去得也快——因为你享受生活，消费观念比较随性。你的财运特点是小财不断，但大财需要天时地利人和的配合。你需要有意识地建立理财计划，不然赚多少花多少。',
      peakPeriod: '财运相对平稳，没有特别突出的高峰期，但也不会太差。40岁后如果养成了储蓄习惯，晚年生活会比较富足。',
      advice: '建立强制储蓄计划，每月存下收入的20-30%。天同坐命的人容易在美食、旅行、享受上花太多钱，需要有意识控制。'
    },
    love: {
      summary: '桃花运好，感情丰富温柔',
      detail: '天同坐命的人感情丰富，异性缘好。你温柔体贴，很容易获得异性的好感。你在感情中比较被动，喜欢顺其自然的发展方式。你的桃花不少，但容易因为优柔寡断而错失良缘。你适合找一个能主动带动你的伴侣，两个人互补会更好。',
      idealPartner: '适合找一个有主见、能帮你做决定的伴侣。对方最好稍微强势一些，但不是粗暴的那种，而是在关键时刻能拿主意的人。',
      advice: '遇到合适的人就果断出手，不要总想着"再看看"。天同的人容易因为犹豫而错过好缘分。'
    },
    health: {
      summary: '注意肾脏和泌尿系统',
      detail: '天同属水，对应肾。你容易因为生活不规律、熬夜、饮食不节制等问题影响肾脏健康。另外，天同的人通常比较爱吃，容易发胖，中年以后要注意控制体重。你的体质偏寒，冬天要注意保暖。',
      vulnerableOrgans: '肾脏、泌尿系统、耳朵',
      seasonalWarning: '冬季是肾气最需要保护的时候，这段时间要注意保暖，少吃生冷食物。',
      advice: '多喝温水，保持规律作息。冬天注意腰部和脚部保暖。适当进行温和的运动（如瑜伽、太极），不要过度剧烈运动。'
    },
    industries: ['服务业', '文艺创作', '心理咨询', '人力资源', '餐饮', '旅游', '美容美体', '儿童教育'],
    remedies: [
      '天同属水，有利方位在北方，适合向北发展',
      '适合穿着蓝色、黑色系衣物，有助于提升运势',
      '佩戴水晶或珍珠饰品，增强水行能量',
      '多吃黑色食物（黑豆、黑芝麻、黑木耳），补肾养身',
      '学会自律和坚持，天同最忌贪图安逸——偶尔逼自己一把会有意外收获',
      '定期制定目标和计划，让你的福气转化为实际的成果'
    ],
    luckyItems: { color: '蓝色、黑色、灰色', direction: '北方', numbers: [1, 6], season: '冬季' }
  },
  '廉贞': {
    personality: '你是个有强烈个人魅力的人，走到哪里都是焦点。你能文能武，既会社交又有头脑。你在人多的场合特别吃得开，但也要注意避免是非纠纷。你的感情世界比较复杂，喜欢追求刺激和新鲜感。',
    career: {
      summary: '能文能武，多才多艺',
      detail: '廉贞坐命的人有很强的个人魅力和社交能力，适合需要交际应酬的工作。你在公关、营销、法律、外交等领域有天赋。你善于察言观色，能快速判断一个人的性格和需求。你的口才和说服力也很强，在谈判和销售中往往能占据优势。但你的事业可能经历一些波折，因为你的性格容易得罪人。',
      strengths: '社交能力强、口才好、有魅力、反应快',
      weaknesses: '容易招惹是非、有时过于圆滑、可能因为桃花影响事业',
      phases: '20-35岁是奋斗期，可能会经历一些挫折和转变；35-50岁是你的黄金期，人脉和能力都在巅峰；50岁后要注意守住成果。'
    },
    wealth: {
      summary: '偏财运旺，但花销不小',
      detail: '廉贞坐命的人偏财运不错，容易有意外之财或非工资收入。你的赚钱方式比较灵活，不走寻常路。但你的花销也不小，特别是交际应酬和个人享受方面的开支。你需要学会区分必要的社交投入和不必要的浪费。',
      peakPeriod: '30-45岁偏财运最旺，这个阶段你容易得到意外的赚钱机会。',
      advice: '控制应酬开支，不是所有的社交都值得花钱。建议把收入的一部分固定投资，不要让偏财变成过手财。'
    },
    love: {
      summary: '桃花旺盛需谨慎处理',
      detail: '廉贞是桃花星，你的异性缘非常好，走到哪里都有人关注你。这既是优势也是隐患——感情纠葛可能给你的生活和事业带来麻烦。你在感情中很浪漫，但有时会同时纠缠在多段关系中。已婚者要特别注意守住底线，不要因为一时冲动而破坏了稳定的感情。',
      idealPartner: '适合找一个能给你足够空间、同时又不会被你的魅力迷得失去自我的伴侣。对方最好有自己的生活和追求。',
      advice: '谨慎处理异性关系，学会说不。廉贞坐命的人最怕烂桃花影响正缘，宁可少一些追求者，也要保证感情的质量。'
    },
    health: {
      summary: '注意心脏和血液循环',
      detail: '廉贞属火，对应心脏。你容易因为情绪波动大影响心脏健康，也容易有血液循环方面的问题。你的情绪起伏比较大，有时候特别兴奋，有时候又很低落，这种波动对心脏很不利。另外，你需要注意控制饮酒，保护好肝脏。',
      vulnerableOrgans: '心脏、血液循环、皮肤',
      seasonalWarning: '夏季心火最旺，容易烦躁不安，这段时间要注意情绪管理，避免过度劳累。',
      advice: '保持情绪稳定，学会排解压力。建议每天做30分钟中等强度的运动（慢跑、游泳等），既锻炼心脏又调节情绪。定期检查心脏和血压。'
    },
    industries: ['公关营销', '法律', '演艺', '外交', '销售管理', '媒体', '美容', '奢侈品'],
    remedies: [
      '廉贞属火，有利方位在南方，适合向南发展',
      '适合穿着红色、紫色系衣物，有助于提升个人魅力',
      '佩戴红色饰品（如红玛瑙、石榴石），增强桃花运和事业运',
      '多参加文化艺术活动，廉贞最喜雅致的环境',
      '控制情绪，不要让一时冲动毁掉长期积累——廉贞最忌意气用事',
      '处理好人际关系中的是非，远离爱搬弄是非的人'
    ],
    luckyItems: { color: '红色、紫色、粉色', direction: '南方', numbers: [2, 7], season: '夏季' }
  },
  '天府': {
    personality: '你做事稳重踏实，不喜欢冒险，给人一种很可靠的感觉。你有理财头脑，善于积累和守成。你的信用和人品是你最大的资本。你可能不是最有创意的人，但你是最能把事情做好的人。你重视家庭和稳定的生活。',
    career: {
      summary: '稳健务实型，适合长期积累',
      detail: '天府是财库星，你天生有管理财务和资源的能力。你适合做需要长期积累的工作，而不是短期投机。你在银行、保险、房地产等领域有天然优势。你的做事风格是稳扎稳打，一步一步来，虽然速度可能不快，但每一步都很扎实。你在团队中是那个最让人放心的人。',
      strengths: '稳重可靠、善于理财、信用好、做事踏实',
      weaknesses: '有时过于保守、缺乏冒险精神、可能错失快速发展的机会',
      phases: '25-35岁是打基础期，适合在大平台积累经验和资源；35-50岁是稳步上升期，财富和地位同步增长；50岁后享受前期积累的成果。'
    },
    wealth: {
      summary: '善于守财，财富稳步增长',
      detail: '天府坐命的人天生有理财头脑，善于积累和守财。你不一定能一夜暴富，但你的财富会稳步增长，而且很少会出现大的亏损。你的理财风格偏保守，喜欢稳定收益的投资产品。但有时候过于保守反而错失了好的投资机会。',
      peakPeriod: '财运高峰期在40-60岁，这个阶段你的资产配置最合理，被动收入占比越来越高。',
      advice: '适当增加投资比例，不要只守不攻。建议把资产的70%放在稳健投资上，30%可以尝试一些中等风险的机会。'
    },
    love: {
      summary: '感情稳定，给人安全感',
      detail: '你在感情中比较稳定，一旦认定了一个人就会认真对待。你给伴侣安全感，是那种"靠得住"的伴侣。但有时候你可能显得不够浪漫，日子过得太平淡。你的另一半通常也很务实，两个人的关系建立在相互信任和共同经营的基础上。',
      idealPartner: '适合找一个同样重视家庭、性格踏实的伴侣。对方最好能偶尔给你一些惊喜和浪漫，让生活不那么平淡。',
      advice: '适当增加生活情趣，不要把感情经营得像理财一样。偶尔的惊喜和浪漫是感情的调味剂。'
    },
    health: {
      summary: '注意脾胃，控制饮食',
      detail: '天府属土，对应脾胃。你容易因为饮食不当导致消化系统问题，特别是中年以后。你的生活比较规律，但可能在饮食上不太注意——喜欢吃的东西就吃太多。另外，你的性格比较内敛，有压力不太会表达，长期积累也可能影响消化功能。',
      vulnerableOrgans: '脾胃、消化系统',
      seasonalWarning: '换季时脾胃最敏感，这段时间要特别注意饮食清淡，少吃生冷。',
      advice: '均衡饮食，不要暴饮暴食。每餐七八分饱就好。适当运动促进消化，饭后散步是好习惯。'
    },
    industries: ['银行金融', '保险', '房地产', '仓储物流', '行政管理', '基金管理', '审计', '物业管理'],
    remedies: [
      '天府属土，有利方位在中央或本地，适合在家乡或就近发展',
      '适合穿着黄色、棕色系衣物，有助于稳定运势',
      '家中可摆放陶瓷花瓶或玉石摆件，增强财运',
      '多做稳健型理财，天府最适合长期投资',
      '偶尔冒一点小风险——天府最忌过于保守而错失良机',
      '建立人脉圈，多参加行业活动，让更多人认识你的实力'
    ],
    luckyItems: { color: '黄色、棕色、米色', direction: '中央', numbers: [5, 10], season: '四季之交' }
  },
  '太阴': {
    personality: '你心思细腻，观察力特别强，别人注意不到的细节你都能发现。你内向但内心世界很丰富，喜欢安静的环境。你对美有很高的追求，审美品味很好。你的感情很细腻，容易被感动，也容易受伤。你适合做需要耐心和细心的工作。',
    career: {
      summary: '细腻敏感型，适合文艺和财务工作',
      detail: '太阴坐命的人心思细腻，观察力强，适合做需要耐心和细心的工作。你在文艺、设计、财务分析等领域有天赋。你内向但内心世界很丰富，你的创意往往来源于对生活的深度观察和感受。你不适合高压、快节奏的工作环境，那样会让你很焦虑。你的事业可能起步比较慢，但后劲十足。',
      strengths: '细心、审美力强、有耐心、善于观察',
      weaknesses: '容易犹豫、有时过于敏感、不太善于自我推销',
      phases: '25-35岁是摸索期，适合多尝试不同方向；35-45岁是成熟期，专业能力达到较高水平；45岁后是你的收获期，经验和品味是你最大的竞争力。'
    },
    wealth: {
      summary: '不动产运势好，适合长线投资',
      detail: '太阴是田宅主，你的财运和房产、不动产密切相关。你可能不是最会赚钱的人，但你的资产配置很稳健。你有储蓄的好习惯，不会乱花钱。你的财运特点是细水长流，通过长期的积累和稳健的投资来实现财富增长。',
      peakPeriod: '财运高峰期在35-55岁，特别是购置不动产的好时机通常在这个阶段。',
      advice: '关注房产和不动产投资，适合长线持有。你的理财方式应该以稳健为主，不适合高风险投资。'
    },
    love: {
      summary: '温柔浪漫，感情细腻',
      detail: '太阴坐命的人感情细腻温柔，很会照顾人。你对另一半体贴入微，能注意到对方很小的情绪变化。但有时候太过敏感容易受伤，对方无心的一句话可能让你纠结很久。你在感情中比较被动，喜欢被追求的感觉。你的理想伴侣是那种能给你安全感、同时又懂得欣赏你细腻的人。',
      idealPartner: '适合找一个性格温暖、阳光、能给你安全感的伴侣。对方最好不太粗线条，能注意到你的情绪变化。',
      advice: '学会坚强，不要因为小事过度伤心。你的敏感是优点也是弱点，需要学会分辨哪些值得在意、哪些不值得。'
    },
    health: {
      summary: '注意肾脏和妇科（女性）',
      detail: '太阴属水，对应肾。女性要特别注意妇科保养，男性注意肾脏健康。你的体质偏寒，容易手脚冰冷，冬天特别怕冷。你的情绪波动会影响内分泌，保持好心情对健康很重要。',
      vulnerableOrgans: '肾脏、生殖系统、眼睛',
      seasonalWarning: '冬季最需要保暖，少吃生冷食物，特别是月经期间。',
      advice: '注意保暖，少吃生冷食物。冬天可以多喝温补的汤水。保持情绪平稳，减少焦虑和忧郁。'
    },
    industries: ['文艺创作', '设计', '财务分析', '心理咨询', '房地产', '室内设计', '美容', '出版'],
    remedies: [
      '太阴属水，有利方位在北方，适合向北发展或从事与水有关的行业',
      '适合穿着蓝色、黑色、银白色系衣物，有助于提升运势',
      '佩戴珍珠或月亮石饰品，增强阴柔之美和直觉力',
      '多亲近水边环境（湖边、海边），有助于平复情绪',
      '培养一项艺术爱好，你的审美天赋需要出口——太阴最忌压抑自我',
      '多参加社交活动，克服内向带来的孤立感'
    ],
    luckyItems: { color: '银白、浅蓝、月光色', direction: '北方', numbers: [1, 6], season: '冬季' }
  },
  '贪狼': {
    personality: '你兴趣广泛，学什么都快，社交能力很强，朋友遍天下。你的好奇心旺盛，对新鲜事物充满热情。你的魅力很大，异性缘特别好。但你的兴趣容易三分钟热度，需要学会专注和坚持。你适合多变化、有挑战性的生活。',
    career: {
      summary: '多才多艺，交际广泛',
      detail: '贪狼坐命的人兴趣广泛，学什么都快，但容易三分钟热度。你的社交能力很强，朋友遍天下，这是你最大的事业资产。你在演艺、公关、营销等需要人际交往的领域有天然优势。你的创造力也很强，善于将不同领域的知识融会贯通。但你需要学会在一个方向上深耕，否则容易样样通样样松。',
      strengths: '社交能力强、多才多艺、学习快、创意丰富',
      weaknesses: '三分钟热度、容易分心、有时过于追求享乐',
      phases: '20-35岁是探索期，你可能尝试了很多方向；35-45岁需要聚焦，选定一个领域深耕；45岁后如果能坚持下来，会有丰厚的回报。'
    },
    wealth: {
      summary: '赚钱靠人脉，社交就是投资',
      detail: '贪狼坐命的人财运和人脉关系很大。你能通过社交获得很多赚钱机会，但也容易因为应酬花销大。你的赚钱方式灵活多变，不拘一格。你有偏财运，但需要控制冲动消费。你的财运和你的社交活跃度正相关——越活跃越有机会，但也要注意区分有效社交和无效社交。',
      peakPeriod: '30-50岁是财运最旺的时期，这个阶段你的社交网络最广，机会也最多。',
      advice: '把社交转化为实际收益，别只花钱不赚钱。每次社交活动后，思考一下哪些关系值得深耕。'
    },
    love: {
      summary: '桃花极旺，需学会选择',
      detail: '贪狼是正桃花星，你的异性缘极好。但桃花多不代表每段感情都能长久，你需要在众多选择中找到真正合适的人。你在感情中很浪漫，喜欢追求新鲜感，但长久的感情需要更多的经营和付出。你的感情经历可能比较丰富，但最终会找到一个能让你安定下来的人。',
      idealPartner: '适合找一个有趣、有活力、能跟上你节奏的伴侣。对方最好也有广泛的兴趣和社交圈，不会限制你的自由。',
      advice: '宁缺毋滥，不要被表面迷惑。学会在众多选择中看清谁才是真正适合你的人。'
    },
    health: {
      summary: '注意肝胆，控制应酬',
      detail: '贪狼属木，对应肝胆。你容易因为应酬多、饮酒过度、作息不规律导致肝脏问题。你的社交活动频繁，吃喝应酬是常事，这对肝脏的负担很大。另外，你追求享乐的性格可能让你忽视健康警告信号。',
      vulnerableOrgans: '肝胆、生殖系统',
      seasonalWarning: '春季肝气最旺，如果你本来就容易上火，春天要特别注意控制饮酒和情绪。',
      advice: '控制饮酒，注意作息规律。建议每周至少有3天不参加应酬，给肝脏恢复的时间。多喝菊花茶和枸杞水，养肝明目。'
    },
    industries: ['演艺娱乐', '公关营销', '餐饮', '旅游', '互联网', '社交平台', '时尚', '健身美容'],
    remedies: [
      '贪狼属木，有利方位在东方，适合向东发展',
      '适合穿着绿色、青色系衣物，有助于稳定心神',
      '家中可摆放绿色植物或木质装饰，增强木行能量',
      '学会专注一件事坚持到底——贪狼最忌三心二意',
      '控制社交频率，不是所有局都值得去——把时间留给真正重要的人',
      '培养一项长期爱好，让你的好奇心有稳定的出口'
    ],
    luckyItems: { color: '绿色、翠色', direction: '东方', numbers: [3, 8], season: '春季' }
  },
  '巨门': {
    personality: '你口才非常好，善于辩论和分析，逻辑思维很强。你对什么事情都喜欢追根究底，不弄明白不罢休。你有时会显得比较多疑，对人不轻易信任。但你的观察力和分析能力是你最大的优势。你适合做需要深度思考和表达的工作。',
    career: {
      summary: '口才出众，善于分析和辩论',
      detail: '巨门坐命的人口才非常好，善于辩论和分析。你适合做需要说话和思考的工作，在法律、教育、咨询领域有很大优势。你的说服力很强，能让别人接受你的观点。但你的直言不讳有时会得罪人。你的事业可能经历一些口舌是非，需要学会说话的艺术。',
      strengths: '口才好、分析力强、逻辑清晰、善于质疑',
      weaknesses: '容易招口舌是非、有时过于多疑、可能因为说话太直伤人',
      phases: '25-35岁是磨练期，你的口才和分析能力在这个阶段快速提升；35-50岁是专业领域的深耕期，你的权威性逐渐建立；50岁后享受专业声望带来的回报。'
    },
    wealth: {
      summary: '靠口才和分析赚钱',
      detail: '巨门坐命的人财运和你的口才有很大关系。你能通过演讲、教学、咨询、写作等方式赚钱。你也善于分析和发现投资机会。但你的多疑性格有时会让你错过需要快速决策的机会。另外，口舌是非可能导致破财——说错话得罪人，可能损失商业合作。',
      peakPeriod: '35-50岁财运最好，这个阶段你的专业能力和声望达到一定高度，赚钱比较轻松。',
      advice: '言多必失，说话注意场合和分寸。投资时既要分析透彻，也要学会在信息足够时果断出手。'
    },
    love: {
      summary: '感情中多猜疑，需学会信任',
      detail: '巨门是暗星，你在感情中容易疑神疑鬼，对另一半不够信任。你的观察力很强，能发现很细微的变化，但有时会过度解读对方的言行。你的感情矛盾往往不是因为真的有问题，而是因为你怀疑有问题。你需要学会信任和沟通。',
      idealPartner: '适合找一个坦荡、直率、让你放心的伴侣。对方最好善于表达，不会让你猜来猜去。',
      advice: '学会信任，有话直说不要猜测。给伴侣一些信任和空间，你的怀疑只会把对方推远。'
    },
    health: {
      summary: '注意口腔和食道',
      detail: '巨门与口有关，你容易有口腔、咽喉方面的问题。也要注意因情绪问题导致的消化不良——你一紧张或焦虑就会影响食欲和消化。你的思虑过多也会影响睡眠质量。',
      vulnerableOrgans: '口腔、咽喉、食道',
      seasonalWarning: '秋冬季节干燥，容易出现咽喉不适，这段时间要注意多喝水，保持口腔卫生。',
      advice: '注意口腔卫生，定期检查牙齿。少食辛辣刺激。学会放松心态，减少不必要的忧虑。'
    },
    industries: ['法律服务', '教育培训', '咨询顾问', '媒体', '审计', '研究', '翻译', '写作'],
    remedies: [
      '巨门属水/暗星，有利方位在北方，适合安静的环境工作',
      '适合穿着深蓝色、灰色系衣物，有助于沉稳气质',
      '说话前多想三秒——巨门最忌口无遮拦',
      '多培养信任感，不要对每件事都追根究底',
      '学会赞美和鼓励别人，不要总是挑毛病',
      '写作和记录是很好的能量出口，把你的分析力转化为文字'
    ],
    luckyItems: { color: '深蓝、灰色、白色', direction: '北方', numbers: [1, 6], season: '冬季' }
  },
  '天相': {
    personality: '你做事有条理，善于整理和协调，是天生的好助手和参谋。你随和但不失原则，能和各种类型的人打交道。你在团队中是那个让一切井井有条的人。你的组织能力和执行力很强，但有时候过于追求完美。',
    career: {
      summary: '辅佐型人才，适合管理和协调',
      detail: '天相是印星，你天生适合做辅佐和参谋的角色。你做事有条理，善于整理和协调，是领导身边不可或缺的帮手。你在行政管理、项目管理、人力资源等领域有天然优势。你不是最出风头的人，但你是让一切运转正常的那个人。你的事业通常比较稳定，不会大起大落。',
      strengths: '组织能力强、条理清晰、善于协调、忠诚可靠',
      weaknesses: '有时过于追求完美、缺乏主见、可能过于依赖他人',
      phases: '25-35岁是打基础期，适合在大平台积累经验；35-50岁是专业领域的成熟期，你的管理能力得到认可；50岁后可能承担更重要的幕后角色。'
    },
    wealth: {
      summary: '稳定收入型，善于理财',
      detail: '天相坐命的人不太适合高风险投资，你的财运来自稳定的工作收入。你善于理财，不会乱花钱，消费观念比较理性。你的财富增长是渐进式的，通过长期的工资收入和稳健理财来实现。你的衣食品味不错，但不会过度消费。',
      peakPeriod: '没有明显的财运高峰期，但整体平稳上升。35岁后收入会稳步增加。',
      advice: '保持稳定收入来源的同时，适当学习理财知识，让闲钱也为你工作。'
    },
    love: {
      summary: '随和体贴，需保持自我',
      detail: '你在感情中比较随和，愿意迁就对方。你是一个体贴的伴侣，善于照顾人的感受。但要注意不要失去自我，也要有自己的底线和原则。你容易被强势的伴侣吸引，但对方如果过于霸道可能会让你很压抑。',
      idealPartner: '适合找一个有主见但尊重你意见的伴侣。对方最好在关键时刻能帮你做决定，但在平时给你足够的自主空间。',
      advice: '适当表达自己的想法，不要一味妥协。你的感受同样重要。'
    },
    health: {
      summary: '注意皮肤和消化系统',
      detail: '天相属水，对应肾脏。你容易有皮肤过敏、湿疹等问题。消化系统也比较敏感，容易因为情绪波动影响食欲。你的体质受环境影响较大，换季时要特别注意。',
      vulnerableOrgans: '皮肤、肾脏、消化系统',
      seasonalWarning: '换季时皮肤问题高发，这段时间要注意保湿和防晒。',
      advice: '多喝水，保持皮肤清洁和保湿。饮食清淡，少吃可能引起过敏的食物。保持好心情，减少压力对皮肤的影响。'
    },
    industries: ['行政管理', '秘书助理', '人力资源', '政府公务员', '项目管理', '品质管理', '医疗管理', '餐饮管理'],
    remedies: [
      '天相属水，有利方位在北方，适合在有秩序的环境中工作',
      '适合穿着蓝色、白色系衣物，有助于提升专业形象',
      '学会独立决策，不要总是等待他人的指示——天相最忌没有主见',
      '多培养自己的核心竞争力，不要只做辅助角色',
      '适当表达自己的想法和需求，不要总是压抑自己',
      '选择一个好的平台和领导，你的成功和环境密切相关'
    ],
    luckyItems: { color: '蓝色、白色', direction: '北方', numbers: [1, 6], season: '冬季' }
  },
  '天梁': {
    personality: '你有长辈风范，做事稳重有担当。你是那种遇到困难能冷静应对的人，而且你很愿意帮助别人解决问题。你重视原则和道德，有正义感。你的贵人运很好，关键时刻总有人拉你一把。你适合做老师、医生、顾问等助人的角色。',
    career: {
      summary: '清贵之星，逢凶化吉',
      detail: '天梁是荫星，你有逢凶化吉的好运气。你做事稳重，有长者风范，适合做老师、医生、顾问等助人行业。你的贵人和长辈缘特别好，事业发展中往往能得到上级或长辈的提携。你的事业不会特别激进，但会很稳，而且越老越有影响力。',
      strengths: '稳重有担当、正义感强、善于解决问题、贵人运好',
      weaknesses: '有时过于保守、可能显得古板、不太善于变通',
      phases: '25-35岁是积累期，你在建立专业能力和社会声望；35-50岁是成熟期，你的影响力逐渐扩大；50岁后成为领域内的权威人物。'
    },
    wealth: {
      summary: '不缺钱但不太聚财',
      detail: '天梁坐命的人不太在意物质享受，你对钱财看得比较淡。你的财运通常是"够用就好"的状态，不会太穷也不会太富。但你的贵人运好，在需要钱的时候往往能找到解决办法。你的消费观念比较节俭，不会乱花钱。',
      peakPeriod: '财运高峰期在40-55岁，这个阶段你的社会地位和收入同步增长。',
      advice: '适当关注理财，为将来做打算。你不需要追求大富大贵，但基本的财务规划还是必要的。'
    },
    love: {
      summary: '感情中较传统，重视家庭',
      detail: '天梁坐命的人在感情中比较传统和保守。你重视家庭和责任，是靠谱的伴侣。但有时候可能过于严肃而缺少浪漫。你对另一半很忠诚，但也希望对方同样重视家庭。你的感情通常比较稳定，不会经历太多波澜。',
      idealPartner: '适合找一个同样重视家庭、性格稳重的伴侣。对方最好能偶尔给你一些轻松和欢笑，让你不要总是那么严肃。',
      advice: '适当增加生活情趣，不要太过古板。偶尔的浪漫和惊喜会让感情更甜蜜。'
    },
    health: {
      summary: '注意脾胃，避免操劳过度',
      detail: '天梁属土，对应脾胃。你容易因为操心过度导致消化问题。你的性格比较负责任，什么事都往自己身上揽，长期下来精神压力很大。到了中年以后，要特别注意消化系统的保养。另外，你容易因为太关心别人而忽略自己的身体。',
      vulnerableOrgans: '脾胃、消化系统',
      seasonalWarning: '换季时最容易因为操心而影响消化，这段时间要注意放松和饮食调理。',
      advice: '规律作息，适当放松。学会适当拒绝，不要什么事都揽在自己身上。你的健康也很重要。'
    },
    industries: ['医疗', '教育', '宗教', '社会福利', '保险', '法律', '公务员', '咨询'],
    remedies: [
      '天梁属土，有利方位在中央或本地，适合稳定的环境',
      '适合穿着黄色、棕色系衣物，有助于增强稳定感',
      '多参加公益活动，天梁最喜积德行善',
      '学会适当放松，不要总是操心——天梁最忌过度操劳',
      '保持开放心态，接受新的观念和方式',
      '培养一项能让你放松的爱好，如书法、太极、园艺'
    ],
    luckyItems: { color: '黄色、棕色', direction: '中央', numbers: [5, 10], season: '四季之交' }
  },
  '七杀': {
    personality: '你天生有不服输的劲头，喜欢挑战和冒险，别人不敢做的事情你敢做。你的执行力很强，做事干脆利落。你的性格比较强势，爱恨分明，脾气上来的时候很冲。但你的正义感也很强，看不惯不公平的事情。你适合在竞争激烈的环境中发展。',
    career: {
      summary: '开创冲劲型，适合挑战性工作',
      detail: '七杀是将星，你天生有领导力和执行力。你喜欢挑战和冒险，适合做别人不敢做的事情。你在军警、创业、体育等领域有天然优势。你的魄力和决断力是你最大的优势，但你的急躁和冲动可能让你在决策时考虑不够周全。你的事业可能经历一些大起大落，但你的韧性很强，每次跌倒都能爬起来。',
      strengths: '执行力强、有魄力、敢于冒险、意志力坚强',
      weaknesses: '容易冲动、有时过于强势、可能得罪人',
      phases: '20-35岁是冲锋期，你在这个阶段经历最多挑战和磨练；35-50岁是成熟期，你的经验和判断力大幅提升；50岁后学会控制节奏，事业趋于稳定。'
    },
    wealth: {
      summary: '大起大落型，需控制风险',
      detail: '七杀坐命的人财运波动大，有时赚很多，有时又亏不少。你的胆量大，敢于投资，这让你有机会获得高额回报，但也容易因为过于冒险而遭受重大损失。你需要学会设置止损线，控制每次投资的风险比例。',
      peakPeriod: '财运高峰期不太稳定，可能出现在30-40岁或40-50岁，取决于你的行业和投资策略。',
      advice: '设置止损线，不要赌上身家。建议把资金分成几份，每次只用其中一份做高风险投资，保住底线比赚大钱更重要。'
    },
    love: {
      summary: '感情激烈，爱恨分明',
      detail: '七杀坐命的人感情很浓烈，爱恨分明。你在感情中很霸道，要么不爱，要么全力以赴。你的占有欲比较强，可能让对方有窒息感。你适合找一个同样有个性、不会轻易被你压制的伴侣。你的感情可能经历一些激烈的冲突和分离，但真正爱你的人会留下。',
      idealPartner: '适合找一个同样有主见和个性的伴侣，两个人旗鼓相当。对方最好能理解你的强势，但也有自己的底线。',
      advice: '给对方空间，学会放手。感情不是战场，不需要争个输赢。学会温柔，你的强势在感情中不一定管用。'
    },
    health: {
      summary: '注意意外和外伤，关注呼吸系统',
      detail: '七杀主刑伤，你容易有意外伤害。运动或出行时要注意安全，特别是做一些有风险的活动时要做好防护。你的呼吸系统也比较脆弱，容易感冒、咳嗽。另外，你的急躁性格可能导致血压偏高。',
      vulnerableOrgans: '肺、呼吸系统、四肢（外伤风险）',
      seasonalWarning: '秋季呼吸系统最脆弱，外出注意防护。全年都要注意出行安全。',
      advice: '注意安全，避免危险活动。运动时做好热身和防护。控制脾气，保护心血管健康。定期体检。'
    },
    industries: ['军警', '创业', '体育', '外科医生', '航空', '极限运动', '消防', '安防'],
    remedies: [
      '七杀属金，有利方位在西方，适合竞争激烈的环境',
      '适合穿着白色、金色系衣物，有助于增强气场',
      '佩戴金属饰品增强决断力',
      '学会三思而后行——七杀最忌冲动行事',
      '控制脾气，遇事冷静5秒再反应',
      '定期运动释放能量，把你的冲劲用在正道上'
    ],
    luckyItems: { color: '白色、金色、银色', direction: '西方', numbers: [4, 9], season: '秋季' }
  },
  '破军': {
    personality: '你天生不满足于现状，总想改变和创新。你的行动力很强，说干就干。你的适应能力出色，在任何新环境都能快速站稳脚跟。但你做事可能比较冲动，想到什么就做什么，不太考虑后果。你的生活变化比较多，但这也正是你生命力的体现。',
    career: {
      summary: '破旧立新型，适合创新领域',
      detail: '破军是耗星，你天生不满足于现状，总想改变和创新。你适合在变化快的行业工作，稳定的工作反而让你觉得无聊。你在创业、科技创新、市场营销等领域有优势。你的开创精神很强，但你需要学会在创新和稳定之间找到平衡。你的事业可能经历多次转型，但每次转型都可能带来新的机会。',
      strengths: '行动力强、善于创新、适应力强、不畏困难',
      weaknesses: '容易冲动、做事不够周全、可能破坏已有的好局面',
      phases: '20-35岁是频繁变动的时期，你可能换过多份工作或行业；35-45岁逐渐找到方向；45岁后如果学会了平衡，事业会有质的飞跃。'
    },
    wealth: {
      summary: '先破后立，财运先苦后甜',
      detail: '破军坐命的人财运特点是"先破后立"。你可能要先经历一些损失和挫折，才能赚到更大的钱。你的消费观念比较随性，不太会精打细算，花钱凭感觉。你的财运可能波动较大，但长期来看是上升趋势。你需要学会在赚到大钱的时候及时储蓄，为将来的波动做准备。',
      peakPeriod: '财运真正的丰收期通常在40岁以后，前提是你前期积累了足够的经验和教训。',
      advice: '控制冲动消费，学会延迟满足。每次赚到钱先存一半再说。你的财运需要时间和经历来磨练，不要急功近利。'
    },
    love: {
      summary: '感情多变，需学会珍惜',
      detail: '破军是变动之星，你在感情中比较多变。你可能经历多次恋爱才能找到合适的人。你在感情中追求新鲜感和刺激，容易对平淡的关系失去兴趣。婚后要注意不要因为冲动做出伤害感情的事。你需要找一个能接受你的变化、同时也能给你一定稳定性的人。',
      idealPartner: '适合找一个有趣、有活力、同时也有一定稳定性的伴侣。对方最好能理解你追求变化的需求，但也能在关键时刻拉住你。',
      advice: '三思而后行，珍惜眼前人。不是所有的变化都是好的，有些东西值得你坚持和守护。'
    },
    health: {
      summary: '注意肾脏，避免过度消耗',
      detail: '破军属水，对应肾。你容易因为生活不规律、过度劳累影响肾脏健康。你的精力充沛但消耗也大，需要学会劳逸结合。另外，你的冲动性格可能导致意外伤害。生殖系统也需要关注。',
      vulnerableOrgans: '肾脏、生殖系统',
      seasonalWarning: '冬季要注意保暖和补肾，这段时间你的精力最容易消耗过度。',
      advice: '规律作息，避免过度消耗。学会放慢节奏，不是所有事都要一口气做完。多补充水分和黑色食物（黑豆、黑芝麻等）。'
    },
    industries: ['创业', '科技创新', '市场营销', '变革管理', '设计', '新兴行业', '探险', '新媒体'],
    remedies: [
      '破军属水，有利方位在北方，适合在有变化的环境中发展',
      '适合穿着蓝色、黑色系衣物，有助于稳定情绪',
      '学会珍惜已拥有的——破军最忌见异思迁',
      '做事前先列个计划，不要凭感觉冲动行事',
      '定期回顾和反思，让你的经历转化为真正的智慧',
      '找到一个能让你安定的锚——可以是家庭、事业或信仰'
    ],
    luckyItems: { color: '蓝色、黑色、深灰', direction: '北方', numbers: [1, 6], season: '冬季' }
  }
};

// ===== 无主星时的默认分析 =====
const NO_MAJOR_STAR_ANALYSIS = {
  personality: '命宫无主星的人性格比较灵活多变，能适应各种环境。你需要看对宫（迁移宫）的主星来判断你的核心特质。你的优势在于变通和适应能力，但也可能因为缺乏明确的方向感而迷茫。你的人生可能经历更多变化，但这些变化也让你变得更加丰富和深刻。',
  career: {
    summary: '性格多变，适应力强',
    detail: '命宫无主星的人需要看对宫迁移宫的星曜来判断事业方向。你的性格灵活多变，能适应各种工作环境。你的优势在于变通和适应能力，适合做需要灵活应对的工作。你的事业发展可能比别人更曲折，但也更丰富多彩。建议你多做尝试，在尝试中找到真正适合自己的方向。',
    strengths: '适应力强、灵活多变、善于变通',
    weaknesses: '缺乏方向感、容易随波逐流',
    phases: '20-35岁是探索期，可能经历多次转变；35岁后逐渐明确方向。'
  },
  wealth: {
    summary: '财运起伏不定，需学会储蓄',
    detail: '你的财运和你所处的环境关系很大。环境好你就赚得多，环境不好就要学会储蓄。建议你不要把所有鸡蛋放在一个篮子里，分散风险是你的财运策略。',
    peakPeriod: '财运波动较大，没有固定的高峰期。',
    advice: '未雨绸缪，做好储蓄。在财运好的时候多存钱，为不好的时候做准备。'
  },
  love: {
    summary: '感情需要主动，多参加社交',
    detail: '你在感情中比较被动，需要对方主动带动。建议多参加社交活动，增加遇到合适对象的机会。你的感情可能需要更多时间来成熟和稳定。',
    idealPartner: '适合找一个主动、有主见的伴侣，能帮你做决定和带动关系发展。',
    advice: '主动出击，不要等待。你的缘分需要你积极去寻找和创造。'
  },
  health: {
    summary: '体质一般，需注意保养',
    detail: '命宫无主星的人体质比较一般，容易受环境影响。注意根据季节变化调整作息和饮食。你的健康状况和你的生活规律密切相关，保持好习惯很重要。',
    vulnerableOrgans: '视对宫星曜而定',
    seasonalWarning: '换季时需要特别注意保养。',
    advice: '顺应四季变化，注意养生。保持规律作息和均衡饮食。'
  },
  industries: ['自由职业', '服务业', '中介', '创意行业', '灵活就业', '网络营销', '翻译', '代购'],
  remedies: [
    '命宫无主星，需要参考迁移宫星曜来确定有利方位和颜色',
    '多结交贵人，你的人际网络对你的运势影响很大',
    '做事要有定力，不要随波逐流——最忌没有自己的方向',
    '保持学习，你的适应力加上专业技能就是你最大的优势',
    '找到一个值得追随的目标或导师，让你的生活有明确方向',
    '定期反省和调整，确保你在正确的道路上'
  ],
  luckyItems: { color: '视对宫星曜而定', direction: '视对宫星曜而定', numbers: [3, 7], season: '四季均衡' }
};

// ============================================================
// 从 astrolabe 提取命盘核心信息
// ============================================================

function extractChartInfo(astrolabe) {
  const FED = getWuxingData();
  const palaces = astrolabe.palaces || [];
  
  // 安全查找宫位的辅助函数：通过 palace.name 查找，不依赖数组索引
  function findPalaceByName(targetNames) {
    if (!Array.isArray(targetNames)) targetNames = [targetNames];
    for (const palace of palaces) {
      if (!palace) continue;
      const rawName = palace.name || palace.palaceName || '';
      const cnName = PALACE_CN[rawName] || rawName;
      for (const target of targetNames) {
        if (rawName === target || cnName === target) return palace;
      }
    }
    return null;
  }
  
  // 命宫：优先按名称查找，回退到 palaces[0]
  const soulPalace = findPalaceByName(['命宫', 'soulPalace']) || palaces[0] || {};
  const soulStem = soulPalace.heavenlyStem || '';
  const soulBranch = soulPalace.earthlyBranch || '';
  
  // 五行局数
  const fecString = astrolabe.fiveElementsClass || '';
  const fecData = FED.fiveElementsClass[fecString] || { number: 5, element: '土' };
  
  // 命宫纳音
  const nayinKey = soulStem + soulBranch;
  const nayinData = FED.nayinFiveElements[nayinKey] || { nayin: '未知', element: '土' };
  
  // 命宫主星
  const majorStars = (soulPalace.majorStars || []).filter(s => s.type === 'major');
  const minorStars = (soulPalace.minorStars || []).filter(s => s.type === 'minor');
  const evilStars = (soulPalace.minorStars || []).filter(s => s.type === 'evil');
  
  // 收集三方四正的星曜（命宫、财帛、官禄、迁移）
  const sanFangStars = [];
  const sanFangNames = [
    ['命宫', 'soulPalace'],
    ['财帛', '财帛宫', 'wealthPalace'],
    ['官禄', '官禄宫', 'careerPalace'],
    ['迁移', '迁移宫', 'surfacePalace', 'travelPalace']
  ];
  sanFangNames.forEach(names => {
    const p = findPalaceByName(names);
    if (p) {
      (p.majorStars || []).forEach(s => sanFangStars.push({ ...s, palace: PALACE_CN[p.name] || p.name }));
      (p.minorStars || []).forEach(s => sanFangStars.push({ ...s, palace: PALACE_CN[p.name] || p.name }));
    }
  });
  
  // 统计命盘五行分布
  const elementCount = { '木': 0, '火': 0, '土': 0, '金': 0, '水': 0 };
  palaces.forEach(p => {
    (p.majorStars || []).forEach(s => {
      const starWuxing = FED.majorStarWuxing[s.name];
      if (starWuxing) elementCount[starWuxing.element]++;
    });
    (p.minorStars || []).forEach(s => {
      const starWuxing = FED.minorStarWuxing[s.name] || FED.evilStarWuxing[s.name];
      if (starWuxing) elementCount[starWuxing.element]++;
    });
  });
  const stemElement = (FED.heavenlyStems[soulStem] || {}).element;
  const branchElement = (FED.earthlyBranches[soulBranch] || {}).element;
  if (stemElement) elementCount[stemElement]++;
  if (branchElement) elementCount[branchElement]++;
  
  const sortedElements = Object.entries(elementCount).sort((a, b) => a[1] - b[1]);
  const weakestElement = sortedElements[0][0];
  const strongestElement = sortedElements[sortedElements.length - 1][0];
  
  const patterns = detectPatterns(palaces, sanFangStars);
  
  // 获取各关键宫位信息（通过名称查找，不依赖索引）
  const keyPalaces = {
    career: findPalaceByName(['官禄', '官禄宫', 'careerPalace']) || {},
    wealth: findPalaceByName(['财帛', '财帛宫', 'wealthPalace']) || {},
    spouse: findPalaceByName(['夫妻', '夫妻宫', 'spousePalace']) || {},
    health: findPalaceByName(['疾厄', '疾厄宫', 'healthPalace']) || {},
    travel: findPalaceByName(['迁移', '迁移宫', 'surfacePalace', 'travelPalace']) || {},
    property: findPalaceByName(['田宅', '田宅宫', 'propertyPalace']) || {},
    friends: findPalaceByName(['交友', '交友宫', 'friendsPalace']) || {},
    parents: findPalaceByName(['父母', '父母宫', 'parentsPalace']) || {}
  };
  
  return {
    soulPalace, soulStem, soulBranch, fecString, fecData, nayinData,
    majorStars, minorStars, evilStars, sanFangStars,
    elementCount, weakestElement, strongestElement, patterns, palaces,
    keyPalaces
  };
}

// ===== 格局检测 =====
function detectPatterns(palaces, sanFangStars) {
  const FED = getWuxingData();
  const detected = [];
  
  for (const [name, pattern] of Object.entries(FED.starPatterns)) {
    if (name === '命无正曜') {
      const soulMajor = (palaces[0].majorStars || []).filter(s => s.type === 'major');
      if (soulMajor.length === 0) detected.push({ name, ...pattern });
      continue;
    }
    if (pattern.samePalace) {
      const soulStarNames = (palaces[0].majorStars || []).map(s => s.name)
        .concat((palaces[0].minorStars || []).map(s => s.name));
      const allPresent = pattern.stars.every(s => soulStarNames.includes(s));
      if (allPresent && pattern.stars.length > 1) detected.push({ name, ...pattern });
    } else {
      const sanFangNames = sanFangStars.map(s => s.name);
      const allPresent = pattern.stars.every(s => sanFangNames.includes(s));
      if (allPresent && pattern.stars.length >= 2) detected.push({ name, ...pattern });
    }
  }
  return detected;
}

// ============================================================
// 大众版总结生成
// ============================================================

function generatePublicConclusion(chartInfo) {
  const FED = getWuxingData();
  const { majorStars, fecData, fecString, patterns, elementCount } = chartInfo;
  
  const primaryStar = majorStars.length > 0 ? majorStars[0].name : null;
  const analysis = primaryStar ? STAR_ANALYSIS[primaryStar] : NO_MAJOR_STAR_ANALYSIS;
  
  const fecElement = fecData.element;
  const wuxing = FED.wuxingCorrespondence[fecElement] || {};
  const direction = wuxing.direction || '中央';
  const luckyColor = wuxing.color || '黄、棕';
  const luckyNumbers = wuxing.numbers || [5, 10];
  
  return {
    starName: primaryStar || '无主星',
    fecString: fecString,
    fecElement: fecElement,
    personality: analysis.personality,
    career: analysis.career,
    wealth: analysis.wealth,
    love: analysis.love,
    health: analysis.health,
    direction: direction,
    luckyColor: luckyColor,
    luckyNumbers: luckyNumbers,
    patterns: patterns.map(p => ({ name: p.name, description: p.description, level: p.level })),
    remedies: analysis.remedies || [],
    elementCount: elementCount,
    industries: analysis.industries || [],
    luckyItems: analysis.luckyItems || {}
  };
}

// ============================================================
// 深度分析总结生成
// ============================================================

function generateProfessionalConclusion(chartInfo) {
  const FED = getWuxingData();
  const { majorStars, soulStem, soulBranch, fecData, fecString, nayinData, patterns, 
          elementCount, weakestElement, strongestElement, palaces, keyPalaces } = chartInfo;
  
  const primaryStar = majorStars.length > 0 ? majorStars[0].name : null;
  const stemData = FED.heavenlyStems[soulStem] || {};
  const combineElement = stemData.combineElement || '土';
  const starWuxing = primaryStar ? FED.majorStarWuxing[primaryStar] : null;
  const siHua = FED.tianGanSiHua[soulStem] || {};
  
  // 五行强弱详细分析
  const totalElements = Object.values(elementCount).reduce((a, b) => a + b, 0);
  const elementAnalysis = Object.entries(elementCount).map(([el, count]) => {
    const pct = totalElements > 0 ? Math.round(count / totalElements * 100) : 0;
    const corr = FED.wuxingCorrespondence[el] || {};
    return { element: el, count: count, percentage: pct, organ: corr.organ || '', season: corr.season || '', direction: corr.direction || '' };
  });
  
  const remedy = FED.wuxingRemedy[weakestElement] || {};
  const restrainRemedy = FED.wuxingRemedy[strongestElement] || {};
  const ageRanges = generateAgeForecast(chartInfo);
  
  // 官禄宫分析
  const careerPalaceStars = (keyPalaces.career.majorStars || []).map(s => s.name).filter(Boolean);
  // 财帛宫分析
  const wealthPalaceStars = (keyPalaces.wealth.majorStars || []).map(s => s.name).filter(Boolean);
  // 夫妻宫分析
  const spousePalaceStars = (keyPalaces.spouse.majorStars || []).map(s => s.name).filter(Boolean);
  // 疾厄宫分析
  const healthPalaceStars = (keyPalaces.health.majorStars || []).map(s => s.name).filter(Boolean);
  
  return {
    soulStem, soulBranch,
    nayin: nayinData.nayin || '未知',
    fecString, fecNumber: fecData.number,
    starName: primaryStar || '无主星',
    starWuxing, huaQi: starWuxing ? starWuxing.huaQi : '',
    starDescription: starWuxing ? starWuxing.description : '',
    siHua, combineElement, combineStar: stemData.combine || '',
    elementAnalysis, weakestElement, strongestElement,
    remedy,
    restrainRemedy: {
      element: strongestElement,
      colors: restrainRemedy.avoidColors || [],
      direction: restrainRemedy.avoidDirection || '',
      numbers: restrainRemedy.avoidNumbers || []
    },
    ageForecast: ageRanges,
    patterns,
    careerPalaceStars, wealthPalaceStars, spousePalaceStars, healthPalaceStars,
    professionalAdvice: generateProfessionalAdvice(chartInfo)
  };
}

// ===== 流年运势概览 =====
function generateAgeForecast(chartInfo) {
  const { fecData } = chartInfo;
  const startAge = fecData.number || 5;
  const forecasts = [];
  const labels = [
    { range: `${startAge}-${startAge + 9}`, desc: '少年时期，学业为重，打好基础', level: 'rising' },
    { range: `${startAge + 10}-${startAge + 19}`, desc: '青年时期，事业起步，积累经验', level: 'rising' },
    { range: `${startAge + 20}-${startAge + 29}`, desc: '壮年时期，事业上升，财源渐广', level: 'peak' },
    { range: `${startAge + 30}-${startAge + 39}`, desc: '中年时期，事业稳固，注意健康', level: 'peak' },
    { range: `${startAge + 40}-${startAge + 49}`, desc: '中晚年时期，收获成果，享受人生', level: 'stable' }
  ];
  labels.forEach((l, i) => {
    forecasts.push({ ageRange: l.range, decade: i + 1, description: l.desc, level: l.level });
  });
  return forecasts;
}

// ===== 专业建议 =====
function generateProfessionalAdvice(chartInfo) {
  const FED = getWuxingData();
  const { majorStars, soulStem, weakestElement, patterns } = chartInfo;
  const primaryStar = majorStars.length > 0 ? majorStars[0].name : null;
  const starWuxing = primaryStar ? FED.majorStarWuxing[primaryStar] : null;
  
  const advice = [];
  if (starWuxing) {
    advice.push(`命宫${primaryStar}化气为${starWuxing.huaQi}，${starWuxing.description}`);
  }
  const siHua = FED.tianGanSiHua[soulStem] || {};
  if (siHua.lu) {
    advice.push(`命宫天干${soulStem}四化：化禄${siHua.lu}、化权${siHua.quan}、化科${siHua.ke}、化忌${siHua.ji}`);
    advice.push(`化禄入${siHua.lu}主财源，化权入${siHua.quan}主权势，化科入${siHua.ke}主名声，化忌入${siHua.ji}主困扰`);
  }
  advice.push(`命局五行最弱为${weakestElement}，宜补${weakestElement}气以平衡命局`);
  if (patterns.length > 0) {
    advice.push(`命盘格局：${patterns.map(p => p.name + '（' + p.level + '）').join('、')}`);
  }
  return advice;
}

// ============================================================
// 主入口函数
// ============================================================

function generateFullConclusion(astrolabe) {
  const chartInfo = extractChartInfo(astrolabe);
  const publicConclusion = generatePublicConclusion(chartInfo);
  const professionalConclusion = generateProfessionalConclusion(chartInfo);
  return { public: publicConclusion, professional: professionalConclusion, chartInfo: chartInfo };
}

// 注意：ui.js 中定义了同名的 generateConclusion(astrolabe, birthData) 作为统一入口
// 本文件不再重复定义，避免覚盖冲突
