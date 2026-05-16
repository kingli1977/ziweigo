// 命盘对比页面入口 - compare-app.js
// 全局函数声明，非ES6模块

/**
 * 页面初始化
 */
window.addEventListener('load', function() {
    var today = getLocalDateString();
    document.getElementById('birthDate1').value = today;
    document.getElementById('birthDate2').value = today;
    document.getElementById('birthDate1').max = today;
    document.getElementById('birthDate2').max = today;
});

/**
 * 执行对比分析
 */
function runCompare() {
    var date1 = document.getElementById('birthDate1').value;
    var hour1 = parseInt(document.getElementById('birthHour1').value, 10);
    var gender1 = document.getElementById('gender1').value;

    var date2 = document.getElementById('birthDate2').value;
    var hour2 = parseInt(document.getElementById('birthHour2').value, 10);
    var gender2 = document.getElementById('gender2').value;

    if (!date1 || !date2) {
        alert('请选择双方的出生日期');
        return;
    }

    // 检查iztro可用性
    if (typeof checkCompareAvailability === 'function') {
        var avail = checkCompareAvailability();
        if (!avail) {
            alert('排盘引擎未就绪，请刷新页面重试');
            return;
        }
    }

    document.getElementById('compareLoading').classList.remove('hidden');
    document.getElementById('compareResult').classList.add('hidden');

    setTimeout(function() {
        try {
            var data1 = { birthDate: date1, birthHour: hour1, gender: gender1 };
            var data2 = { birthDate: date2, birthHour: hour2, gender: gender2 };

            var result = compareTwoCharts(data1, data2);

            renderCompareResult(result);
            document.getElementById('compareLoading').classList.add('hidden');
            document.getElementById('compareResult').classList.remove('hidden');
            document.getElementById('compareResult').scrollIntoView({ behavior: 'smooth' });

        } catch (e) {
            console.error('对比分析失败:', e);
            alert('对比分析失败: ' + e.message);
            document.getElementById('compareLoading').classList.add('hidden');
        }
    }, 100);
}

/**
 * 渲染对比结果
 */
function renderCompareResult(result) {
    // 1. 并排命盘
    renderSideBySideCharts(result);

    // 2. 匹配分数
    renderScores(result.scores);

    // 3. 逐宫对比
    renderPalaceComparison(result.palaces);

    // 4. 总结
    renderSummary(result.summary);
}

/**
 * 渲染并排命盘
 */
function renderSideBySideCharts(result) {
    var info1 = result.chart1;
    var info2 = result.chart2;

    // 标题和信息
    document.getElementById('chartTitle1').textContent = '甲方 · ' + (info1.gender || '') + ' · ' + formatDate(info1.birthDate);
    document.getElementById('chartInfo1').innerHTML =
        (info1.zodiac ? info1.zodiac + '年 ' : '') +
        (info1.fiveElementsClass || '') + ' ' +
        (info1.chineseDate || '');

    document.getElementById('chartTitle2').textContent = '乙方 · ' + (info2.gender || '') + ' · ' + formatDate(info2.birthDate);
    document.getElementById('chartInfo2').innerHTML =
        (info2.zodiac ? info2.zodiac + '年 ' : '') +
        (info2.fiveElementsClass || '') + ' ' +
        (info2.chineseDate || '');

    // 渲染命盘网格
    renderCompareChartGrid('chartGrid1', result.chart1.astrolabe);
    renderCompareChartGrid('chartGrid2', result.chart2.astrolabe);
}

/**
 * 渲染对比页的命盘网格（复用ui.js的EARTHLY_BRANCH_GRID）
 */
function renderCompareChartGrid(containerId, astrolabe) {
    var container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    var palaceArray = [];
    if (Array.isArray(astrolabe.palaces)) {
        palaceArray = astrolabe.palaces;
    } else if (typeof astrolabe.palace === 'function') {
        for (var i = 0; i < 12; i++) {
            try { var p = astrolabe.palace(i); if (p) palaceArray.push(p); } catch (e) {}
        }
    }

    var gridCells = new Array(16).fill(null);
    palaceArray.forEach(function(palace) {
        if (!palace) return;
        var branch = palace.earthlyBranch;
        if (branch && EARTHLY_BRANCH_GRID[branch]) {
            var pos = EARTHLY_BRANCH_GRID[branch];
            gridCells[(pos.row - 1) * 4 + (pos.col - 1)] = palace;
        }
    });

    gridCells.forEach(function(palace, index) {
        var row = Math.floor(index / 4);
        var col = index % 4;
        var isCenter = (row === 1 || row === 2) && (col === 1 || col === 2);

        if (isCenter) {
            if (row === 1 && col === 1) {
                var center = document.createElement('div');
                center.className = 'chart-center';
                center.style.gridRow = '2 / 4';
                center.style.gridColumn = '2 / 4';
                center.innerHTML =
                    '<div class="center-title" style="font-size:11px;">紫微斗数</div>' +
                    '<div class="center-info" style="font-size:10px;">' +
                    (astrolabe.zodiac || '') + ' ' +
                    (astrolabe.fiveElementsClass || '') +
                    '</div>';
                container.appendChild(center);
            }
        } else if (palace) {
            var card = document.createElement('div');
            card.className = 'palace';

            var nameDiv = document.createElement('div');
            nameDiv.className = 'palace-name';
            nameDiv.textContent = getPalaceName(palace);

            var branchDiv = document.createElement('div');
            branchDiv.className = 'palace-branch';
            branchDiv.textContent = palace.heavenlyStem
                ? palace.heavenlyStem + palace.earthlyBranch
                : (palace.earthlyBranch || '');

            var starsDiv = document.createElement('div');
            starsDiv.className = 'palace-stars';
            (palace.majorStars || []).forEach(function(star) {
                if (!star || !star.name) return;
                var tag = document.createElement('span');
                tag.className = 'star-tag major';
                tag.textContent = star.name + (star.mutagen ? '[' + star.mutagen + ']' : '');
                starsDiv.appendChild(tag);
            });
            (palace.minorStars || []).forEach(function(star) {
                if (!star || !getStarName(star)) return;
                var tag = document.createElement('span');
                tag.className = 'star-tag';
                tag.textContent = getStarName(star);
                starsDiv.appendChild(tag);
            });

            card.appendChild(nameDiv);
            card.appendChild(branchDiv);
            card.appendChild(starsDiv);
            container.appendChild(card);
        } else {
            var empty = document.createElement('div');
            empty.className = 'palace palace-empty';
            container.appendChild(empty);
        }
    });
}

