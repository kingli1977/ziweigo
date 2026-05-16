// 导出功能模块 - 导出图片、保存/加载历史记录、打印

/**
 * 简易通知
 */
function showNotify(message, type) {
    type = type || 'info';
    const existing = document.querySelector('.notify-bar');
    if (existing) existing.remove();

    const bar = document.createElement('div');
    bar.className = 'notify-bar notify-' + type;
    bar.textContent = message;
    document.body.appendChild(bar);

    setTimeout(function() {
        bar.classList.add('notify-fade');
        setTimeout(function() { bar.remove(); }, 300);
    }, 2500);
}

/**
 * 导出命盘为图片
 */
function exportChartAsImage() {
    var chartGrid = document.getElementById('chartGrid');
    if (!chartGrid) {
        showNotify('没有可导出的命盘', 'warning');
        return;
    }

    if (typeof html2canvas === 'undefined') {
        showNotify('图片导出库未加载，请检查网络', 'error');
        return;
    }

    showNotify('正在生成图片...', 'info');

    html2canvas(chartGrid, {
        backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--bg-primary').trim() || '#0f172a',
        scale: 2,
        useCORS: true,
        logging: false
    }).then(function(canvas) {
        var link = document.createElement('a');
        var dateStr = currentBirthData ? currentBirthData.date : 'unknown';
        link.download = '紫微斗数命盘_' + dateStr + '.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        showNotify('图片已导出', 'success');
    }).catch(function(err) {
        console.error('导出图片失败:', err);
        showNotify('导出失败: ' + err.message, 'error');
    });
}

/**
 * 保存到本地存储
 */
function saveToLocalStorage(astrolabe, birthData) {
    if (!astrolabe || !birthData) {
        showNotify('没有可保存的命盘数据', 'warning');
        return;
    }

    try {
        var records = JSON.parse(localStorage.getItem('ziwei_records') || '[]');

        // 只保存基本信息（astrolabe对象含方法，无法直接序列化，保存输入参数用于重新计算）
        var record = {
            id: Date.now(),
            birthData: {
                date: birthData.date,
                hour: birthData.hour,
                gender: birthData.gender
            },
            // 保存astrolabe的可序列化属性
            summary: {
                solarDate: astrolabe.solarDate || '',
                lunarDate: astrolabe.lunarDate || '',
                zodiac: astrolabe.zodiac || '',
                sign: astrolabe.sign || '',
                fiveElementsClass: astrolabe.fiveElementsClass || '',
                palaces: serializePalaces(astrolabe)
            },
            createdAt: new Date().toISOString()
        };

        records.unshift(record);

        // 最多保存20条
        if (records.length > 20) {
            records = records.slice(0, 20);
        }

        localStorage.setItem('ziwei_records', JSON.stringify(records));
        showNotify('命盘已保存', 'success');
    } catch (e) {
        console.error('保存失败:', e);
        showNotify('保存失败: ' + e.message, 'error');
    }
}

/**
 * 序列化宫位数据（不含方法）
 */
function serializePalaces(astrolabe) {
    var result = [];
    var palaces = astrolabe.palaces;

    if (!Array.isArray(palaces)) return result;

    palaces.forEach(function(p) {
        if (!p) return;
        result.push({
            name: p.name || '',
            heavenlyStem: p.heavenlyStem || '',
            earthlyBranch: p.earthlyBranch || '',
            isBodyPalace: p.isBodyPalace || false,
            majorStars: serializeStars(p.majorStars),
            minorStars: serializeStars(p.minorStars),
            adjectiveStars: serializeStars(p.adjectiveStars)
        });
    });
    return result;
}

/**
 * 序列化星曜数据
 */
function serializeStars(stars) {
    if (!Array.isArray(stars)) return [];
    return stars.map(function(s) {
        if (!s || typeof s === 'string') return s;
        return {
            name: s.name || '',
            type: s.type || '',
            brightness: s.brightness || '',
            mutagen: s.mutagen || ''
        };
    });
}

/**
 * 显示历史记录
 */
