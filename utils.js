// 工具函数库 - 日期转换、天干地支等
// 注意：农历转换精度有限（2000-2050年数据），实际排盘时优先使用iztro提供的农历信息
// ⚠️ 本文件的 solarToLunar() 仅作粗略回退，iztro 的 astrolabe.lunarDate 更准确

// 农历数据
const lunarData = [
    { year: 2000, monthDays: [29, 30, 29, 30, 29, 29, 30, 29, 30, 29, 30, 29], leapMonth: 0 },
    { year: 2001, monthDays: [29, 29, 29, 30, 29, 30, 29, 30, 29, 30, 30, 29], leapMonth: 4 },
    { year: 2002, monthDays: [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29], leapMonth: 0 },
    { year: 2003, monthDays: [29, 30, 29, 30, 29, 30, 29, 29, 30, 29, 30, 29], leapMonth: 0 },
    { year: 2004, monthDays: [30, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30], leapMonth: 2 },
    { year: 2005, monthDays: [29, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30], leapMonth: 0 },
    { year: 2006, monthDays: [29, 30, 29, 30, 29, 29, 30, 29, 30, 29, 30, 29], leapMonth: 0 },
    { year: 2007, monthDays: [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30], leapMonth: 0 },
    { year: 2008, monthDays: [29, 30, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29], leapMonth: 5 },
    { year: 2009, monthDays: [30, 29, 30, 29, 30, 29, 29, 30, 29, 30, 29, 30], leapMonth: 0 },
    { year: 2010, monthDays: [29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 29], leapMonth: 0 },
    { year: 2011, monthDays: [30, 29, 30, 29, 30, 29, 30, 29, 29, 30, 29, 30], leapMonth: 0 },
    { year: 2012, monthDays: [29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30, 29], leapMonth: 4 },
    { year: 2013, monthDays: [30, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30], leapMonth: 0 },
    { year: 2014, monthDays: [29, 30, 29, 30, 29, 29, 30, 29, 30, 29, 30, 29], leapMonth: 0 },
    { year: 2015, monthDays: [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30], leapMonth: 0 },
    { year: 2016, monthDays: [29, 30, 29, 30, 29, 30, 29, 29, 30, 29, 30, 29], leapMonth: 5 },
    { year: 2017, monthDays: [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30], leapMonth: 0 },
    { year: 2018, monthDays: [29, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30], leapMonth: 0 },
    { year: 2019, monthDays: [29, 30, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29], leapMonth: 0 },
    { year: 2020, monthDays: [30, 29, 30, 29, 30, 29, 29, 30, 29, 30, 29, 30], leapMonth: 4 },
    { year: 2021, monthDays: [29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30, 29], leapMonth: 0 },
    { year: 2022, monthDays: [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30], leapMonth: 0 },
    { year: 2023, monthDays: [29, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30], leapMonth: 0 },
    { year: 2024, monthDays: [29, 30, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29], leapMonth: 2 },
    { year: 2025, monthDays: [30, 29, 30, 29, 30, 29, 29, 30, 29, 30, 29, 30], leapMonth: 0 },
    { year: 2026, monthDays: [29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30, 29], leapMonth: 0 },
    { year: 2027, monthDays: [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30], leapMonth: 0 },
    { year: 2028, monthDays: [29, 30, 29, 30, 29, 29, 30, 29, 30, 29, 30, 29], leapMonth: 5 },
    { year: 2029, monthDays: [30, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30], leapMonth: 0 },
    { year: 2030, monthDays: [29, 30, 29, 30, 29, 29, 30, 29, 30, 29, 30, 29], leapMonth: 0 },
    { year: 2031, monthDays: [30, 29, 30, 29, 30, 29, 30, 29, 29, 30, 29, 30], leapMonth: 0 },
    { year: 2032, monthDays: [29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30, 29], leapMonth: 4 },
    { year: 2033, monthDays: [30, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30], leapMonth: 0 },
    { year: 2034, monthDays: [29, 30, 29, 30, 29, 29, 30, 29, 30, 29, 30, 29], leapMonth: 0 },
    { year: 2035, monthDays: [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30], leapMonth: 0 },
    { year: 2036, monthDays: [29, 30, 29, 30, 29, 30, 29, 29, 30, 29, 30, 29], leapMonth: 6 },
    { year: 2037, monthDays: [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30], leapMonth: 0 },
    { year: 2038, monthDays: [29, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30], leapMonth: 0 },
    { year: 2039, monthDays: [29, 30, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29], leapMonth: 0 },
    { year: 2040, monthDays: [30, 29, 30, 29, 30, 29, 29, 30, 29, 30, 29, 30], leapMonth: 4 },
    { year: 2041, monthDays: [29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30, 29], leapMonth: 0 },
    { year: 2042, monthDays: [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30], leapMonth: 0 },
    { year: 2043, monthDays: [29, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30], leapMonth: 0 },
    { year: 2044, monthDays: [29, 30, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29], leapMonth: 2 },
    { year: 2045, monthDays: [30, 29, 30, 29, 30, 29, 29, 30, 29, 30, 29, 30], leapMonth: 0 },
    { year: 2046, monthDays: [29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30, 29], leapMonth: 0 },
    { year: 2047, monthDays: [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 29, 30], leapMonth: 0 },
    { year: 2048, monthDays: [29, 30, 29, 30, 29, 29, 30, 29, 30, 29, 30, 29], leapMonth: 5 },
    { year: 2049, monthDays: [30, 29, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30], leapMonth: 0 },
    { year: 2050, monthDays: [29, 30, 29, 30, 29, 29, 30, 29, 30, 29, 30, 29], leapMonth: 0 }
];

