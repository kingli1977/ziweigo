// 大运流年模块
// 基于iztro API的horoscope()方法实现运限查看
// iztro API: astrolabe.horoscope(date) -> {decadal, age, yearly, monthly, daily, hourly}
// 每个period: {index, name, heavenlyStem, earthlyBranch, palaceNames, mutagen, stars}

let currentHoroscopeDate = null;
let currentHoroscopeData = null;
let currentDecadalInfo = [];

function normalizeAgeRange(range) {
    if (Array.isArray(range) && range.length >= 2) {
        const start = Number(range[0]);
        const end = Number(range[1]);
        if (Number.isFinite(start) && Number.isFinite(end)) {
            return { start, end, text: `${start}-${end}岁` };
        }
    }

    if (typeof range === 'string' && range) {
        const numbers = range.match(/\d+/g);
        if (numbers && numbers.length >= 2) {
            const start = Number(numbers[0]);
            const end = Number(numbers[1]);
            if (Number.isFinite(start) && Number.isFinite(end)) {
                return { start, end, text: `${start}-${end}岁` };
            }
        }
        return { start: null, end: null, text: range.includes('岁') ? range : `${range}岁` };
    }

    if (range && typeof range === 'object') {
        const start = Number(range.start);
        const end = Number(range.end);
        if (Number.isFinite(start) && Number.isFinite(end)) {
            return { start, end, text: `${start}-${end}岁` };
        }
    }

    return { start: null, end: null, text: '' };
}

function formatAgeRange(range) {
    return normalizeAgeRange(range).text;
}

function getExactAge(birthDateString, referenceDateString) {
    if (!birthDateString) return 0;

    const birthParts = birthDateString.split('-').map(Number);
    if (birthParts.length !== 3 || birthParts.some(Number.isNaN)) return 0;

    const referenceParts = (referenceDateString || getLocalDateString()).split('-').map(Number);
    if (referenceParts.length !== 3 || referenceParts.some(Number.isNaN)) return 0;

    let age = referenceParts[0] - birthParts[0];
    if (
        referenceParts[1] < birthParts[1] ||
        (referenceParts[1] === birthParts[1] && referenceParts[2] < birthParts[2])
    ) {
        age -= 1;
    }

    return age;
}

function getHoroscopeDataForDate(dateStr) {
    if (!currentAstrolabe) return null;

    const targetDate = dateStr || currentHoroscopeDate || getLocalDateString();
    if (currentHoroscopeData && currentHoroscopeDate === targetDate) {
        return currentHoroscopeData;
    }

    try {
        return currentAstrolabe.horoscope(targetDate);
    } catch (e) {
        console.warn('获取运限数据失败:', e);
        return null;
    }
}

/**
 * 渲染大运流年面板
 */
