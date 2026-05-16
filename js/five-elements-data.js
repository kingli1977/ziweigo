/**
 * 紫微斗数正统五行数据层 - five-elements-data.js
 * 
 * 数据来源：
 * - 《紫微斗数全书》（陈希夷）
 * - 《紫微斗数续集》（白玉蝉）
 * - 纳音五行出自《三命通会》
 * - 五行生克出自《周易·系辞》
 * 
 * 本文件只负责数据定义，不含任何逻辑判断。
 * 所有数据均可通过 console.log(window.FiveElementsData) 查看。
 */

// ============================================================
// 第一层：天干地支基础数据
// ============================================================

/**
 * 十天干 —— 五行属性、阴阳、化气
 * 典籍依据：《协纪辨方书》《三命通会》
 * 
 * 化气规则：甲己化土、乙庚化金、丙辛化水、丁壬化木、戊癸化火
 * 此为"五虎遁"中的天干五合化气
 */
const HEAVENLY_STEM_DATA = {
  '甲': { element: '木', yinyang: '阳', wuxingOrder: 1, combine: '己', combineElement: '土' },
  '乙': { element: '木', yinyang: '阴', wuxingOrder: 2, combine: '庚', combineElement: '金' },
  '丙': { element: '火', yinyang: '阳', wuxingOrder: 3, combine: '辛', combineElement: '水' },
  '丁': { element: '火', yinyang: '阴', wuxingOrder: 4, combine: '壬', combineElement: '木' },
  '戊': { element: '土', yinyang: '阳', wuxingOrder: 5, combine: '癸', combineElement: '火' },
  '己': { element: '土', yinyang: '阴', wuxingOrder: 6, combine: '甲', combineElement: '土' },
  '庚': { element: '金', yinyang: '阳', wuxingOrder: 7, combine: '乙', combineElement: '金' },
  '辛': { element: '金', yinyang: '阴', wuxingOrder: 8, combine: '丙', combineElement: '水' },
  '壬': { element: '水', yinyang: '阳', wuxingOrder: 9, combine: '丁', combineElement: '木' },
  '癸': { element: '水', yinyang: '阴', wuxingOrder: 10, combine: '戊', combineElement: '火' }
};

/**
 * 十二地支 —— 五行属性、阴阳、方位、对应时辰、藏干
 * 典籍依据：《协纪辨方书》
 * 
 * 地支藏干是判断命局五行强弱的关键数据：
 * - 本气：地支的主导五行
 * - 中气：次要五行
 * - 余气：再次要五行
 */
const EARTHLY_BRANCH_DATA = {
  '子': { element: '水', yinyang: '阳', direction: '北', hour: '00:00-01:00', hiddenStems: ['癸'] },
  '丑': { element: '土', yinyang: '阴', direction: '东北', hour: '01:00-03:00', hiddenStems: ['己', '癸', '辛'] },
  '寅': { element: '木', yinyang: '阳', direction: '东北', hour: '03:00-05:00', hiddenStems: ['甲', '丙', '戊'] },
  '卯': { element: '木', yinyang: '阴', direction: '东', hour: '05:00-07:00', hiddenStems: ['乙'] },
  '辰': { element: '土', yinyang: '阳', direction: '东南', hour: '07:00-09:00', hiddenStems: ['戊', '乙', '癸'] },
  '巳': { element: '火', yinyang: '阴', direction: '东南', hour: '09:00-11:00', hiddenStems: ['丙', '庚', '戊'] },
  '午': { element: '火', yinyang: '阳', direction: '南', hour: '11:00-13:00', hiddenStems: ['丁', '己'] },
  '未': { element: '土', yinyang: '阴', direction: '西南', hour: '13:00-15:00', hiddenStems: ['己', '丁', '乙'] },
  '申': { element: '金', yinyang: '阳', direction: '西南', hour: '15:00-17:00', hiddenStems: ['庚', '壬', '戊'] },
  '酉': { element: '金', yinyang: '阴', direction: '西', hour: '17:00-19:00', hiddenStems: ['辛'] },
  '戌': { element: '土', yinyang: '阳', direction: '西北', hour: '19:00-21:00', hiddenStems: ['戊', '辛', '丁'] },
  '亥': { element: '水', yinyang: '阴', direction: '西北', hour: '21:00-23:00', hiddenStems: ['壬', '甲'] }
};