// 农历月份名称
const lunarMonthNames = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];

// 农历日期名称
const lunarDayNames = [
    '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
    '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'
];

// 天干（数组形式）
const heavenlyStemsArray = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

// 地支（数组形式）
const earthlyBranchesArray = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// 生肖
const zodiacAnimals = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];

// 时辰名称
const hourNames = ['早子时', '丑时', '寅时', '卯时', '辰时', '巳时', '午时', '未时', '申时', '酉时', '戌时', '亥时', '晚子时'];

// 太阳时对应的时辰
const hourMapping = {
    '00:00-01:00': '早子时',
    '23:00-00:00': '晚子时',
    '01:00-03:00': '丑时',
    '03:00-05:00': '寅时',
    '05:00-07:00': '卯时',
    '07:00-09:00': '辰时',
    '09:00-11:00': '巳时',
    '11:00-13:00': '午时',
    '13:00-15:00': '未时',
    '15:00-17:00': '申时',
    '17:00-19:00': '酉时',
    '19:00-21:00': '戌时',
    '21:00-23:00': '亥时'
};

// 计算某年的农历数据
function getLunarYearData(year) {
    const data = lunarData.find(d => d.year === year);
    if (data) return data;
    
    // 如果没有数据，估算
    return { year, monthDays: [29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30], leapMonth: 0 };
}

// 获取某年的农历年天干地支
function getYearGanZhi(year) {
    const stemIndex = (year - 4) % 10;
    const branchIndex = (year - 4) % 12;
    return heavenlyStemsArray[stemIndex] + earthlyBranchesArray[branchIndex];
}

// 获取生肖
function getZodiac(year) {
    const index = (year - 4) % 12;
    return zodiacAnimals[index];
}

// 计算某个公历年的农历新年日期
function getLunarNewYear(gregorianYear) {
    // 简化计算，实际应该用天文算法
    const lunarYearData = getLunarYearData(gregorianYear);
    if (!lunarYearData) return new Date(gregorianYear, 1, 10);
    
    // 农历新年通常在公历1月21日至2月20日之间
    // 这里使用简化的估算方法
    const dates = [
        new Date(gregorianYear, 0, 21),
        new Date(gregorianYear, 0, 25),
        new Date(gregorianYear, 1, 1),
        new Date(gregorianYear, 1, 5),
        new Date(gregorianYear, 1, 10),
        new Date(gregorianYear, 1, 15),
        new Date(gregorianYear, 1, 20)
    ];
    
    // 返回中间值作为估算
    return dates[Math.floor(dates.length / 2)];
}