function renderHoroscopePanel(astrolabe) {
    if (!astrolabe) return;

    // 检查是否已有面板
    let panel = document.getElementById('horoscopePanel');
    if (!panel) {
        panel = document.createElement('section');
        panel.id = 'horoscopePanel';
        panel.className = 'horoscope-section';
        // 插入到主星列表后面、结论前面
        const conclusionEl = document.getElementById('conclusionSection');
        if (conclusionEl && conclusionEl.parentNode) {
            conclusionEl.parentNode.insertBefore(panel, conclusionEl);
        }
    }

    // 获取当前流年信息
    const dateStr = getLocalDateString();
    const horoscopeData = getHoroscopeDataForDate(dateStr);

    if (!horoscopeData) {
        panel.innerHTML = '<div class="horoscope-error">无运限数据</div>';
        return;
    }

    // 提取大运信息（从palaces中获取decadal数据）
    const decadalInfo = extractDecadalInfo(astrolabe);
    currentDecadalInfo = decadalInfo;
    currentHoroscopeDate = dateStr;
    currentHoroscopeData = horoscopeData;

    panel.innerHTML = `
        <h2 class="section-title">
            <i class="fas fa-clock-rotate-left"></i> 大运流年
        </h2>

        <!-- 大运时间轴 -->
        <div class="decadal-timeline">
            <h3>大运 · 十年一运</h3>
            <div class="timeline-track" id="decadalTrack">
                ${renderDecadalTimeline(astrolabe, decadalInfo)}
            </div>
        </div>

        <!-- 当前运限概览 -->
        <div class="current-period-overview">
            <h3>当前运限概览</h3>
            <div class="period-grid">
                ${renderPeriodCard('大运', horoscopeData.decadal, 'decadal')}
                ${renderPeriodCard('流年', horoscopeData.yearly, 'yearly')}
                ${renderPeriodCard('流月', horoscopeData.monthly, 'monthly')}
                ${renderPeriodCard('流日', horoscopeData.daily, 'daily')}
            </div>
        </div>

        <!-- 大运详情切换 -->
        <div class="horoscope-detail">
            <div class="detail-tabs">
                <button class="detail-tab active" data-period="decadal" onclick="switchHoroscopeTab(this, 'decadal')">大运</button>
                <button class="detail-tab" data-period="yearly" onclick="switchHoroscopeTab(this, 'yearly')">流年</button>
                <button class="detail-tab" data-period="monthly" onclick="switchHoroscopeTab(this, 'monthly')">流月</button>
                <button class="detail-tab" data-period="daily" onclick="switchHoroscopeTab(this, 'daily')">流日</button>
            </div>
            <div id="horoscopeDetailContent" class="detail-content">
                ${renderPeriodDetail(horoscopeData.decadal, '大运')}
            </div>
        </div>

        <!-- 运限查询 -->
        <div class="horoscope-query">
            <h3>查询指定日期运限</h3>
            <div class="query-form">
                <input type="date" id="horoscopeDate" class="form-input" value="${dateStr}">
                <button class="btn-secondary" onclick="queryHoroscope()">
                    <i class="fas fa-search"></i> 查看运限
                </button>
            </div>
        </div>
    `;
}

/**
 * 提取大运信息
 */
function extractDecadalInfo(astrolabe) {
    const decadals = [];
    try {
        // 从palaces的decadal字段提取
        const palaces = astrolabe.palaces;
        if (Array.isArray(palaces)) {
            palaces.forEach(function(palace, idx) {
                if (palace && palace.decadal) {
                    const ageRange = normalizeAgeRange(palace.decadal.range);
                    decadals.push({
                        palace: palace,
                        palaceIndex: idx,
                        heavenlyStem: palace.decadal.heavenlyStem,
                        earthlyBranch: palace.decadal.earthlyBranch,
                        palaceNames: palace.decadal.palaceNames,
                        mutagen: palace.decadal.mutagen,
                        range: palace.decadal.range,
                        rangeText: ageRange.text,
                        rangeStart: ageRange.start,
                        rangeEnd: ageRange.end
                    });
                }
            });
        }
    } catch (e) {
        console.warn('提取大运信息失败:', e);
    }
    return decadals;
}

/**
 * 估算大运年龄范围
 */
function getDecadalRange(decadal, astrolabe) {
    if (!decadal) return '';

    const normalized = normalizeAgeRange(decadal.range);
    if (normalized.text) return normalized.text;

    if (decadal.index === undefined) return '';

    // Five elements class determines starting age
    var startBase = 5;
    if (astrolabe && astrolabe.fiveElementsClass) {
        var elMap = { '水二局': 2, '木三局': 3, '金四局': 4, '土五局': 5, '火六局': 6 };
        startBase = elMap[astrolabe.fiveElementsClass] || 5;
    }
    var startAge = startBase + decadal.index * 10;
    return startAge + '-' + (startAge + 9) + '岁';
}

/**
 * 渲染大运时间轴
 */