// ============================================================
// 第二层：五行局数数据
// ============================================================

/**
 * 五行局数 —— 紫微斗数核心数据
 * 
 * 局数决定：
 * 1. 起运年龄（大运从第几岁开始）
 * 2. 大运每步十年
 * 3. 五行强弱判断
 * 
 * 典籍依据：《紫微斗数全书》定盘规则
 * 
 * 局数 = 纳音五行对应的数字
 * 水二局 → 局数2，起运年龄 = 局数
 * 木三局 → 局数3
 * 金四局 → 局数4
 * 土五局 → 局数5
 * 火六局 → 局数6
 * 
 * iztro 的 astrolabe.fiveElementsClass 返回格式：
 * { water2nd: "水二局", wood3rd: "木三局", metal4th: "金四局", earth5th: "土五局", fire6th: "火六局" }
 */
const FIVE_ELEMENTS_CLASS = {
  '水二局': { number: 2, element: '水', key: 'water2nd' },
  '木三局': { number: 3, element: '木', key: 'wood3rd' },
  '金四局': { number: 4, element: '金', key: 'metal4th' },
  '土五局': { number: 5, element: '土', key: 'earth5th' },
  '火六局': { number: 6, element: '火', key: 'fire6th' }
};

// ============================================================
// 第三层：六十甲子纳音五行
// ============================================================

/**
 * 六十甲子纳音五行表
 * 典籍依据：《三命通会》卷一
 * 
 * 纳音五行是天干地支组合后的五行属性，不同于天干或地支本身的五行。
 * 紫微斗数中用纳音来确定命宫的五行局数。
 * 
 * 格式：{ "天干地支": { nayin: "纳音名", element: "五行" } }
 * 
 * 例如：甲子乙丑 → 海中金 → 金
 *       丙寅丁卯 → 炉中火 → 火
 */
