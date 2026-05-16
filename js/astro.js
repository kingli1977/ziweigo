// 排盘逻辑模块 - 命盘计算辅助函数
// 注意：使用全局函数声明（非ES6模块），因为HTML中的onclick需要访问全局作用域
// 主排盘入口在 app.js 的 calculateChart() 中直接调用 iztro API

/**
 * 验证 iztro 库是否可用
 * @returns {object} { available: boolean, version: string, error: string }
 */
function checkIztroAvailability() {
    if (typeof iztro === 'undefined') {
        return { available: false, error: 'iztro库未加载' };
    }
    if (!iztro.astro) {
        return { available: false, error: 'iztro.astro模块不可用' };
    }
    if (typeof iztro.astro.astrolabeBySolarDate !== 'function') {
        return { available: false, error: 'astrolabeBySolarDate方法不可用' };
    }
    return { available: true, version: iztro.version || '未知' };
}

/**
 * 批量排盘（用于对比分析，如同一日期不同时辰）
 * @param {string} birthDate - 出生日期 YYYY-MM-DD
 * @param {string} gender - 性别
 * @returns {array} 12个时辰的排盘结果
 */
function batchCalculate(birthDate, gender) {
    var results = [];
    for (var hour = 0; hour < 12; hour++) {
        try {
            var astrolabe = iztro.astro.astrolabeBySolarDate(birthDate, hour, gender, true);
            results.push({
                hour: hour,
                hourName: getHourName(hour),
                astrolabe: astrolabe,
                success: true
            });
        } catch (e) {
            results.push({
                hour: hour,
                hourName: getHourName(hour),
                error: e.message,
                success: false
            });
        }
    }
    return results;
}