// 公历转农历
function solarToLunar(year, month, day) {
    const date = new Date(year, month - 1, day);
    const startOfYear = new Date(year, 0, 1);
    const daysPassed = Math.floor((date.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    // 获取农历年数据
    let lunarYear = year;
    let lunarYearData = getLunarYearData(lunarYear);
    
    // 检查是否在农历新年之前
    const lunarNewYear = getLunarNewYear(year);
    if (date < lunarNewYear) {
        lunarYear--;
        lunarYearData = getLunarYearData(lunarYear);
    }
    
    // 计算农历日期
    let totalDays = 0;
    let lunarMonth = 0;
    let lunarDay = 0;
    let isLeap = false;
    
    // 处理闰年的闰月
    const monthDays = [...lunarYearData.monthDays];
    if (lunarYearData.leapMonth > 0) {
        monthDays.splice(lunarYearData.leapMonth, 0, lunarYearData.monthDays[lunarYearData.leapMonth - 1]);
    }
    
    // 遍历月份找到对应的农历日期
    for (let i = 0; i < monthDays.length; i++) {
        if (totalDays + monthDays[i] >= daysPassed) {
            lunarMonth = i + 1;
            lunarDay = daysPassed - totalDays;
            
            // 检查是否是闰月
            if (lunarYearData.leapMonth > 0 && i === lunarYearData.leapMonth) {
                isLeap = true;
            }
            
            break;
        }
        totalDays += monthDays[i];
    }
    
    // 调整月份（因为可能超过12）
    if (lunarMonth > 12) {
        lunarMonth -= 12;
        lunarYear++;
    }
    
    return {
        year: lunarYear,
        month: lunarMonth,
        day: lunarDay,
        isLeap: isLeap,
        yearGanZhi: getYearGanZhi(lunarYear),
        zodiac: getZodiac(lunarYear),
        monthName: (isLeap ? '闰' : '') + lunarMonthNames[lunarMonth - 1],
        dayName: lunarDayNames[lunarDay - 1]
    };
}

// 获取时辰名称（简短版，仅地支名）
// 注意：详细版（含时间范围）在 js/utils.js 中定义，后加载会覆盖此版本
function getHourNameShort(hourIndex) {
    return hourNames[hourIndex] || '未知';
}

// 获取时辰对应的地支
function getHourBranch(hourIndex) {
    return earthlyBranchesArray[hourIndex] || '';
}

// 格式化日期显示（简短版，不带前导零）
// 注意：标准版（带前导零）在 js/utils.js 中定义，后加载会覆盖此版本
function formatDateShort(dateStr) {
    const [year, month, day] = dateStr.split('-');
    return `${year}年${parseInt(month)}月${parseInt(day)}日`;
}

// 获取详细的农历信息
function getLunarInfo(dateStr) {
    const [year, month, day] = dateStr.split('-').map(Number);
    const lunar = solarToLunar(year, month, day);
    
    return {
        solar: `${year}年${month}月${day}日`,
        lunar: `${lunar.year}年${lunar.monthName}${lunar.dayName}`,
        yearGanZhi: lunar.yearGanZhi,
        zodiac: lunar.zodiac,
        isLeapMonth: lunar.isLeap
    };
}

// generateConclusion 已移至 js/ui.js（新版使用PALACE_NAME_MAP映射）
// 此文件仅保留农历转换相关工具函数

// 导出工具函数（供外部调用或调试使用）
const utils = {
    solarToLunar,
    getYearGanZhi,
    getZodiac,
    getHourNameShort,
    getHourBranch,
    formatDateShort,
    getLunarInfo,
    hourNames,
    earthlyBranchesArray,
    heavenlyStemsArray,
    zodiacAnimals
};