const NAYIN_FIVE_ELEMENTS = {
  '甲子': { nayin: '海中金', element: '金' },
  '乙丑': { nayin: '海中金', element: '金' },
  '丙寅': { nayin: '炉中火', element: '火' },
  '丁卯': { nayin: '炉中火', element: '火' },
  '戊辰': { nayin: '大林木', element: '木' },
  '己巳': { nayin: '大林木', element: '木' },
  '庚午': { nayin: '路旁土', element: '土' },
  '辛未': { nayin: '路旁土', element: '土' },
  '壬申': { nayin: '剑锋金', element: '金' },
  '癸酉': { nayin: '剑锋金', element: '金' },
  '甲戌': { nayin: '山头火', element: '火' },
  '乙亥': { nayin: '山头火', element: '火' },
  '丙子': { nayin: '涧下水', element: '水' },
  '丁丑': { nayin: '涧下水', element: '水' },
  '戊寅': { nayin: '城头土', element: '土' },
  '己卯': { nayin: '城头土', element: '土' },
  '庚辰': { nayin: '白蜡金', element: '金' },
  '辛巳': { nayin: '白蜡金', element: '金' },
  '壬午': { nayin: '杨柳木', element: '木' },
  '癸未': { nayin: '杨柳木', element: '木' },
  '甲申': { nayin: '泉中水', element: '水' },
  '乙酉': { nayin: '泉中水', element: '水' },
  '丙戌': { nayin: '屋上土', element: '土' },
  '丁亥': { nayin: '屋上土', element: '土' },
  '戊子': { nayin: '霹雳火', element: '火' },
  '己丑': { nayin: '霹雳火', element: '火' },
  '庚寅': { nayin: '松柏木', element: '木' },
  '辛卯': { nayin: '松柏木', element: '木' },
  '壬辰': { nayin: '长流水', element: '水' },
  '癸巳': { nayin: '长流水', element: '水' },
  '甲午': { nayin: '砂石金', element: '金' },
  '乙未': { nayin: '砂石金', element: '金' },
  '丙申': { nayin: '山下火', element: '火' },
  '丁酉': { nayin: '山下火', element: '火' },
  '戊戌': { nayin: '平地木', element: '木' },
  '己亥': { nayin: '平地木', element: '木' },
  '庚子': { nayin: '壁上土', element: '土' },
  '辛丑': { nayin: '壁上土', element: '土' },
  '壬寅': { nayin: '金箔金', element: '金' },
  '癸卯': { nayin: '金箔金', element: '金' },
  '甲辰': { nayin: '覆灯火', element: '火' },
  '乙巳': { nayin: '覆灯火', element: '火' },
  '丙午': { nayin: '天河水', element: '水' },
  '丁未': { nayin: '天河水', element: '水' },
  '戊申': { nayin: '大驿土', element: '土' },
  '己酉': { nayin: '大驿土', element: '土' },
  '庚戌': { nayin: '钗钏金', element: '金' },
  '辛亥': { nayin: '钗钏金', element: '金' },
  '壬子': { nayin: '桑柘木', element: '木' },
  '癸丑': { nayin: '桑柘木', element: '木' },
  '甲寅': { nayin: '大溪水', element: '水' },
  '乙卯': { nayin: '大溪水', element: '水' },
  '丙辰': { nayin: '砂中土', element: '土' },
  '丁巳': { nayin: '砂中土', element: '土' },
  '戊午': { nayin: '天上火', element: '火' },
  '己未': { nayin: '天上火', element: '火' },
  '庚申': { nayin: '石榴木', element: '木' },
  '辛酉': { nayin: '石榴木', element: '木' },
  '壬戌': { nayin: '大海水', element: '水' },
  '癸亥': { nayin: '大海水', element: '水' }
};

// ============================================================
// 第四层：五行生克关系
// ============================================================

/**
 * 五行生克关系
 * 典籍依据：《周易·系辞》《五行大义》
 * 
 * 相生：木生火、火生土、土生金、金生水、水生木
 * 相克：木克土、土克水、水克火、火克金、金克木
 * 
 * 我生者为"泄"，生我者为"印"（用神方向）
 * 我克者为"财"，克我者为"杀"（忌神方向）
 */
const WUXING_RELATIONS = {
  '木': { generate: '火', restrain: '土', generatedBy: '水', restrainedBy: '金' },
  '火': { generate: '土', restrain: '金', generatedBy: '木', restrainedBy: '水' },
  '土': { generate: '金', restrain: '水', generatedBy: '火', restrainedBy: '木' },
  '金': { generate: '水', restrain: '木', generatedBy: '土', restrainedBy: '火' },
  '水': { generate: '木', restrain: '火', generatedBy: '金', restrainedBy: '土' }
};

// ============================================================
// 第五层：五行与万物的对应关系
// ============================================================

/**
 * 五行对应系统
 * 典籍依据：《黄帝内经·素问》《五行大义》
 * 
 * 方位：后天八卦方位（洛书方位）
 * 脏腑：中医五行对应
 * 季节：五行旺相休囚
 * 颜色：传统五行色
 * 数字：河图洛书数
 * 味道：五味归属
 * 情志：七情归属
 */
