// 命盘对比逻辑层 - compare.js
// 非ES6模块，全局function声明，复用已有 getPalaceName/getStarName/getHourName

/**
 * 对比两张命盘 - 主入口
 * @param {object} data1 - { birthDate: 'YYYY-MM-DD', birthHour: number, gender: '男'|'女' }
 * @param {object} data2 - 同上
 * @returns {object} { chart1, chart2, palaces, summary, scores }
 */
function compareTwoCharts(data1, data2) {
    var astrolabe1 = iztro.astro.astrolabeBySolarDate(
        data1.birthDate, data1.birthHour, data1.gender, true
    );
    var astrolabe2 = iztro.astro.astrolabeBySolarDate(
        data2.birthDate, data2.birthHour, data2.gender, true
    );

    if (!astrolabe1 || !astrolabe2) {
        throw new Error('排盘计算失败，请检查输入参数');
    }

    var chart1 = buildChartInfo(astrolabe1, data1);
    var chart2 = buildChartInfo(astrolabe2, data2);

    var palaces = generatePalaceComparison(astrolabe1, astrolabe2);
    var scores = getCompatibilityScore(palaces);
    var summary = generateCompareSummary(palaces, scores);

    return {
        chart1: chart1,
        chart2: chart2,
        palaces: palaces,
        summary: summary,
        scores: scores
    };
}

/**
 * 构建命盘摘要信息
 */
function buildChartInfo(astrolabe, data) {
    return {
        birthDate: data.birthDate,
        birthHour: data.birthHour,
        hourName: getHourName(data.birthHour),
        gender: data.gender,
        zodiac: astrolabe.zodiac || '',
        fiveElementsClass: astrolabe.fiveElementsClass || '',
        chineseDate: astrolabe.chineseDate || '',
        lunarDate: astrolabe.lunarDate || '',
        majorStars: collectAllMajorStars(astrolabe),
        astrolabe: astrolabe
    };
}

/**
 * 收集命盘所有主星及其所在宫位
 */
function collectAllMajorStars(astrolabe) {
    var stars = [];
    var palaces = getPalaceArray(astrolabe);
    palaces.forEach(function(palace) {
        (palace.majorStars || []).forEach(function(star) {
            if (star && star.name) {
                stars.push({
                    name: star.name,
                    palace: getPalaceName(palace),
                    brightness: star.brightness || '',
                    mutagen: star.mutagen || ''
                });
            }
        });
    });
    return stars;
}

/**
 * 获取宫位数组，兼容 palaces 数组和 palace() 方法
 */
function getPalaceArray(astrolabe) {
    if (Array.isArray(astrolabe.palaces)) {
        return astrolabe.palaces;
    }
    if (typeof astrolabe.palace === 'function') {
        var arr = [];
        for (var i = 0; i < 12; i++) {
            try {
                var p = astrolabe.palace(i);
                if (p) arr.push(p);
            } catch (e) { /* skip */ }
        }
        return arr;
    }
    return [];
}

/**
 * 逐宫对比两张命盘
 * @param {object} astrolabe1
 * @param {object} astrolabe2
 * @returns {array} 12个宫位的对比结果
 */