/**
 * 渲染匹配分数
 */
function renderScores(scores) {
    var grid = document.getElementById('scoresGrid');
    var items = [
        { label: '综合契合', value: scores.total },
        { label: '性格匹配', value: scores.personality },
        { label: '感情契合', value: scores.love },
        { label: '事业互补', value: scores.career },
        { label: '财运合力', value: scores.wealth },
        { label: '健康关注', value: scores.health },
        { label: '人际和谐', value: scores.interpersonal }
    ];

    grid.innerHTML = items.map(function(item) {
        var cls = item.value >= 70 ? 'score-high' : (item.value >= 50 ? 'score-mid' : 'score-low');
        return '<div class="score-card">' +
            '<div class="score-value ' + cls + '">' + item.value + '</div>' +
            '<div class="score-label">' + item.label + '</div>' +
            '</div>';
    }).join('');
}

/**
 * 渲染逐宫对比
 */
function renderPalaceComparison(palaces) {
    var list = document.getElementById('palaceCompareList');
    list.innerHTML = palaces.map(function(p) {
        var cls = p.harmony >= 70 ? 'score-high' : (p.harmony >= 50 ? 'score-mid' : 'score-low');
        var s1Html = p.majorStars1.length > 0
            ? p.majorStars1.map(function(s) { return '<span class="major">' + s + '</span>'; }).join(' ')
            : '<span>无主星</span>';
        var s2Html = p.majorStars2.length > 0
            ? p.majorStars2.map(function(s) { return '<span class="major">' + s + '</span>'; }).join(' ')
            : '<span>无主星</span>';

        return '<div class="palace-compare-item">' +
            '<div class="palace-label">' + p.name + '</div>' +
            '<div class="stars-col">甲方：' + s1Html + '</div>' +
            '<div class="stars-col">乙方：' + s2Html + '</div>' +
            '<div class="harmony-badge ' + cls + '">' + p.harmony + '</div>' +
            '</div>';
    }).join('');
}

/**
 * 渲染总结
 */
function renderSummary(summary) {
    var section = document.getElementById('summarySection');
    section.innerHTML =
        '<h2><i class="fas fa-scroll"></i> 对比总结</h2>' +
        '<p class="highlight" style="font-size:16px;font-weight:600;">' + summary.overview + '</p>' +
        '<h3 style="color:var(--text-primary);margin-top:16px;">亮点</h3>' +
        '<ul>' + summary.highlights.map(function(h) { return '<li>' + h + '</li>'; }).join('') + '</ul>' +
        '<h3 style="color:var(--text-primary);margin-top:16px;">建议</h3>' +
        '<ul>' + summary.advice.map(function(a) { return '<li>' + a + '</li>'; }).join('') + '</ul>' +
        '<p style="text-align:center;margin-top:16px;font-size:12px;color:var(--text-secondary);">以上分析基于紫微斗数传统理论，仅供参考娱乐</p>';
}

/**
 * 清空对比结果并重置默认日期
 */
function resetCompare() {
    var today = getLocalDateString();
    var birthDate1 = document.getElementById('birthDate1');
    var birthDate2 = document.getElementById('birthDate2');

    birthDate1.value = today;
    birthDate2.value = today;
    birthDate1.max = today;
    birthDate2.max = today;

    document.getElementById('compareLoading').classList.add('hidden');
    document.getElementById('compareResult').classList.add('hidden');

    document.getElementById('chartTitle1').textContent = '甲方命盘';
    document.getElementById('chartInfo1').innerHTML = '';
    document.getElementById('chartGrid1').innerHTML = '';

    document.getElementById('chartTitle2').textContent = '乙方命盘';
    document.getElementById('chartInfo2').innerHTML = '';
    document.getElementById('chartGrid2').innerHTML = '';

    document.getElementById('scoresGrid').innerHTML = '';
    document.getElementById('palaceCompareList').innerHTML = '';
    document.getElementById('summarySection').innerHTML = '';
}