const WUXING_CORRESPONDENCE = {
  '木': {
    direction: '东方',
    season: '春季',
    organ: '肝',
    bowel: '胆',
    sense: '目',
    tissue: '筋',
    emotion: '怒',
    color: '青、绿',
    colorHex: '#4CAF50',
    numbers: [3, 8],
    taste: '酸',
    planet: '木星（岁星）',
    animal: '青龙'
  },
  '火': {
    direction: '南方',
    season: '夏季',
    organ: '心',
    bowel: '小肠',
    sense: '舌',
    tissue: '脉',
    emotion: '喜',
    color: '红、紫',
    colorHex: '#F44336',
    numbers: [2, 7],
    taste: '苦',
    planet: '火星（荧惑）',
    animal: '朱雀'
  },
  '土': {
    direction: '中央',
    season: '长夏（四季末）',
    organ: '脾',
    bowel: '胃',
    sense: '口',
    tissue: '肉',
    emotion: '思',
    color: '黄、棕',
    colorHex: '#FFC107',
    numbers: [5, 10],
    taste: '甘',
    planet: '土星（镇星）',
    animal: '勾陈'
  },
  '金': {
    direction: '西方',
    season: '秋季',
    organ: '肺',
    bowel: '大肠',
    sense: '鼻',
    tissue: '皮毛',
    emotion: '悲',
    color: '白、银',
    colorHex: '#9E9E9E',
    numbers: [4, 9],
    taste: '辛',
    planet: '金星（太白）',
    animal: '白虎'
  },
  '水': {
    direction: '北方',
    season: '冬季',
    organ: '肾',
    bowel: '膀胱',
    sense: '耳',
    tissue: '骨',
    emotion: '恐',
    color: '黑、蓝',
    colorHex: '#2196F3',
    numbers: [1, 6],
    taste: '咸',
    planet: '水星（辰星）',
    animal: '玄武'
  }
};

// ============================================================
// 第六层：十四主星正统五行属性
// ============================================================

/**
 * 十四主星正统五行属性
 * 典籍依据：《紫微斗数全书》
 * 
 * 关键字段说明：
 * - heavenlyStem: 星曜所化天干（赋性天干）
 * - element: 星曜本体五行
 * - huaQi: 化气属性（星曜的本质功能）
 * - nature: 星曜本性（帝/王/贵/福/...）
 * - brightness: 庙旺利陷对应的地支（从《全书》星曜赋性篇提取）
 * 
 * 紫微诸星各有其天干化气，此为推断星曜在不同宫位强弱的理论基础。
 * 例如：紫微化气为"帝"（帝星），天府化气为"令"（令星）
 */