function renderDecadalTimeline(astrolabe, decadalInfo) {
    if (!decadalInfo || decadalInfo.length === 0) {
        // 如果没有详细decadal数据，用palaces数据生成基础时间轴
        return renderBasicTimeline(astrolabe);
    }

    let html = '<div class="timeline-scroll"><div class="timeline-items">';
    decadalInfo.forEach(function(d, i) {
        const isActive = isCurrentDecadal(d);
        html += `
            <div class="timeline-item ${isActive ? 'active' : ''}" onclick="showDecadalDetail(${i})">
                <div class="timeline-dot"></div>
                <div class="timeline-label">${d.heavenlyStem || ''}${d.earthlyBranch || ''}</div>
                <div class="timeline-range">${d.rangeText || formatAgeRange(d.range) || ''}</div>
                <div class="timeline-mutagen">${d.mutagen ? d.mutagen.join(' ') : ''}</div>
            </div>
        `;
    });
    html += '</div></div>';
    return html;
}

/**
 * 基础时间轴（当无详细decadal数据时的回退方案）
 */
function renderBasicTimeline(astrolabe) {
    // 使用iztro horoscope API获取当前大运信息
    const currentHoroscope = getHoroscopeDataForDate();

    if (!currentHoroscope || !currentHoroscope.decadal) {
        return '<div class="timeline-empty">暂无大运数据</div>';
    }

    const dec = currentHoroscope.decadal;
    const rangeText = formatAgeRange(dec.range);
    return `
        <div class="timeline-current">
            <div class="timeline-item active">
                <div class="timeline-dot active"></div>
                <div class="timeline-label">${dec.heavenlyStem || ''}${dec.earthlyBranch || ''}大运</div>
                ${rangeText ? `<div class="timeline-range">${rangeText}</div>` : ''}
                <div class="timeline-mutagen">${dec.mutagen ? '四化: ' + dec.mutagen.join(' ') : ''}</div>
            </div>
        </div>
    `;
}

/**
 * 判断是否当前大运
 */
function isCurrentDecadal(decadal) {
    if (!decadal || !currentBirthData || !currentBirthData.date) return false;
    try {
        const referenceDate = currentHoroscopeDate || getLocalDateString();
        const currentAge = getExactAge(currentBirthData.date, referenceDate);

        if (Number.isFinite(decadal.rangeStart) && Number.isFinite(decadal.rangeEnd)) {
            return currentAge >= decadal.rangeStart && currentAge <= decadal.rangeEnd;
        }

        const normalized = normalizeAgeRange(decadal.range);
        if (Number.isFinite(normalized.start) && Number.isFinite(normalized.end)) {
            return currentAge >= normalized.start && currentAge <= normalized.end;
        }

        if (currentHoroscopeData && currentHoroscopeData.decadal) {
            const currentGanzhi = (currentHoroscopeData.decadal.heavenlyStem || '') + (currentHoroscopeData.decadal.earthlyBranch || '');
            const decadalGanzhi = (decadal.heavenlyStem || '') + (decadal.earthlyBranch || '');
            if (currentGanzhi && decadalGanzhi) {
                return currentGanzhi === decadalGanzhi;
            }
        }

        return false;
    } catch (e) {
        return false;
    }
}

/**
 * 同步时间轴高亮状态
 */
function updateDecadalTimelineState(options = {}) {
    const clearSelection = !!options.clearSelection;
    const items = document.querySelectorAll('#decadalTrack .timeline-item');

    if (!items.length || !currentDecadalInfo.length) return;

    items.forEach(function(item, index) {
        const decadal = currentDecadalInfo[index];
        const isActive = isCurrentDecadal(decadal);
        const dot = item.querySelector('.timeline-dot');

        item.classList.toggle('active', isActive);
        if (dot) {
            dot.classList.toggle('active', isActive);
        }

        if (clearSelection) {
            item.classList.remove('selected');
        }
    });
}

/**
 * 渲染运限卡片
 */
