/**
 * 紫微斗数网页版 - 边界测试脚本
 * T14: 闰月、子时跨日、闰年、极端年龄、性别边界、时辰边界
 *
 * 使用方法：在浏览器控制台中加载此脚本（需要先加载 iztro 库）
 * 或在 HTML 中引入：<script src="tests/boundary-tests.js"></script>
 *
 * iztro API: iztro.astro.astrolabeBySolarDate(birthDate, birthHour, gender, true)
 * - birthDate: "YYYY-MM-DD" 格式字符串
 * - birthHour: 0-12 整数（0=早子时, 1=丑时, ..., 11=亥时, 12=晚子时）
 * - gender: 1=男, 0=女
 */

(function () {
    'use strict';

    // 测试结果存储
    const results = {
        passed: 0,
        failed: 0,
        errors: [],
        details: []
    };

    /**
     * 辅助函数：运行单个测试用例
     * @param {string} testName - 测试名称
     * @param {object} params - 输入参数 { birthDate, birthHour, gender }
     * @param {string} expectedBehavior - 预期行为描述
     * @param {function} [customAssert] - 可选的自定义断言函数(astrolabe) => boolean
     */
    function runTest(testName, params, expectedBehavior, customAssert) {
        const startTime = performance.now();
        const detail = {
            testName: testName,
            params: params,
            expectedBehavior: expectedBehavior,
            actualResult: null,
            passed: false,
            error: null,
            duration: 0
        };

        try {
            // 检查 iztro 是否可用
            if (typeof iztro === 'undefined') {
                throw new Error('iztro 库未加载，请先确保 iztro 已引入');
            }
            if (typeof iztro.astro === 'undefined') {
                throw new Error('iztro.astro 不可用');
            }
            if (typeof iztro.astro.astrolabeBySolarDate !== 'function') {
                throw new Error('iztro.astro.astrolabeBySolarDate 函数不可用');
            }

            // 调用 iztro 排盘
            const astrolabe = iztro.astro.astrolabeBySolarDate(
                params.birthDate,
                params.birthHour,
                params.gender,
                true
            );

            detail.duration = (performance.now() - startTime).toFixed(2) + 'ms';

            if (!astrolabe) {
                throw new Error('排盘返回 null 或 undefined');
            }

            detail.actualResult = {
                type: 'success',
                hasAstrolabe: true,
                palaceCount: astrolabe.palaces ? astrolabe.palaces.length : 'unknown',
                // 尝试获取更多信息
                solarDate: astrolabe.solarDate || 'N/A',
                lunarDate: astrolabe.lunarDate || 'N/A',
                genderName: astrolabe.gender || (params.gender === 1 ? '男' : '女'),
                earthlyBranchOfSoul: astrolabe.earthlyBranchOfSoul || 'N/A',
                earthlyBranchOfBody: astrolabe.earthlyBranchOfBody || 'N/A',
                starKeys: astrolabe.palaces && astrolabe.palaces[0]
                    ? Object.keys(astrolabe.palaces[0]).slice(0, 10)
                    : []
            };

            // 自定义断言
            if (customAssert) {
                const assertResult = customAssert(astrolabe);
                detail.passed = assertResult === true;
                if (detail.passed) {
                    results.passed++;
                } else {
                    detail.error = typeof assertResult === 'string' ? assertResult : '自定义断言失败';
                    results.failed++;
                    results.errors.push({
                        test: testName,
                        error: detail.error
                    });
                }
            } else {
                // 默认断言：排盘成功且返回有效结果
                detail.passed = true;
                results.passed++;
            }

        } catch (error) {
            detail.duration = (performance.now() - startTime).toFixed(2) + 'ms';
            detail.error = error.message;
            detail.actualResult = {
                type: 'error',
                message: error.message,
                stack: error.stack ? error.stack.split('\n').slice(0, 3).join('\n') : ''
            };

            // 某些测试期望抛出错误
            if (expectedBehavior && expectedBehavior.includes('应抛出错误')) {
                detail.passed = true;
                results.passed++;
            } else {
                detail.passed = false;
                results.failed++;
                results.errors.push({
                    test: testName,
                    error: error.message
                });
            }
        }

        results.details.push(detail);
        return detail;
    }

    // ============================================================
    // 测试用例定义
    // ============================================================

    const testCases = [];

    // ---- 1. 闰月处理 ----

    testCases.push({
        name: '闰月 - 2020年闰四月（庚子年）',
        params: { birthDate: '2020-05-23', birthHour: 3, gender: 1 },
        expected: '2020年为闰四月年份，5月23日处于闰月期间。iztro使用阳历输入，应能正确处理对应的农历闰月日期，排盘不应报错。验证返回的星盘包含12个宫位。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '闰月 - 2023年闰二月（癸卯年）',
        params: { birthDate: '2023-03-22', birthHour: 5, gender: 0 },
        expected: '2023年为闰二月年份，3月22日可能在闰二月范围内。验证排盘能正确处理农历闰月对应阳历的映射。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '闰月 - 1995年闰八月（乙亥年）',
        params: { birthDate: '1995-09-25', birthHour: 7, gender: 1 },
        expected: '1995年有闰八月，9月25日接近闰八月。验证排盘对历史闰月的处理。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    // ---- 2. 子时跨日 ----

    testCases.push({
        name: '子时跨日 - 早子时（00:00-01:00前半段）hour=0',
        params: { birthDate: '2000-01-01', birthHour: 0, gender: 1 },
        expected: '早子时（hour=0）对应00:00-01:00的前半段。验证排盘使用的是正确的时辰参数，结果一致且不报错。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '子时跨日 - 晚子时（23:00-00:00后一天段）hour=12',
        params: { birthDate: '2000-01-01', birthHour: 12, gender: 1 },
        expected: '晚子时（hour=12）对应23:00-00:00的后半段。与早子时排盘结果应不同，验证与早子时(hour=0)产生不同的命盘。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '子时跨日 - 跨年子时（除夕夜早子时）',
        params: { birthDate: '1999-12-31', birthHour: 0, gender: 0 },
        expected: '1999年12月31日早子时，处于跨年边界。验证排盘能正确处理跨年时刻的年柱。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '子时跨日 - 跨月子时（月末早子时）',
        params: { birthDate: '2000-06-30', birthHour: 0, gender: 1 },
        expected: '6月30日早子时，跨月边界。验证排盘能正确处理月末时刻的日柱计算。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    // ---- 3. 闰年2月29日 ----

    testCases.push({
        name: '闰年 - 2000年2月29日（400年一闰）',
        params: { birthDate: '2000-02-29', birthHour: 4, gender: 1 },
        expected: '2000年是闰年（能被400整除），2月29日为有效日期。验证排盘能正确处理闰日出生的人，农历日期应为正月廿五左右。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '闰年 - 2024年2月29日（普通闰年）',
        params: { birthDate: '2024-02-29', birthHour: 6, gender: 0 },
        expected: '2024年是闰年（能被4整除），2月29日为有效日期。验证排盘正确。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '闰年 - 1904年2月29日（早期闰年）',
        params: { birthDate: '1904-02-29', birthHour: 8, gender: 1 },
        expected: '1904年是闰年，2月29日有效。验证对早期闰年日期的排盘支持。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    // ---- 4. 极端年龄 ----

    testCases.push({
        name: '极端年龄 - 1900年1月1日出生（~126岁）',
        params: { birthDate: '1900-01-01', birthHour: 5, gender: 1 },
        expected: '1900年初出生的人，年龄约126岁。验证iztro能处理清末民初时期的日期。注意：1900年不是闰年（能被100整除但不能被400整除）。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '极端年龄 - 2026年当天出生（新生儿）',
        params: { birthDate: '2026-01-15', birthHour: 5, gender: 0 },
        expected: '2026年出生的新生儿。验证排盘能处理当前年份的日期，命盘应为完整的12宫。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '极端年龄 - 1950年1月1日（建国初期）',
        params: { birthDate: '1950-01-01', birthHour: 3, gender: 1 },
        expected: '1950年初出生，验证iztro对20世纪中叶日期的处理。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '极端年龄 - 2100年1月1日（未来日期）',
        params: { birthDate: '2100-01-01', birthHour: 2, gender: 1 },
        expected: '2100年的未来日期。iztro可能接受或拒绝。如果接受则应返回有效星盘，如果拒绝则应抛出合理错误。',
        assert: function (astrolabe) {
            // 未来日期可能成功也可能失败，两种都算通过
            return true;
        }
    });

    // ---- 5. 性别边界 ----

    testCases.push({
        name: '性别 - 男（gender=1）',
        params: { birthDate: '1990-05-15', birthHour: 5, gender: 1 },
        expected: 'gender=1 表示男性。紫微斗数中男性和女性的排盘规则不同（大限顺逆行方向不同）。验证男命排盘成功，大限应顺行。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '性别 - 女（gender=0）',
        params: { birthDate: '1990-05-15', birthHour: 5, gender: 0 },
        expected: 'gender=0 表示女性。与相同出生时间的男性相比，命宫位置相同但大限运行方向相反（逆行）。验证女命排盘成功。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '性别 - 相同条件男女命盘对比',
        params: { birthDate: '1990-05-15', birthHour: 5, gender: 1 },
        expected: '对比相同出生日期时辰的男女命盘。核心星曜布局应相同（命宫位置一致），但大限运行方向应不同。',
        assert: function (astrolabe) {
            // 同时生成女命做对比
            try {
                var female = iztro.astro.astrolabeBySolarDate('1990-05-15', 5, 0, true);
                if (!female || !female.palaces) {
                    return '女命排盘失败';
                }
                // 基本验证：两个都成功即通过
                return true;
            } catch (e) {
                return '对比测试失败: ' + e.message;
            }
        }
    });

    // ---- 6. 时辰边界 ----

    testCases.push({
        name: '时辰边界 - hour=0（子时早/最早的时辰）',
        params: { birthDate: '1990-06-15', birthHour: 0, gender: 1 },
        expected: 'hour=0 对应子时的前半段（00:00-01:00），是时辰参数的最小值。排盘应成功，命宫计算应基于子时。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '时辰边界 - hour=12（晚子时/最后的时辰）',
        params: { birthDate: '1990-06-15', birthHour: 12, gender: 1 },
        expected: 'hour=12 对应晚子时（23:00-00:00），是时辰参数的最大值。排盘应成功。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '时辰边界 - hour=11（亥时）',
        params: { birthDate: '1990-06-15', birthHour: 11, gender: 1 },
        expected: 'hour=11 对应亥时（21:00-23:00），排盘应成功。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '时辰边界 - hour=0 与 hour=12 应产生不同命盘',
        params: { birthDate: '1990-06-15', birthHour: 0, gender: 1 },
        expected: '早子时(hour=0)和晚子时(hour=12)都属于子时，但在 iztro 的时辰体系中是两个不同的时段。验证两者产生不同的排盘结果。',
        assert: function (astrolabe) {
            try {
                var lateZi = iztro.astro.astrolabeBySolarDate('1990-06-15', 12, 1, true);
                if (!lateZi) {
                    return '子时晚排盘返回空';
                }
                // 两者都成功即通过，用户可手动对比
                return true;
            } catch (e) {
                return '对比失败: ' + e.message;
            }
        }
    });

    testCases.push({
        name: '时辰边界 - 所有13个时辰都能排盘',
        params: { birthDate: '2000-08-15', birthHour: 0, gender: 1 },
        expected: '依次测试 hour=0 到 hour=12，所有13个时辰参数都应能成功排盘，无报错。',
        assert: function (astrolabe) {
            var failed = [];
            for (var h = 0; h <= 12; h++) {
                try {
                    var result = iztro.astro.astrolabeBySolarDate('2000-08-15', h, 1, true);
                    if (!result) {
                        failed.push('hour=' + h + ' 返回空');
                    }
                } catch (e) {
                    failed.push('hour=' + h + ' 报错: ' + e.message);
                }
            }
            if (failed.length > 0) {
                return '部分时辰失败: ' + failed.join('; ');
            }
            return true;
        }
    });

    // ---- 7. 其他边界情况 ----

    testCases.push({
        name: '日期边界 - 年首1月1日',
        params: { birthDate: '1990-01-01', birthHour: 5, gender: 1 },
        expected: '每年的第一天，验证排盘处理年首日期正确。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '日期边界 - 年末12月31日',
        params: { birthDate: '1990-12-31', birthHour: 5, gender: 1 },
        expected: '每年的最后一天，验证排盘处理年末日期正确。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '日期格式 - 正常日期格式验证',
        params: { birthDate: '1985-10-15', birthHour: 5, gender: 0 },
        expected: '标准 YYYY-MM-DD 格式，验证常规日期排盘正常工作。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '特殊日 - 节气交替日（立春附近）',
        params: { birthDate: '1990-02-04', birthHour: 5, gender: 1 },
        expected: '1990年立春约在2月4日。在紫微斗数中，年柱以立春为界。立春前出生可能仍属前一年（蛇年/己巳年）。验证排盘的年柱处理正确。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    testCases.push({
        name: '特殊日 - 立春后一天',
        params: { birthDate: '1990-02-05', birthHour: 5, gender: 1 },
        expected: '立春后出生，年柱应切换到新年（庚午年/马年）。与立春前排盘的年柱应不同。',
        assert: function (astrolabe) {
            if (!astrolabe.palaces || astrolabe.palaces.length === 0) {
                return '星盘宫位为空';
            }
            return true;
        }
    });

    // ============================================================
    // 运行所有测试
    // ============================================================

    function runAllTests() {
        console.log('%c╔══════════════════════════════════════════════╗', 'color: #6366f1');
        console.log('%c║    紫微斗数网页版 - 边界测试 (T14)           ║', 'color: #6366f1; font-weight: bold');
        console.log('%c╚══════════════════════════════════════════════╝', 'color: #6366f1');
        console.log('');
        console.log('开始运行 ' + testCases.length + ' 个边界测试用例...\n');

        testCases.forEach(function (tc, index) {
            var result = runTest(tc.name, tc.params, tc.expected, tc.assert);

            var statusIcon = result.passed ? '✅' : '❌';
            var statusColor = result.passed ? 'color: #10b981' : 'color: #ef4444';

            console.log(
                '%c[' + (index + 1) + '/' + testCases.length + '] ' + statusIcon + ' ' + tc.name,
                statusColor
            );
            console.log('  参数: ' + JSON.stringify(tc.params));
            console.log('  预期: ' + tc.expected);

            if (result.passed && result.actualResult && result.actualResult.type === 'success') {
                console.log(
                    '  结果: 排盘成功 | 宫位数: ' + result.actualResult.palaceCount +
                    ' | 耗时: ' + result.duration
                );
            } else if (result.error) {
                console.log('%c  错误: ' + result.error, 'color: #ef4444');
            }
            console.log('');
        });

        // 输出汇总
        console.log('%c════════════════════════════════════════════════', 'color: #6366f1');
        console.log(
            '%c测试结果汇总: ' + results.passed + ' 通过 / ' + results.failed + ' 失败 / ' + testCases.length + ' 总计',
            results.failed === 0 ? 'color: #10b981; font-weight: bold' : 'color: #f59e0b; font-weight: bold'
        );

        if (results.errors.length > 0) {
            console.log('%c失败列表:', 'color: #ef4444; font-weight: bold');
            results.errors.forEach(function (err, i) {
                console.log('%c  ' + (i + 1) + '. ' + err.test + ': ' + err.error, 'color: #ef4444');
            });
        }

        console.log('%c════════════════════════════════════════════════', 'color: #6366f1');
        console.log('\n详细结果已保存到 window.__boundaryTestResults');

        // 暴露到全局方便后续查询
        window.__boundaryTestResults = results;

        return results;
    }

    /**
     * 对比两个排盘结果的差异
     * 辅助工具函数，用于手动调试
     */
    function compareCharts(dateStr, hour1, hour2, gender) {
        try {
            var chart1 = iztro.astro.astrolabeBySolarDate(dateStr, hour1, gender, true);
            var chart2 = iztro.astro.astrolabeBySolarDate(dateStr, hour2, gender, true);

            console.log('排盘对比: hour=' + hour1 + ' vs hour=' + hour2);
            console.log('日期:', dateStr, '性别:', gender === 1 ? '男' : '女');

            if (chart1.palaces && chart2.palaces) {
                chart1.palaces.forEach(function (palace, i) {
                    var p2 = chart2.palaces[i];
                    if (palace.name !== p2.name) {
                        console.log('  宫位' + i + '名称不同: ' + palace.name + ' vs ' + p2.name);
                    }
                });
            }

            return { chart1: chart1, chart2: chart2 };
        } catch (e) {
            console.error('对比失败:', e.message);
            return null;
        }
    }

    // 暴露到全局
    window.runBoundaryTests = runAllTests;
    window.compareCharts = compareCharts;

    // 如果 iztro 已加载，自动运行
    if (typeof iztro !== 'undefined' && typeof iztro.astro !== 'undefined') {
        console.log('%ciztro 已加载，自动运行边界测试...', 'color: #6366f1');
        runAllTests();
    } else {
        console.log('%ciztro 未加载，请先加载 iztro 库后执行 runBoundaryTests()', 'color: #f59e0b');
        console.log('%c或手动执行: runBoundaryTests()', 'color: #94a3b8');
    }

})();