const MAJOR_STAR_WUXING = {
  '紫微': {
    heavenlyStem: '己',
    element: '土',
    yinyang: '阴土',
    huaQi: '帝星',
    nature: '帝',
    description: '紫微为帝座，己土之精，主尊贵、权威、领导',
    templeBranches: ['子', '午', '丑', '未'],  // 庙旺之地支
    declineBranches: ['卯', '酉', '辰', '戌'],  // 落陷之地支
    associatedPalaces: ['命宫', '官禄宫', '财帛宫']
  },
  '天机': {
    heavenlyStem: '乙',
    element: '木',
    yinyang: '阴木',
    huaQi: '善星',
    nature: '善',
    description: '天机为善星，乙木之精，主智慧、谋划、变动',
    templeBranches: ['丑', '未', '寅', '申'],
    declineBranches: ['午', '子', '巳', '亥'],
    associatedPalaces: ['命宫', '福德宫', '迁移宫']
  },
  '太阳': {
    heavenlyStem: '丙',
    element: '火',
    yinyang: '阳火',
    huaQi: '贵星',
    nature: '贵',
    description: '太阳为贵星，丙火之精，主光明、博爱、显达',
    templeBranches: ['卯', '辰', '巳', '午'],
    declineBranches: ['酉', '戌', '亥', '子'],
    associatedPalaces: ['命宫', '迁移宫', '官禄宫']
  },
  '武曲': {
    heavenlyStem: '辛',
    element: '金',
    yinyang: '阴金',
    huaQi: '财星',
    nature: '财',
    description: '武曲为财星，辛金之精，主财利、果断、执行',
    templeBranches: ['辰', '戌', '丑', '未'],
    declineBranches: ['寅', '申', '巳', '亥'],
    associatedPalaces: ['命宫', '财帛宫', '官禄宫']
  },
  '天同': {
    heavenlyStem: '壬',
    element: '水',
    yinyang: '阳水',
    huaQi: '福星',
    nature: '福',
    description: '天同为福星，壬水之精，主安逸、享受、人缘',
    templeBranches: ['子', '卯', '辰', '亥'],
    declineBranches: ['午', '未', '申', '酉'],
    associatedPalaces: ['命宫', '福德宫', '田宅宫']
  },
  '廉贞': {
    heavenlyStem: '丁',
    element: '火',
    yinyang: '阴火',
    huaQi: '囚星（又称桃花星）',
    nature: '囚',
    description: '廉贞为囚星，丁火之精，主是非、桃花、官非，亦主权贵',
    templeBranches: ['寅', '申', '子', '午'],
    declineBranches: ['巳', '亥', '卯', '酉'],
    associatedPalaces: ['命宫', '官禄宫', '福德宫']
  },
  '天府': {
    heavenlyStem: '戊',
    element: '土',
    yinyang: '阳土',
    huaQi: '令星',
    nature: '令',
    description: '天府为令星，戊土之精，主财库、稳健、守成',
    templeBranches: ['丑', '未', '辰', '戌'],
    declineBranches: ['巳', '亥', '寅', '申'],
    associatedPalaces: ['命宫', '财帛宫', '田宅宫']
  },
  '太阴': {
    heavenlyStem: '癸',
    element: '水',
    yinyang: '阴水',
    huaQi: '富星',
    nature: '富',
    description: '太阴为富星，癸水之精，主财富、田宅、母性',
    templeBranches: ['酉', '戌', '亥', '子'],
    declineBranches: ['卯', '辰', '巳', '午'],
    associatedPalaces: ['命宫', '财帛宫', '田宅宫']
  },
  '贪狼': {
    heavenlyStem: '甲',
    element: '木',
    yinyang: '阳木',
    huaQi: '桃花星',
    nature: '桃花',
    description: '贪狼为桃花星，甲木之精，主欲望、才艺、交际',
    templeBranches: ['子', '午', '卯', '酉'],
    declineBranches: ['辰', '戌', '丑', '未'],
    associatedPalaces: ['命宫', '福德宫', '迁移宫']
  },
  '巨门': {
    heavenlyStem: '癸',
    element: '土',
    yinyang: '阴土',
    huaQi: '暗星',
    nature: '暗',
    description: '巨门为暗星，癸土之精，主口舌、是非、分析，亦主口才',
    templeBranches: ['子', '午', '卯', '酉'],
    declineBranches: ['寅', '申', '巳', '亥'],
    associatedPalaces: ['命宫', '迁移宫', '官禄宫']
  },
  '天相': {
    heavenlyStem: '壬',
    element: '水',
    yinyang: '阳水',
    huaQi: '印星',
    nature: '印',
    description: '天相为印星，壬水之精，主文书、印信、辅佐',
    templeBranches: ['丑', '未', '卯', '酉'],
    declineBranches: ['寅', '申', '巳', '亥'],
    associatedPalaces: ['命宫', '官禄宫', '财帛宫']
  },
  '天梁': {
    heavenlyStem: '戊',
    element: '土',
    yinyang: '阳土',
    huaQi: '荫星',
    nature: '荫',
    description: '天梁为荫星，戊土之精，主庇荫、长者、清贵',
    templeBranches: ['子', '午', '卯', '酉'],
    declineBranches: ['寅', '申', '巳', '亥'],
    associatedPalaces: ['命宫', '福德宫', '迁移宫']
  },
  '七杀': {
    heavenlyStem: '庚',
    element: '金',
    yinyang: '阳金',
    huaQi: '将星',
    nature: '将',
    description: '七杀为将星，庚金之精，主权威、冲劲、变动',
    templeBranches: ['子', '午', '寅', '申'],
    declineBranches: ['卯', '酉', '辰', '戌'],
    associatedPalaces: ['命宫', '迁移宫', '官禄宫']
  },
  '破军': {
    heavenlyStem: '癸',
    element: '水',
    yinyang: '阴水',
    huaQi: '耗星',
    nature: '耗',
    description: '破军为耗星，癸水之精，主破耗、变动、开创',
    templeBranches: ['子', '午', '辰', '戌'],
    declineBranches: ['寅', '申', '巳', '亥'],
    associatedPalaces: ['命宫', '迁移宫', '夫妻宫']
  }
};