function renderPeriodCard(title, data, type) {
    if (!data) return `<div class="period-card"><h4>${title}</h4><p class="text-muted">无数据</p></div>`;

    const ganzhi = (data.heavenlyStem || '') + (data.earthlyBranch || '');
    const mutagenStr = data.mutagen ? data.mutagen.filter(function(m) { return m; }).join(' ') : '';

    return `
        <div class="period-card period-${type}" onclick="switchHoroscopeTab(document.querySelector('[data-period=${type}]'), '${type}')">
            <div class="period-card-header">
                <span class="period-title">${title}</span>
                <span class="period-index">第${(data.index !== undefined ? data.index : '?')}宫</span>
            </div>
            <div class="period-ganzhi">${ganzhi || '未知'}</div>
            ${mutagenStr ? `<div class="period-mutagen">四化: ${mutagenStr}</div>` : ''}
            ${data.stars && data.stars.length > 0 ? `<div class="period-stars">${data.stars.length}颗流曜</div>` : ''}
        </div>
    `;
}

/**
 * 渲染运限详情
 */
function renderPeriodDetail(data, title) {
    if (!data) return '<div class="detail-empty">暂无详细数据</div>';

    const ganzhi = (data.heavenlyStem || '') + (data.earthlyBranch || '');
    const mutagenStr = data.mutagen ? data.mutagen.filter(function(m) { return m; }).join('、') : '无';

    // 流曜列表
    let starsHtml = '';
    if (data.stars && Array.isArray(data.stars)) {
        starsHtml = '<div class="detail-stars">';
        data.stars.forEach(function(starGroup) {
            if (Array.isArray(starGroup)) {
                starGroup.forEach(function(star) {
                    if (star && star.name) {
                        starsHtml += `<span class="flow-star ${star.type || ''}">${star.name}</span>`;
                    }
                });
            } else if (starGroup && starGroup.name) {
                starsHtml += `<span class="flow-star">${starGroup.name}</span>`;
            }
        });
        starsHtml += '</div>';
    }

    // 宫位飞入信息
    let palacesHtml = '';
    if (data.palaceNames && Array.isArray(data.palaceNames)) {
        palacesHtml = '<div class="detail-palaces"><h4>宫位排列</h4><div class="palace-flow">';
        data.palaceNames.forEach(function(name, idx) {
            palacesHtml += `<span class="flow-palace">${name}</span>`;
        });
        palacesHtml += '</div></div>';
    }

    return `
        <div class="period-detail">
            <div class="detail-header">
                <h4>${title} · ${ganzhi}</h4>
                <span class="detail-index">第${(data.index !== undefined ? data.index + 1 : '?')}宫</span>
            </div>

            <div class="detail-body">
                <div class="detail-row">
                    <span class="detail-label">天干地支</span>
                    <span class="detail-value">${ganzhi}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">四化</span>
                    <span class="detail-value mutagen">${mutagenStr}</span>
                </div>
                ${starsHtml ? '<div class="detail-row"><span class="detail-label">流曜</span></div>' + starsHtml : ''}
                ${palacesHtml}
            </div>
        </div>
    `;
}

/**
 * 切换运限详情Tab
 */
function switchHoroscopeTab(btn, period) {
    if (!currentAstrolabe) return;

    // 更新tab状态
    document.querySelectorAll('.detail-tab').forEach(function(t) {
        t.classList.remove('active');
    });
    btn.classList.add('active');

    // 使用最近一次查询的日期，避免切换标签后回退到今天
    const dateStr = currentHoroscopeDate || getLocalDateString();
    const horoscopeData = getHoroscopeDataForDate(dateStr);

    if (!horoscopeData) {
        document.getElementById('horoscopeDetailContent').innerHTML = '<div class="detail-empty">无数据</div>';
        return;
    }

    const titleMap = {
        'decadal': '大运',
        'yearly': '流年',
        'monthly': '流月',
        'daily': '流日'
    };

    const data = horoscopeData[period];
    document.getElementById('horoscopeDetailContent').innerHTML = renderPeriodDetail(data, titleMap[period] || period);
}

/**
 * 显示大运详情（点击时间轴节点触发）
 */