function generatePalaceComparison(astrolabe1, astrolabe2) {
    var palaces1 = getPalaceArray(astrolabe1);
    var palaces2 = getPalaceArray(astrolabe2);

    // 按宫位名称建立索引，方便匹配同名称的宫位
    var map1 = buildPalaceMap(palaces1);
    var map2 = buildPalaceMap(palaces2);

    // 宫位对比顺序（按重要性排列）
    // 注意：iztro不同版本的交友宫可能叫"仆役"或"交友"
    var palaceOrder = [
        '命宫', '兄弟', '夫妻', '子女', '财帛', '疾厄',
        '迁移', '交友', '仆役', '官禄', '田宅', '福德', '父母'
    ];

    var results = [];
    var seen = {};
    palaceOrder.forEach(function(name) {
        if (seen[name]) return; // 防止重复
        var p1 = map1[name];
        var p2 = map2[name];
        if (!p1 || !p2) return;
        seen[name] = true;

        var stars1 = extractStarNames(p1);
        var stars2 = extractStarNames(p2);
        var shared = intersect(stars1, stars2);
        var only1 = difference(stars1, stars2);
        var only2 = difference(stars2, stars1);

        var majorStars1 = extractMajorStarNames(p1);
        var majorStars2 = extractMajorStarNames(p2);
        var majorShared = intersect(majorStars1, majorStars2);

        results.push({
            name: name,
            ganzhi1: (p1.heavenlyStem || '') + (p1.earthlyBranch || ''),
            ganzhi2: (p2.heavenlyStem || '') + (p2.earthlyBranch || ''),
            stars1: stars1,
            stars2: stars2,
            majorStars1: majorStars1,
            majorStars2: majorStars2,
            shared: shared,
            onlyIn1: only1,
            onlyIn2: only2,
            majorShared: majorShared,
            harmony: calcPalaceHarmony(name, majorStars1, majorStars2, shared.length),
            description: generatePalaceCompareDesc(name, majorStars1, majorStars2, shared, only1, only2)
        });
    });

    return results;
}

/**
 * 按宫位名称建立映射（中文名 -> palace对象）
 */
function buildPalaceMap(palaces) {
    var map = {};
    palaces.forEach(function(p) {
        var name = getPalaceName(p);
        map[name] = p;
    });
    return map;
}

/**
 * 提取宫位所有星曜名称
 */
function extractStarNames(palace) {
    var names = [];
    ['majorStars', 'minorStars', 'adjectiveStars'].forEach(function(key) {
        (palace[key] || []).forEach(function(star) {
            var n = getStarName(star);
            if (n) names.push(n);
        });
    });
    return names;
}

/**
 * 提取宫位主星名称
 */
function extractMajorStarNames(palace) {
    return (palace.majorStars || [])
        .map(function(s) { return getStarName(s); })
        .filter(function(n) { return n; });
}

/**
 * 数组交集
 */
function intersect(a, b) {
    var setB = {};
    b.forEach(function(v) { setB[v] = true; });
    return a.filter(function(v) { return setB[v]; });
}

/**
 * 数组差集 a - b
 */
function difference(a, b) {
    var setB = {};
    b.forEach(function(v) { setB[v] = true; });
    return a.filter(function(v) { return !setB[v]; });
}

/**
 * 计算单宫和谐度（0-100）
 */
function calcPalaceHarmony(palaceName, majors1, majors2, sharedCount) {
    var base = 50;

    // 共同主星加分
    if (majors1.length > 0 && majors2.length > 0) {
        var majorShared = intersect(majors1, majors2);
        base += majorShared.length * 15;
    }

    // 共同星曜（含辅星杂曜）加分
    base += Math.min(sharedCount * 3, 15);

    // 特殊宫位加权调整
    if (palaceName === '命宫') {
        // 命宫主星互补性：不同主星也可以互补
        if (majors1.length > 0 && majors2.length > 0 && intersect(majors1, majors2).length === 0) {
            base += 8;
        }
    }

    if (palaceName === '夫妻') {
        // 夫妻宫同星加分更高
        base += intersect(majors1, majors2).length * 5;
    }

    return Math.min(Math.max(base, 10), 98);
}

/**
 * 生成单宫对比描述
 */
function generatePalaceCompareDesc(palaceName, majors1, majors2, shared, only1, only2) {
    var desc = palaceName + '：';
    var s1 = majors1.join('、') || '无主星';
    var s2 = majors2.join('、') || '无主星';

    if (majors1.length > 0 && majors2.length > 0 && intersect(majors1, majors2).length > 0) {
        var sharedMajor = intersect(majors1, majors2);
        desc += '双方均有' + sharedMajor.join('、') + '，在此领域有共鸣。';
    } else if (majors1.length === 0 && majors2.length === 0) {
        desc += '双方' + palaceName + '均无主星，表现较为灵活多变。';
    } else {
        desc += '甲方坐' + s1 + '，乙方坐' + s2 + '，各有侧重。';
    }

    return desc;
}