// 辅星五行属性（从《全书》赋性篇提取）
const MINOR_STAR_WUXING = {
  '文昌': { heavenlyStem: '辛', element: '金', yinyang: '阳金', nature: '文魁' },
  '文曲': { heavenlyStem: '癸', element: '水', yinyang: '阴水', nature: '文华' },
  '左辅': { heavenlyStem: '戊', element: '土', yinyang: '阳土', nature: '善助' },
  '右弼': { heavenlyStem: '癸', element: '水', yinyang: '阴水', nature: '善助' },
  '天魁': { heavenlyStem: '丙', element: '火', yinyang: '阳火', nature: '阳贵人' },
  '天钺': { heavenlyStem: '丁', element: '火', yinyang: '阴火', nature: '阴贵人' },
  '禄存': { heavenlyStem: '己', element: '土', yinyang: '阴土', nature: '财禄' },
  '天马': { heavenlyStem: '丙', element: '火', yinyang: '阳火', nature: '驿马' }
};

// 煞星五行属性
const EVIL_STAR_WUXING = {
  '擎羊': { heavenlyStem: '庚', element: '金', yinyang: '阳金', nature: '刑' },
  '陀罗': { heavenlyStem: '辛', element: '金', yinyang: '阴金', nature: '忌' },
  '火星': { heavenlyStem: '丙', element: '火', yinyang: '阳火', nature: '暴' },
  '铃星': { heavenlyStem: '丁', element: '火', yinyang: '阴火', nature: '暗' },
  '地空': { heavenlyStem: '壬', element: '火', yinyang: '阴火', nature: '空亡' },
  '地劫': { heavenlyStem: '癸', element: '火', yinyang: '阳火', nature: '劫煞' }
};

// ============================================================
// 第七层：天干四化表
// ============================================================

/**
 * 天干四化表 —— 紫微斗数最核心的动态分析工具
 * 典籍依据：《紫微斗数全书》四化篇
 * 
 * 每个天干有四颗星分别化禄、化权、化科、化忌
 * 这是判断大运流年吉凶的关键数据
 */
const TIAN_GAN_SI_HUA = {
  '甲': { lu: '廉贞', quan: '破军', ke: '武曲', ji: '太阳' },
  '乙': { lu: '天机', quan: '天梁', ke: '紫微', ji: '太阴' },
  '丙': { lu: '天同', quan: '天机', ke: '文昌', ji: '廉贞' },
  '丁': { lu: '太阴', quan: '天同', ke: '天机', ji: '巨门' },
  '戊': { lu: '贪狼', quan: '太阴', ke: '右弼', ji: '天机' },
  '己': { lu: '武曲', quan: '贪狼', ke: '天梁', ji: '文曲' },
  '庚': { lu: '太阳', quan: '武曲', ke: '太阴', ji: '天同' },
  '辛': { lu: '巨门', quan: '太阳', ke: '文曲', ji: '文昌' },
  '壬': { lu: '天梁', quan: '紫微', ke: '左辅', ji: '武曲' },
  '癸': { lu: '破军', quan: '巨门', ke: '太阴', ji: '贪狼' }
};

// ============================================================
// 第八层：五行补救方法（专业级）
// ============================================================

/**
 * 五行补救方法
 * 典籍依据：《协纪辨方书》《五行大义》
 * 
 * 原理：命局五行不平衡时，通过外部手段补不足或泄有余。
 * "补"是补充所缺，"泄"是削弱过旺。
 * 
 * 方法分类：
 * 1. 颜色法 —— 通过日常着装、环境颜色调节
 * 2. 方位法 —— 通过居住、办公方位调节
 * 3. 饰品法 —— 通过佩戴材质调节
 * 4. 饮食法 —— 通过五味调节对应脏腑
 * 5. 数字法 —— 通过号码选择调节
 * 6. 行业法 —— 通过职业选择调节
 */