function showHistoryRecords() {
    var records = [];
    try {
        records = JSON.parse(localStorage.getItem('ziwei_records') || '[]');
    } catch (e) {
        records = [];
    }

    // 关闭已有弹窗
    var existingModal = document.querySelector('.modal');
    if (existingModal) existingModal.remove();

    if (records.length === 0) {
        showNotify('暂无历史记录', 'info');
        return;
    }

    var modal = document.createElement('div');
    modal.className = 'modal';

    var recordsHtml = records.map(function(record) {
        var bd = record.birthData || {};
        var dateDisplay = formatDate(bd.date || '');
        var hourDisplay = getHourName(bd.hour);
        var summary = record.summary || {};
        var zodiac = summary.zodiac || '';
        var fiveElements = summary.fiveElementsClass || '';

        return '<div class="record-item" data-id="' + record.id + '">' +
            '<div class="record-main">' +
                '<div class="record-date">' + dateDisplay + '</div>' +
                '<div class="record-info">' + (bd.gender || '') + ' · ' + hourDisplay + ' · ' + zodiac + ' · ' + fiveElements + '</div>' +
            '</div>' +
            '<div class="record-actions">' +
                '<button class="btn-secondary btn-sm" onclick="loadRecord(' + record.id + ')">加载</button>' +
                '<button class="btn-secondary btn-sm btn-danger" onclick="deleteRecord(' + record.id + ')">删除</button>' +
            '</div>' +
        '</div>';
    }).join('');

    modal.innerHTML =
        '<div class="modal-content">' +
            '<div class="modal-header">' +
                '<h2>历史记录 (' + records.length + ')</h2>' +
                '<button class="close-btn" onclick="this.closest(\'.modal\').remove()">×</button>' +
            '</div>' +
            '<div class="modal-body">' +
                '<div class="records-list">' + recordsHtml + '</div>' +
                '<div class="records-footer">' +
                    '<button class="btn-secondary btn-danger" onclick="clearAllRecords()">清空全部</button>' +
                '</div>' +
            '</div>' +
        '</div>';

    document.body.appendChild(modal);
    attachModalCleanup(modal);
}

/**
 * 加载历史记录 - 重新计算而非恢复JSON（保留iztro方法）
 */
function loadRecord(id) {
    var records = [];
    try {
        records = JSON.parse(localStorage.getItem('ziwei_records') || '[]');
    } catch (e) {
        showNotify('读取记录失败', 'error');
        return;
    }

    var record = records.find(function(r) { return r.id === id; });
    if (!record) {
        showNotify('记录不存在', 'error');
        return;
    }

    // 关闭弹窗
    var modal = document.querySelector('.modal');
    if (modal) modal.remove();

    // 回填表单并重新计算（这样astrolabe对象保留所有方法）
    var bd = record.birthData;
    document.getElementById('birthDate').value = bd.date;
    document.getElementById('birthHour').value = bd.hour;
    document.getElementById('gender').value = bd.gender;

    // 触发重新计算
    calculateChart();
}

/**
 * 删除单条记录
 */
function deleteRecord(id) {
    var records = [];
    try {
        records = JSON.parse(localStorage.getItem('ziwei_records') || '[]');
    } catch (e) { return; }

    records = records.filter(function(r) { return r.id !== id; });
    localStorage.setItem('ziwei_records', JSON.stringify(records));

    showNotify('记录已删除', 'success');
    showHistoryRecords(); // 刷新列表
}

/**
 * 清空全部记录
 */
function clearAllRecords() {
    // 使用自定义确认弹窗（非原生confirm）
    var existingModal = document.querySelector('.modal');
    if (existingModal) existingModal.remove();

    var clearModal = document.createElement('div');
    clearModal.className = 'modal';
    clearModal.innerHTML = '<div class="modal-content"><div class="modal-header"><h2>确认清空</h2><button class="close-btn" onclick="this.closest(\'.modal\').remove()">×</button></div><div class="modal-body"><p>确定清空全部历史记录？此操作不可恢复。</p></div><div style="display:flex;gap:12px;padding:0 24px 20px;justify-content:flex-end"><button class="btn-secondary" onclick="this.closest(\'.modal\').remove()">取消</button><button class="btn-primary" id="confirmClearBtn" style="width:auto;padding:10px 20px">确认清空</button></div></div>';
    document.body.appendChild(clearModal);
    attachModalCleanup(clearModal);

    // 只有确认后才清空
    document.getElementById('confirmClearBtn').addEventListener('click', function() {
        clearModal.remove();
        localStorage.removeItem('ziwei_records');
        localStorage.removeItem('ziwei_history');
        showNotify('已清空全部记录', 'success');
        // 如果历史记录弹窗还开着也关掉
        var histModal = document.querySelector('.modal');
        if (histModal) histModal.remove();
    });
}

/**
 * 打印命盘
 */
function printChart() {
    window.print();
}