/**
 * 生成对比总结文本
 * @param {array} palaces - 逐宫对比结果
 * @param {object} scores - 兼容性评分
 * @returns {object} { overview, highlights, advice }
 */
function generateCompareSummary(palaces, scores) {
    // 总论
    var total = scores.total;
    var level;
    if (total >= 80) level = '高度契合';
    else if (total >= 65) level = '较为和谐';
    else if (total >= 50) level = '各有特色';
    else if (total >= 35) level = '差异明显';
    else level = '需要磨合';

    var overview = '双方命盘综合契合度为' + total + '分，属于「' + level + '」级别。';

    // 亮点
    var highlights = [];
    palaces.forEach(function(p) {
        if (p.harmony >= 75) {
            highlights.push(p.name + '契合度高（' + p.harmony + '分）');
        }
    });
    if (highlights.length === 0) {
        highlights.push('双方命盘各有特色，可在交流中互相学习');
    }

    // 建议
    var advice = [];
    var lowPalaces = palaces.filter(function(p) { return p.harmony < 45; });
    if (lowPalaces.length > 0) {
        var lowNames = lowPalaces.map(function(p) { return p.name; });
        advice.push('在' + lowNames.join('、') + '方面差异较大，需要多沟通理解');
    }
    var highPalaces = palaces.filter(function(p) { return p.harmony >= 75; });
    if (highPalaces.length > 0) {
        var highNames = highPalaces.map(function(p) { return p.name; });
        advice.push('在' + highNames.join('、') + '方面契合度高，可作为关系中的稳定基石');
    }
    advice.push('命盘对比仅供参考娱乐，人际关系更需用心经营');

    return {
        overview: overview,
        level: level,
        highlights: highlights,
        advice: advice
    };
}

/**
 * 计算兼容性评分
 * @param {array} palaces - 逐宫对比结果
 * @returns {object} { total, personality, career, wealth, love, health, interpersonal }
 */
function getCompatibilityScore(palaces) {
    // 宫位权重（命宫、夫妻宫权重最高）
    var weights = {
        '命宫': 20,
        '夫妻': 18,
        '官禄': 12,
        '财帛': 12,
        '福德': 8,
        '疾厄': 6,
        '迁移': 6,
        '交友': 5,
        '仆役': 5,
        '子女': 4,
        '兄弟': 3,
        '田宅': 3,
        '父母': 3
    };

    var totalWeight = 0;
    var weightedSum = 0;
    var subScores = {};

    palaces.forEach(function(p) {
        var w = weights[p.name] || 5;
        totalWeight += w;
        weightedSum += p.harmony * w;
    });

    // 各维度得分
    var personalityPalace = findPalace(palaces, '命宫');
    var lovePalace = findPalace(palaces, '夫妻');
    var careerPalace = findPalace(palaces, '官禄');
    var wealthPalace = findPalace(palaces, '财帛');
    var healthPalace = findPalace(palaces, '疾厄');
    var friendPalace = findPalace(palaces, '交友');
    var migratePalace = findPalace(palaces, '迁移');

    return {
        total: totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 50,
        personality: personalityPalace ? personalityPalace.harmony : 50,
        love: lovePalace ? lovePalace.harmony : 50,
        career: careerPalace ? careerPalace.harmony : 50,
        wealth: wealthPalace ? wealthPalace.harmony : 50,
        health: healthPalace ? healthPalace.harmony : 50,
        interpersonal: averageHarmony([friendPalace, migratePalace])
    };
}

/**
 * 按名称查找宫位对比结果
 */
function findPalace(palaces, name) {
    for (var i = 0; i < palaces.length; i++) {
        if (palaces[i].name === name) return palaces[i];
    }
    return null;
}

/**
 * 计算多个宫位的平均和谐度
 */
function averageHarmony(palaces) {
    var valid = palaces.filter(function(p) { return p != null; });
    if (valid.length === 0) return 50;
    var sum = 0;
    valid.forEach(function(p) { sum += p.harmony; });
    return Math.round(sum / valid.length);
}