const WUXING_REMEDY = {
  '木': {
    colors: ['绿色', '青色'],
    avoidColors: ['白色', '金色'],
    direction: '东方、东南方',
    avoidDirection: '西方',
    materials: ['木质饰品', '翡翠', '绿幽灵水晶'],
    diet: '绿色蔬菜、酸味食物、绿色水果',
    avoidDiet: '过于辛辣、白色食物过多',
    numbers: [3, 8],
    avoidNumbers: [4, 9],
    industries: ['教育', '出版', '文化', '纺织', '服装', '家具', '花木', '农业'],
    season: '春季运势较旺',
    healthTip: '注意肝胆保养，适当舒展筋骨，控制情绪避免过怒'
  },
  '火': {
    colors: ['红色', '紫色', '橙色'],
    avoidColors: ['黑色', '蓝色'],
    direction: '南方',
    avoidDirection: '北方',
    materials: ['红宝石', '石榴石', '紫水晶'],
    diet: '苦味食物、红色蔬果、红豆、红枣',
    avoidDiet: '过咸食物、黑色食物过多',
    numbers: [2, 7],
    avoidNumbers: [1, 6],
    industries: ['电子科技', '能源', '传媒', '餐饮', '美容', '照明', '影视'],
    season: '夏季运势较旺',
    healthTip: '注意心血管保养，保持心态平和，避免过度兴奋'
  },
  '土': {
    colors: ['黄色', '棕色', '米色'],
    avoidColors: ['绿色'],
    direction: '中央、西南、东北',
    avoidDirection: '东方',
    materials: ['黄水晶', '虎眼石', '陶瓷', '琥珀'],
    diet: '甘甜食物、黄色蔬果、小米、玉米',
    avoidDiet: '过多酸味食物',
    numbers: [5, 10],
    avoidNumbers: [3, 8],
    industries: ['房地产', '建筑', '矿产', '仓储', '殡葬', '农牧', '皮革'],
    season: '四季交替之时运势较旺',
    healthTip: '注意脾胃保养，规律饮食，避免过度思虑'
  },
  '金': {
    colors: ['白色', '银色', '金色'],
    avoidColors: ['红色', '紫色'],
    direction: '西方、西北方',
    avoidDirection: '南方',
    materials: ['金属饰品', '白银', '白水晶', '钻石'],
    diet: '白色食物、辛味调料、白萝卜、百合、梨',
    avoidDiet: '过多苦味食物',
    numbers: [4, 9],
    avoidNumbers: [2, 7],
    industries: ['金融', '银行', '保险', '机械', '汽车', '五金', '珠宝'],
    season: '秋季运势较旺',
    healthTip: '注意呼吸系统保养，多做有氧运动，避免过度悲伤'
  },
  '水': {
    colors: ['黑色', '蓝色', '灰色'],
    avoidColors: ['黄色', '棕色'],
    direction: '北方',
    avoidDirection: '中央方位（本地）',
    materials: ['黑曜石', '蓝宝石', '海蓝宝', '珍珠'],
    diet: '黑色食物、咸味食物、黑豆、海带、紫菜',
    avoidDiet: '过多甜食',
    numbers: [1, 6],
    avoidNumbers: [5, 10],
    industries: ['航运', '物流', '旅游', '饮料', '渔业', '清洁', '水利'],
    season: '冬季运势较旺',
    healthTip: '注意肾脏保养，保持充足睡眠，避免过度恐惧'
  }
};

// ============================================================
// 第九层：命宫格局判断规则
// ============================================================

/**
 * 星曜组合格局判断规则
 * 典籍依据：《紫微斗数全书》格局篇
 * 
 * 每个格局包含：
 * - stars: 需要的星曜组合
 * - description: 格局含义
 * - level: 吉凶等级 (auspicious/neutral/inauspicious)
 * - palace: 最适合出现的宫位
 */