function showDecadalDetail(index) {
    if (!currentAstrolabe) return;

    const info = currentDecadalInfo[index];
    if (!info) return;

    // 从当前时间轴信息中回查对应宫位
    const palace = info.palace || (currentAstrolabe.palaces && currentAstrolabe.palaces[info.palaceIndex]);
    if (!palace) return;

    const decadal = palace.decadal;
    if (!decadal) return;

    const ganzhi = (decadal.heavenlyStem || '') + (decadal.earthlyBranch || '');
    const mutagenStr = decadal.mutagen ? decadal.mutagen.filter(function(m) { return m; }).join('、') : '无';
    const range = info.rangeText || getDecadalRange(decadal, currentAstrolabe);

    // 构建详情HTML
    let detailHtml = '<div class="period-detail">';
    detailHtml += '<div class="detail-header">';
    detailHtml += '<h4>大运详情 · ' + ganzhi + '</h4>';
    detailHtml += '<span class="detail-index">' + range + '</span>';
    detailHtml += '</div>';
    detailHtml += '<div class="detail-body">';
    detailHtml += '<div class="detail-row"><span class="detail-label">天干地支</span><span class="detail-value">' + ganzhi + '</span></div>';
    detailHtml += '<div class="detail-row"><span class="detail-label">四化</span><span class="detail-value mutagen">' + mutagenStr + '</span></div>';
    detailHtml += '<div class="detail-row"><span class="detail-label">宫位</span><span class="detail-value">' + (palace.name || '未知') + '</span></div>';

    // 宫内星曜
    if (palace.majorStars && palace.majorStars.length > 0) {
        detailHtml += '<div class="detail-row"><span class="detail-label">主星</span></div>';
        detailHtml += '<div class="detail-stars">';
        palace.majorStars.forEach(function(star) {
            detailHtml += '<span class="flow-star">' + (star.name || star) + '</span>';
        });
        detailHtml += '</div>';
    }

    detailHtml += '</div></div>';

    // 更新详情区域
    var contentEl = document.getElementById('horoscopeDetailContent');
    if (contentEl) {
        contentEl.innerHTML = detailHtml;
    }

    // 高亮当前选中的时间轴节点
    document.querySelectorAll('.timeline-item').forEach(function(item, i) {
        item.classList.toggle('selected', i === index);
    });
}

/**
 * 查询指定日期运限
 */
function queryHoroscope() {
    if (!currentAstrolabe) {
        alert('请先排盘后再查询运限');
        return;
    }

    const dateInput = document.getElementById('horoscopeDate');
    if (!dateInput || !dateInput.value) {
        alert('请选择日期');
        return;
    }

    const dateStr = dateInput.value;

    let horoscopeData = null;
    try {
        horoscopeData = currentAstrolabe.horoscope(dateStr);
    } catch (e) {
        alert('运限查询失败: ' + e.message);
        return;
    }

    if (!horoscopeData) {
        alert('无运限数据');
        return;
    }

    currentHoroscopeDate = dateStr;
    currentHoroscopeData = horoscopeData;
    updateDecadalTimelineState({ clearSelection: true });

    // 更新当前运限概览
    const overviewEl = document.querySelector('.current-period-overview .period-grid');
    if (overviewEl) {
        overviewEl.innerHTML = `
            ${renderPeriodCard('大运', horoscopeData.decadal, 'decadal')}
            ${renderPeriodCard('流年', horoscopeData.yearly, 'yearly')}
            ${renderPeriodCard('流月', horoscopeData.monthly, 'monthly')}
            ${renderPeriodCard('流日', horoscopeData.daily, 'daily')}
        `;
    }

    // 更新详情区域
    const activeTab = document.querySelector('.detail-tab.active');
    const period = activeTab ? activeTab.dataset.period : 'decadal';
    const titleMap = {
        'decadal': '大运',
        'yearly': '流年',
        'monthly': '流月',
        'daily': '流日'
    };

    document.getElementById('horoscopeDetailContent').innerHTML =
        renderPeriodDetail(horoscopeData[period], titleMap[period] + ' · ' + dateStr);
}