const STAR_PATTERNS = {
  '紫府同宫': {
    stars: ['紫微', '天府'],
    samePalace: true,
    description: '紫微天府同宫，帝令合一，主大富大贵，然亦主孤高',
    level: 'auspicious',
    suitablePalaces: ['命宫', '官禄宫', '财帛宫']
  },
  '日月并明': {
    stars: ['太阳', '太阴'],
    condition: '太阳在卯辰巳午庙旺、太阴在酉戌亥子庙旺',
    description: '日月各居庙旺之地，主光明磊落、富贵双全',
    level: 'auspicious',
    suitablePalaces: ['命宫', '迁移宫', '官禄宫']
  },
  '机月同梁': {
    stars: ['天机', '太阴', '天同', '天梁'],
    condition: '四星分布在寅申巳亥四马地',
    description: '机月同梁作吏人，适合公职、文职、稳定工作',
    level: 'neutral',
    suitablePalaces: ['命宫', '官禄宫']
  },
  '杀破狼': {
    stars: ['七杀', '破军', '贪狼'],
    condition: '三星在命三方会照',
    description: '杀破狼为开创格局，主人一生变动大、波折多、但成就亦大',
    level: 'neutral',
    suitablePalaces: ['命宫', '迁移宫']
  },
  '府相朝垣': {
    stars: ['天府', '天相'],
    condition: '天府天相在命宫三方会照',
    description: '府相朝垣格，主衣食丰足、稳定安逸',
    level: 'auspicious',
    suitablePalaces: ['命宫']
  },
  '火贪格': {
    stars: ['火星', '贪狼'],
    samePalace: true,
    description: '火星贪狼同宫，主爆发性财运，一夜暴富之象',
    level: 'auspicious',
    suitablePalaces: ['命宫', '财帛宫', '官禄宫']
  },
  '铃贪格': {
    stars: ['铃星', '贪狼'],
    samePalace: true,
    description: '铃星贪狼同宫，与火贪类似，主意外之财',
    level: 'auspicious',
    suitablePalaces: ['命宫', '财帛宫']
  },
  '武贪同宫': {
    stars: ['武曲', '贪狼'],
    samePalace: true,
    description: '武曲贪狼同宫，主晚年发财，先苦后甜',
    level: 'neutral',
    suitablePalaces: ['命宫', '财帛宫']
  },
  '日月反背': {
    stars: ['太阳', '太阴'],
    condition: '太阳在酉戌亥子落陷、太阴在卯辰巳午落陷',
    description: '日月皆在落陷之地，主辛劳、劳碌、付出多回报少',
    level: 'inauspicious',
    suitablePalaces: ['命宫']
  },
  '命无正曜': {
    stars: [],
    condition: '命宫无十四主星',
    description: '命宫无主星坐守，需看对宫迁移宫借星安命，性格多变',
    level: 'neutral',
    suitablePalaces: ['命宫']
  }
};

// ============================================================
// 导出为全局对象
// ============================================================

window.FiveElementsData = {
  // 基础数据
  heavenlyStems: HEAVENLY_STEM_DATA,
  earthlyBranches: EARTHLY_BRANCH_DATA,
  
  // 五行局数
  fiveElementsClass: FIVE_ELEMENTS_CLASS,
  
  // 纳音五行
  nayinFiveElements: NAYIN_FIVE_ELEMENTS,
  
  // 五行关系
  wuxingRelations: WUXING_RELATIONS,
  wuxingCorrespondence: WUXING_CORRESPONDENCE,
  
  // 星曜五行
  majorStarWuxing: MAJOR_STAR_WUXING,
  minorStarWuxing: MINOR_STAR_WUXING,
  evilStarWuxing: EVIL_STAR_WUXING,
  
  // 天干四化
  tianGanSiHua: TIAN_GAN_SI_HUA,
  
  // 五行补救
  wuxingRemedy: WUXING_REMEDY,
  
  // 星曜格局
  starPatterns: STAR_PATTERNS
};
