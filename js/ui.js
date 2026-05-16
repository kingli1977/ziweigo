// UI渲染模块 - 所有渲染相关的函数
// 这个文件通过script标签加载，函数在全局作用域
// iztro API: palace.name(不是palaceName), palace.heavenlyStem, palace.earthlyBranch
//            palace.majorStars[], palace.minorStars[], palace.adjectiveStars[]
//            star.name, star.type, star.brightness, star.mutagen
//            astrolabe.horoscope(date) 需要传日期参数
//            astrolabe.palaces 是数组，astrolabe.palace(name/index) 是方法

// brightnessMap 已统一在 js/utils.js 中定义（中文->英文CSS类名）

/**
 * 安全获取宫位名称 - 兼容 iztro palace.name 和旧版 palaceName
 */
function getPalaceName(palace) {
    const rawName = palace.name || palace.palaceName || '';
    // 优先返回中文名
    if (PALACE_NAME_MAP[rawName]) return PALACE_NAME_MAP[rawName];
    // 如果已经是中文，直接返回
    if (rawName && !/^[a-zA-Z]/.test(rawName)) return rawName;
    return rawName || '未知宫位';
}

/**
 * 安全获取星曜名称
 */
function getStarName(star) {
    if (typeof star === 'string') return star;
    return star.name || star.starName || '';
}

/**
 * 渲染排盘结果
 */
function renderResult(astrolabe, birthDate, birthHour, gender) {
    // 保存到全局变量
    currentAstrolabe = astrolabe;
    currentBirthData = {
        date: birthDate,
        hour: birthHour,
        gender: gender
    };

    // 获取农历信息 - 修复Bug5: 直接从astrolabe获取
    updateBasicInfo(astrolabe, birthDate, birthHour, gender);

    // 渲染命盘网格 - 修复Bug1: 传astrolabe对象，内部用.palaces数组
    renderChartGrid(astrolabe);

    // 渲染主星列表 - 修复Bug2: 遍历所有宫位收集主星
    renderMajorStars(astrolabe);

    // 生成并显示综合结论 - 修复Bug3: 用palace.name
    const conclusion = generateConclusion(astrolabe, currentBirthData);
    renderConclusion(conclusion);

    // 显示结果区域
    document.getElementById('result').classList.remove('hidden');

    // 渲染大运流年面板
    renderHoroscopePanel(astrolabe);

    // 结果区装饰元素
    initResultSectionDividers();
    initStarParticles();

    // UI深化：初始化装饰功能
    initScrollToTop();
    initSectionBadges();
    initRippleEffect();

    // 滚动到结果区域
    document.getElementById('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * 更新基本信息 - 从astrolabe直接获取
 */
function updateBasicInfo(astrolabe, birthDate, birthHour, gender) {
    document.getElementById('displayBirthDate').textContent = formatDate(birthDate);
    document.getElementById('displayBirthHour').textContent = getHourName(birthHour);
    document.getElementById('displayGender').textContent = gender;

    // 修复Bug5: astrolabe直接提供农历、干支、生肖等
    if (astrolabe.lunarDate) {
        document.getElementById('displayLunarDate').textContent = astrolabe.lunarDate;
    } else {
        document.getElementById('displayLunarDate').textContent = formatDate(birthDate);
    }

    if (astrolabe.chineseDate) {
        document.getElementById('displayYearGanZhi').textContent = astrolabe.chineseDate;
    }

    // 组合显示年干支和生肖
    const yearInfo = [];
    if (astrolabe.fiveElementsClass) yearInfo.push(astrolabe.fiveElementsClass);
    if (astrolabe.zodiac) yearInfo.push(astrolabe.zodiac + '年');
    if (astrolabe.sign) yearInfo.push(astrolabe.sign);
    if (yearInfo.length > 0) {
        document.getElementById('displayYearGanZhi').textContent = yearInfo.join(' · ');
    }
}

/**
 * 渲染综合结论
 */
function renderConclusion(conclusion) {
    const conclusionSection = document.getElementById('conclusionSection');
    if (!conclusionSection) return;

    // 如果是新版双层结论
    if (conclusion.public && conclusion.professional) {
        renderFullConclusion(conclusion);
        return;
    }

    // 兼容旧版单层结论
    conclusionSection.innerHTML = `
        <div class="conclusion-panel">
            <div class="conclusion-header">
                <h3>命盘综合分析</h3>
                <p>基于您的命盘星曜分布生成的综合解读</p>
            </div>
            <div class="conclusion-section">
                <h4>${conclusion.personality || '需要结合命盘详细分析'}</h4>
            </div>
        </div>
    `;
}

/**
 * 渲染深度分析内容（适配 conclusion.js 的 generateProfessionalConclusion 返回结构）
 */
function renderProfessionalContent(pro, pub) {
    if (!pro) return '<p>深度分析数据加载失败</p>';
    
    // 安全取值工具
    const s = (obj, path, fallback) => {
        const keys = path.split('.');
        let cur = obj;
        for (const k of keys) {
            if (cur == null) return fallback || '';
            cur = cur[k];
        }
        return cur != null ? cur : (fallback || '');
    };
    
    const FED = window.FiveElementsData || {};
    
    let html = '';
    
    // 深度分析：命盘总论
    html += '<div class="conclusion-section">';
    html += '<h4>📋 命盘总论</h4>';
    if (pro.starWuxing) {
        html += '<p>命宫<strong>' + (pro.starName || '') + '</strong>化气为<strong>' + pro.huaQi + '</strong>，' + pro.starDescription + '</p>';
    }
    if (pro.nayin) {
        html += '<p>命宫纳音：<strong>' + pro.nayin + '</strong></p>';
    }
    if (pro.combineElement) {
        html += '<p>天干' + (pro.soulStem || '') + '与' + (pro.combineStar || '') + '化<strong>' + pro.combineElement + '</strong>，影响人际关系与格局层次</p>';
    }
    html += '</div>';

    // 深度分析：天干四化飞星
    html += '<div class="conclusion-section">';
    html += '<h4>🌟 四化飞星分析</h4>';
    if (pro.siHua && pro.siHua.lu) {
        html += '<p>命宫天干<strong>' + (pro.soulStem || '') + '</strong>起四化：</p>';
        html += '<div class="conclusion-direction">';
        html += '<div class="direction-card"><div class="label">化禄</div><div class="value" style="color:#22c55e;">' + pro.siHua.lu + '</div></div>';
        html += '<div class="direction-card"><div class="label">化权</div><div class="value" style="color:#f59e0b;">' + pro.siHua.quan + '</div></div>';
        html += '<div class="direction-card"><div class="label">化科</div><div class="value" style="color:#3b82f6;">' + pro.siHua.ke + '</div></div>';
        html += '<div class="direction-card"><div class="label">化忌</div><div class="value" style="color:#ef4444;">' + pro.siHua.ji + '</div></div>';
        html += '</div>';
        html += '<p style="font-size:13px;margin-top:8px;color:var(--text-secondary);">化禄主财源，化权主权势，化科主名声，化忌主困扰。四化飞入的宫位决定了人生各领域的吉凶走向。</p>';
    }
    html += '</div>';

    // 深度分析：事业深度解析（含官禄宫星曜）
    html += '<div class="conclusion-section">';
    html += '<h4>📋 事业深度解析</h4>';
    html += '<p>' + (pub.career && pub.career.detail ? pub.career.detail : '') + '</p>';
    if (pro.careerPalaceStars && pro.careerPalaceStars.length > 0) {
        html += '<p style="margin-top:8px;">官禄宫坐守：<strong>' + pro.careerPalaceStars.join('、') + '</strong></p>';
        html += '<p style="font-size:13px;color:var(--text-secondary);">官禄宫星曜决定了你的事业类型和发展方向，以上星曜的组合暗示了你在职场中的角色定位。</p>';
    }
    if (pub.career.phases) {
        html += '<p style="font-size:13px;margin-top:6px;">事业周期：' + pub.career.phases + '</p>';
    }
    html += '</div>';

    // 深度分析：财运深度分析（含财帛宫星曜）
    html += '<div class="conclusion-section">';
    html += '<h4>💎 财运深度分析</h4>';
    html += '<p>' + (pub.wealth && pub.wealth.detail ? pub.wealth.detail : '') + '</p>';
    if (pro.wealthPalaceStars && pro.wealthPalaceStars.length > 0) {
        html += '<p style="margin-top:8px;">财帛宫坐守：<strong>' + pro.wealthPalaceStars.join('、') + '</strong></p>';
        html += '<p style="font-size:13px;color:var(--text-secondary);">财帛宫星曜决定了你的理财方式和财运特点，以上星曜暗示了你的赚钱模式和消费习惯。</p>';
    }
    if (pro.fecString) {
        html += '<p style="margin-top:6px;">五行局为<strong>' + pro.fecString + '</strong>，起运年龄<strong>' + pro.fecNumber + '</strong>岁</p>';
    }
    html += '</div>';

    // 深度分析：姻缘深度解析（含夫妻宫星曜）
    html += '<div class="conclusion-section">';
    html += '<h4>💕 姻缘深度解析</h4>';
    html += '<p>' + (pub.love && pub.love.detail ? pub.love.detail : '') + '</p>';
    if (pro.spousePalaceStars && pro.spousePalaceStars.length > 0) {
        html += '<p style="margin-top:8px;">夫妻宫坐守：<strong>' + pro.spousePalaceStars.join('、') + '</strong></p>';
        html += '<p style="font-size:13px;color:var(--text-secondary);">夫妻宫星曜决定了你的伴侣特质和婚姻模式，以上星曜暗示了你理想伴侣的性格倾向。</p>';
    }
    html += '</div>';

    // 深度分析：健康深度解读（含疾厄宫星曜）
    html += '<div class="conclusion-section">';
    html += '<h4>🩺 健康深度解读</h4>';
    html += '<p>' + (pub.health && pub.health.detail ? pub.health.detail : '') + '</p>';
    if (pro.healthPalaceStars && pro.healthPalaceStars.length > 0) {
        html += '<p style="margin-top:8px;">疾厄宫坐守：<strong>' + pro.healthPalaceStars.join('、') + '</strong></p>';
        html += '<p style="font-size:13px;color:var(--text-secondary);">疾厄宫星曜决定了你的体质特点和健康关注方向，以上星曜暗示了你容易出问题的身体部位。</p>';
    }
    if (pro.elementAnalysis && pro.elementAnalysis.length > 0) {
        const weakEl = pro.elementAnalysis.find(e => e.element === pro.weakestElement);
        if (weakEl && weakEl.organ) {
            html += '<p style="margin-top:6px;">五行最弱为<strong>' + pro.weakestElement + '</strong>，对应脏腑：<strong>' + weakEl.organ + '</strong></p>';
            html += '<p>四季养生重点：' + (weakEl.season || '四季均衡') + '期间需特别注意</p>';
        }
    }
    html += '</div>';
    
    // 深度分析：五行详析
    html += '<div class="conclusion-section">';
    html += '<h4>☯️ 五行详析</h4>';
    if (pro.nayin) {
        html += '<p>命宫纳音：<strong>' + pro.nayin + '</strong></p>';
    }
    if (pro.elementAnalysis && pro.elementAnalysis.length > 0) {
        html += '<div class="conclusion-direction">';
        pro.elementAnalysis.forEach(e => {
            const barWidth = Math.max(e.percentage, 8);
            html += '<div class="direction-card">';
            html += '<div class="label">' + e.element + '</div>';
            html += '<div class="value">' + e.percentage + '% (' + e.count + '个)</div>';
            html += '</div>';
        });
        html += '</div>';
        html += '<p style="margin-top:8px;font-size:13px;">五行最旺：<strong>' + pro.strongestElement + '</strong> | 五行最弱：<strong>' + pro.weakestElement + '</strong></p>';
    }
    html += '</div>';
    
    // 深度分析：五行补救方法
    html += '<div class="conclusion-advice" style="border-left-color:var(--accent-color);background:rgba(236,72,153,0.06);">';
    html += '<h4 style="color:var(--accent-color);">🔮 五行补救方法</h4>';
    if (pro.remedy) {
        const r = pro.remedy;
        html += '<p>宜补<strong>' + pro.weakestElement + '</strong>气以平衡命局：</p>';
        if (r.colors && r.colors.length > 0) html += '<p>推荐颜色：' + r.colors.join('、') + '</p>';
        if (r.direction) html += '<p>有利方位：' + r.direction + '</p>';
        if (r.materials && r.materials.length > 0) html += '<p>推荐饰品：' + r.materials.join('、') + '</p>';
        if (r.diet) html += '<p>推荐饮食：' + r.diet + '</p>';
        if (r.industries && r.industries.length > 0) html += '<p>有利行业：' + r.industries.slice(0,3).join('、') + '</p>';
    }
    if (pro.restrainRemedy) {
        html += '<p style="color:#ef4444;">五行过旺' + pro.strongestElement + '，需适当泄耗</p>';
        if (pro.restrainRemedy.colors && pro.restrainRemedy.colors.length > 0) {
            html += '<p style="color:#ef4444;">忌用颜色：' + pro.restrainRemedy.colors.join('、') + '</p>';
        }
        if (pro.restrainRemedy.direction) {
            html += '<p style="color:#ef4444;">方位禁忌：' + pro.restrainRemedy.direction + '</p>';
        }
    }
    html += '</div>';
    
    // 深度分析：流年运势概览
    if (pro.ageForecast && pro.ageForecast.length > 0) {
        html += '<div class="conclusion-section">';
        html += '<h4>📅 流年运势概览</h4>';
        html += '<div class="conclusion-direction">';
        pro.ageForecast.forEach(af => {
            html += '<div class="direction-card">';
            html += '<div class="label">第' + af.decade + '步大运（' + af.ageRange + '岁）</div>';
            html += '<div class="value" style="font-size:13px;">' + af.description + '</div>';
            html += '</div>';
        });
        html += '</div>';
        html += '</div>';
    }
    
    // 深度分析：格局分析
    if (pro.patterns && pro.patterns.length > 0) {
        html += '<div class="conclusion-section">';
        html += '<h4>⭐ 命盘格局</h4>';
        html += '<ul>';
        pro.patterns.forEach(p => {
            html += '<li><strong>' + p.name + '</strong>：' + p.description + '（' + (p.level || '中格') + '）</li>';
        });
        html += '</ul>';
        html += '</div>';
    }
    
    // 深度分析免责
    html += '<div style="text-align:center;padding:16px 0 0;color:var(--text-secondary);font-size:12px;">';
    html += '<p>本分析由AI基于紫微斗数传统理论生成，仅供参考娱乐</p>';
    html += '<p>不构成任何专业建议，如有需要请咨询专业人士</p>';
    html += '</div>';
    
    return html;
}

/**
 * 渲染双层命理总结（大众版 + 深度分析）
 * 数据结构来自 conclusion.js:
 *   public: { starName, fecString, fecElement, career:{summary,detail,industries},
 *             wealth:{summary,detail,advice}, love:{summary,detail,advice},
 *             health:{summary,detail,advice}, direction(str), luckyColor, luckyNumbers,
 *             patterns, remedies([]), elementCount }
 *   professional: { soulStem, soulBranch, nayin, fecString, fecNumber, starName,
 *                   starWuxing, huaQi, starDescription, siHua, combineElement,
 *                   elementAnalysis([{element,count,percentage,organ,season,direction}]),
 *                   weakestElement, strongestElement, remedy({}), restrainRemedy({}),
 *                   ageForecast([{ageRange,decade,description,level}]),
 *                   patterns, professionalAdvice([]) }
 */
function renderFullConclusion(data) {
    const section = document.getElementById('conclusionSection');
    if (!section) return;

    const pub = data.public;
    const pro = data.professional;
    const FED = window.FiveElementsData || {};
    const fecCorr = FED.wuxingCorrespondence ? FED.wuxingCorrespondence[pub.fecElement] || {} : {};
    const lucky = pub.luckyItems || {};

    section.innerHTML = `
        <div class="conclusion-panel" id="conclusionPanel">
            <div class="conclusion-header">
                <h3>命理总结</h3>
                <p>命宫主星：${pub.starName} | ${pub.fecString} | 五行属${pub.fecElement}</p>
            </div>

            <!-- 性格总论 -->
            <div class="conclusion-section conclusion-personality">
                <h4>👤 性格总论</h4>
                <p>${pub.personality || ''}</p>
            </div>

            <!-- 大众版：事业 -->
            <div class="conclusion-section">
                <h4>💼 事业运势</h4>
                <p class="conclusion-summary">${pub.career.summary}</p>
                <p>${pub.career.detail}</p>
                ${pub.career.strengths ? '<p style="font-size:13px;margin-top:8px;"><span style="color:var(--accent-color);">优势：</span>' + pub.career.strengths + '</p>' : ''}
                ${pub.career.weaknesses ? '<p style="font-size:13px;"><span style="color:#ef4444;">需注意：</span>' + pub.career.weaknesses + '</p>' : ''}
                ${pub.career.phases ? '<p style="font-size:13px;margin-top:8px;color:var(--text-secondary);">事业周期：' + pub.career.phases + '</p>' : ''}
            </div>

            <!-- 大众版：财运 -->
            <div class="conclusion-section">
                <h4>💰 财运分析</h4>
                <p class="conclusion-summary">${pub.wealth.summary}</p>
                <p>${pub.wealth.detail}</p>
                ${pub.wealth.peakPeriod ? '<p style="font-size:13px;margin-top:8px;color:var(--text-secondary);">财运周期：' + pub.wealth.peakPeriod + '</p>' : ''}
                <p style="color:var(--accent-color);font-size:13px;margin-top:6px;">建议：${pub.wealth.advice}</p>
            </div>

            <!-- 大众版：情感 -->
            <div class="conclusion-section">
                <h4>💕 情感姻缘</h4>
                <p class="conclusion-summary">${pub.love.summary}</p>
                <p>${pub.love.detail}</p>
                ${pub.love.idealPartner ? '<p style="font-size:13px;margin-top:8px;"><span style="color:var(--accent-color);">理想伴侣：</span>' + pub.love.idealPartner + '</p>' : ''}
                <p style="color:var(--accent-color);font-size:13px;margin-top:6px;">建议：${pub.love.advice}</p>
            </div>

            <!-- 大众版：健康 -->
            <div class="conclusion-section">
                <h4>🏥 健康提醒</h4>
                <p class="conclusion-summary">${pub.health.summary}</p>
                <p>${pub.health.detail}</p>
                ${pub.health.vulnerableOrgans ? '<p style="font-size:13px;margin-top:8px;"><span style="color:#ef4444;">重点关注：</span>' + pub.health.vulnerableOrgans + '</p>' : ''}
                ${pub.health.seasonalWarning ? '<p style="font-size:13px;"><span style="color:var(--text-secondary);">季节提醒：</span>' + pub.health.seasonalWarning + '</p>' : ''}
                <p style="color:var(--accent-color);font-size:13px;margin-top:6px;">建议：${pub.health.advice}</p>
            </div>

            <!-- 趋吉避凶建议 -->
            <div class="conclusion-advice">
                <h4>✨ 趋吉避凶建议</h4>
                <ul>
                    ${(pub.remedies || []).map(item => '<li>' + item + '</li>').join('')}
                </ul>
            </div>

            <!-- 适合行业 -->
            <div class="conclusion-section">
                <h4>🏗️ 适合行业</h4>
                <div class="conclusion-career-grid">
                    ${(pub.industries || []).map(ind => '<div class="career-tag">' + ind + '</div>').join('')}
                </div>
            </div>

            <!-- 有利方位与五行 -->
            <div class="conclusion-section">
                <h4>🧭 五行与方位</h4>
                <div class="conclusion-direction">
                    <div class="direction-card">
                        <div class="label">五行属性</div>
                        <div class="value">${pub.fecElement || '土'}</div>
                    </div>
                    <div class="direction-card">
                        <div class="label">有利方位</div>
                        <div class="value">${lucky.direction || fecCorr.direction || pub.direction || '中央'}</div>
                    </div>
                    <div class="direction-card">
                        <div class="label">幸运颜色</div>
                        <div class="value" style="font-size:14px;">${lucky.color || (Array.isArray(fecCorr.color) ? fecCorr.color.join('、') : (pub.luckyColor || '黄、棕'))}</div>
                    </div>
                    <div class="direction-card">
                        <div class="label">幸运数字</div>
                        <div class="value">${Array.isArray(lucky.numbers) ? lucky.numbers.join('、') : (Array.isArray(pub.luckyNumbers) ? pub.luckyNumbers.join('、') : (fecCorr.numbers || [5,10]).join('、'))}</div>
                    </div>
                    <div class="direction-card">
                        <div class="label">有利季节</div>
                        <div class="value" style="font-size:14px;">${lucky.season || '四季均衡'}</div>
                    </div>
                </div>
            </div>

            <!-- 注意事项 -->
            <div class="conclusion-notice">
                <h4>⚠️ 注意事项</h4>
                <ul>
                    <li>以上分析基于紫微斗数传统理论，仅供参考娱乐，不构成任何人生决策依据</li>
                    <li>命理分析展示的是趋势倾向，不是绝对定数，后天的努力和选择同样重要</li>
                    <li>遇到流年不利时，低调做人、踏实做事是最好的化解方式</li>
                    <li>如需重大决策建议，请咨询专业人士</li>
                </ul>
            </div>

            <!-- 分割线 -->
            <div class="conclusion-divider">
                <span>以下为深度分析</span>
            </div>

            <!-- 深度分析（免费开放） -->
            <div class="conclusion-professional" id="proContent">
                <div id="proContentInner">
                    ${renderProfessionalContent(pro, pub)}
                </div>
            </div>
        </div>
    `;
}

/**
 * 地支名称到网格位置的映射（传统方形命盘 4x4）
 * 网格行从上到下，列从左到右
 * 传统方位：上方=南（午），下方=北（子），左=东（卯），右=西（酉）
 * 
 * 布局：
 *   巳(4)  午(5)  未(6)  申(7)
 *   辰(3)  [中心] [中心]  酉(8)
 *   卯(2)  [中心] [中心]  戌(9)
 *   寅(1)  丑(0)  子(11) 亥(10)
 * 
 * 注意：iztro palaces 按「命宫、兄弟、夫妻...」顺序，不是按地支顺序
 * 每个palace有earthlyBranch属性表示所在宫位的地支
 * 需要通过earthlyBranch映射到正确的网格位置
 */
const EARTHLY_BRANCH_GRID = {
    '寅': { row: 4, col: 1 },  // 左下角
    '卯': { row: 3, col: 1 },  // 左侧
    '辰': { row: 2, col: 1 },  // 左侧
    '巳': { row: 1, col: 1 },  // 左上角
    '午': { row: 1, col: 2 },  // 顶部
    '未': { row: 1, col: 3 },  // 顶部
    '申': { row: 1, col: 4 },  // 右上角
    '酉': { row: 2, col: 4 },  // 右侧
    '戌': { row: 3, col: 4 },  // 右侧
    '亥': { row: 4, col: 4 },  // 右下角
    '子': { row: 4, col: 3 },  // 底部
    '丑': { row: 4, col: 2 },  // 底部
};

// iztro英文宫位名到中文的映射
const PALACE_NAME_MAP = {
    'soulPalace': '命宫',
    'siblingsPalace': '兄弟',
    'spousePalace': '夫妻',
    'childrenPalace': '子女',
    'wealthPalace': '财帛',
    'healthPalace': '疾厄',
    'surfacePalace': '迁移',
    'travelPalace': '迁移',
    'friendsPalace': '交友',
    'servantsPalace': '仆役',
    'careerPalace': '官禄',
    'propertyPalace': '田宅',
    'spiritPalace': '福德',
    'parentsPalace': '父母',
};

/**
 * 渲染命盘网格 - 传统方形十二宫布局
 */
function renderChartGrid(astrolabe) {
    const gridContainer = document.getElementById('chartGrid');
    gridContainer.innerHTML = '';

    let palaceArray = [];
    if (Array.isArray(astrolabe.palaces)) {
        palaceArray = astrolabe.palaces;
    } else if (typeof astrolabe.palace === 'function') {
        for (let i = 0; i < 12; i++) {
            try {
                const p = astrolabe.palace(i);
                if (p) palaceArray.push(p);
            } catch (e) {
                console.warn('获取宫位', i, '失败:', e);
            }
        }
    }

    // 为4x4网格创建16个格子
    // 先初始化16个空位
    const gridCells = new Array(16).fill(null);

    // 将宫位放到正确的网格位置
    palaceArray.forEach(palace => {
        if (!palace) return;
        const branch = palace.earthlyBranch;
        if (branch && EARTHLY_BRANCH_GRID[branch]) {
            const pos = EARTHLY_BRANCH_GRID[branch];
            const index = (pos.row - 1) * 4 + (pos.col - 1);
            gridCells[index] = palace;
        } else {
            // 没有地支信息时，按palace索引直接映射
            // iztro palaces按宫位名排序：命宫=寅位开始
            // 如果earthlyBranch缺失，用宫位索引推算
            const idx = palaceArray.indexOf(palace);
            const branches = ['寅','卯','辰','巳','午','未','申','酉','戌','亥','子','丑'];
            const fallbackBranch = branches[idx] || '';
            if (EARTHLY_BRANCH_GRID[fallbackBranch]) {
                const pos = EARTHLY_BRANCH_GRID[fallbackBranch];
                const cellIdx = (pos.row - 1) * 4 + (pos.col - 1);
                gridCells[cellIdx] = palace;
            }
        }
    });

    // 渲染16个格子
    gridCells.forEach((palace, index) => {
        const row = Math.floor(index / 4);
        const col = index % 4;
        const isCenter = (row === 1 || row === 2) && (col === 1 || col === 2);

        if (isCenter) {
            // 中间区域：只创建一次（左上角的中心格）
            if (row === 1 && col === 1) {
                const centerEl = createCenterCell(astrolabe);
                centerEl.style.gridRow = '2 / 4';
                centerEl.style.gridColumn = '2 / 4';
                gridContainer.appendChild(centerEl);
            }
            // 其他中心格跳过（已被合并）
        } else if (palace) {
            const palaceCard = createPalaceCard(palace);
            gridContainer.appendChild(palaceCard);
        } else {
            // 空宫位（不应该出现，但兜底）
            const empty = document.createElement('div');
            empty.className = 'palace palace-empty';
            gridContainer.appendChild(empty);
        }
    });
}

/**
 * 创建命盘中心区域（显示核心信息）
 */
function createCenterCell(astrolabe) {
    const center = document.createElement('div');
    center.className = 'chart-center';

    const zodiac = astrolabe.zodiac || '';
    const fiveElements = astrolabe.fiveElementsClass || '';
    const chineseDate = astrolabe.chineseDate || '';
    const gender = currentBirthData ? currentBirthData.gender : '';
    const lunarDate = astrolabe.lunarDate || '';

    center.innerHTML = `
        <div class="center-title">紫微斗数命盘</div>
        <div class="center-info">
            <div class="center-row center-zodiac">${zodiac ? zodiac + '年生' : ''}</div>
            <div class="center-row center-element">${fiveElements || ''}</div>
            <div class="center-row center-ganzhi">${chineseDate || ''}</div>
            <div class="center-row center-lunar">${lunarDate || ''}</div>
            <div class="center-row center-gender">${gender || ''}</div>
        </div>
    `;

    return center;
}

/**
 * 创建宫位卡片 - 修复Bug3: 用palace.name, Bug4: 无palace.content时用解读
 */
function createPalaceCard(palace) {
    const card = document.createElement('div');
    card.className = 'palace';

    // 宫位头部
    const header = document.createElement('div');
    header.className = 'palace-header';

    const name = document.createElement('div');
    name.className = 'palace-name';
    name.textContent = getPalaceName(palace);  // Bug3修复: 用.name

    const branch = document.createElement('div');
    branch.className = 'palace-branch';
    branch.textContent = palace.heavenlyStem
        ? palace.heavenlyStem + palace.earthlyBranch
        : (palace.earthlyBranch || '');

    header.appendChild(name);
    header.appendChild(branch);

    // 星曜列表
    const starsContainer = document.createElement('div');
    starsContainer.className = 'palace-stars';

    // 主星 - 带化标记
    const majorStarsArray = palace.majorStars || [];
    if (Array.isArray(majorStarsArray) && majorStarsArray.length > 0) {
        majorStarsArray.forEach(star => {
            const starTag = document.createElement('span');
            starTag.className = 'star-tag major';
            const sName = getStarName(star);
            const mutagen = star.mutagen ? `[${star.mutagen}]` : '';
            starTag.textContent = sName + mutagen;
            if (sName) {
                starsContainer.appendChild(starTag);
            }
        });
    }

    // 辅星
    const minorStarsArray = palace.minorStars || [];
    if (Array.isArray(minorStarsArray) && minorStarsArray.length > 0) {
        minorStarsArray.forEach(star => {
            const starTag = document.createElement('span');
            starTag.className = 'star-tag';
            starTag.textContent = getStarName(star);
            if (starTag.textContent) {
                starsContainer.appendChild(starTag);
            }
        });
    }

    // 杂曜
    const adjectiveStarsArray = palace.adjectiveStars || [];
    if (Array.isArray(adjectiveStarsArray) && adjectiveStarsArray.length > 0) {
        adjectiveStarsArray.forEach(star => {
            const starTag = document.createElement('span');
            starTag.className = 'star-tag lucky';
            starTag.textContent = getStarName(star);
            if (starTag.textContent) {
                starsContainer.appendChild(starTag);
            }
        });
    }

    // 宫位描述 - Bug4修复: 无content时用默认解读
    const description = document.createElement('div');
    description.className = 'palace-description';
    const palaceName = getPalaceName(palace);
    description.textContent = getDefaultPalaceInterpretation(palaceName);

    // 组装卡片
    card.appendChild(header);
    card.appendChild(starsContainer);
    card.appendChild(description);

    // 添加点击事件
    card.addEventListener('click', () => showPalaceDetail(palace));

    return card;
}

/**
 * 渲染主星列表 - 修复Bug2: 从宫位数组中收集所有主星
 */
function renderMajorStars(astrolabe) {
    const starsContainer = document.getElementById('majorStars');
    starsContainer.innerHTML = '';

    const allStars = [];

    // 从所有宫位收集主星
    let palaceArray = [];
    if (Array.isArray(astrolabe.palaces)) {
        palaceArray = astrolabe.palaces;
    } else if (typeof astrolabe.palace === 'function') {
        for (let i = 0; i < 12; i++) {
            try {
                const p = astrolabe.palace(i);
                if (p) palaceArray.push(p);
            } catch (e) { /* skip */ }
        }
    }

    palaceArray.forEach(palace => {
        if (!palace) return;

        // 只收集主星
        const majorStars = palace.majorStars || [];
        majorStars.forEach(star => {
            if (!star || !star.name) return;
            allStars.push({
                name: star.name,
                palace: getPalaceName(palace),
                brightness: star.brightness || '',
                mutagen: star.mutagen || '',
                type: star.type || 'major'
            });
        });
    });

    // 按星曜名称排序
    allStars.sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'));

    // 创建星曜卡片
    allStars.forEach(star => {
        const card = createStarCard(star);
        starsContainer.appendChild(card);
    });

    if (allStars.length === 0) {
        const emptyMsg = document.createElement('p');
        emptyMsg.className = 'text-secondary';
        emptyMsg.textContent = '暂无星曜数据';
        starsContainer.appendChild(emptyMsg);
    }
}

/**
 * 获取星曜亮度条配置
 */
function getBrightnessBarMeta(brightness) {
    const normalized = String(brightness || '').trim();
    const brightnessBarMap = {
        '庙': { ratio: 100, color: '#22c55e' },
        '旺': { ratio: 80, color: '#3b82f6' },
        '得': { ratio: 60, color: '#a855f7' },
        '利': { ratio: 40, color: '#f59e0b' },
        '平': { ratio: 20, color: '#6b7280' },
        '陷': { ratio: 10, color: '#ef4444' },
        '不': { ratio: 10, color: '#ef4444' }
    };
    return brightnessBarMap[normalized] || { ratio: 0, color: '#475569' };
}

/**
 * 创建星曜卡片 - 修复Bug7: 定义brightnessMap
 */
function createStarCard(star) {
    const card = document.createElement('div');
    card.className = 'star-card';

    const nameEl = document.createElement('div');
    nameEl.className = 'star-name';
    nameEl.textContent = star.name;

    if (star.mutagen) {
        const mutagenTag = document.createElement('span');
        mutagenTag.className = 'star-mutagen';
        mutagenTag.textContent = `[${star.mutagen}]`;
        nameEl.appendChild(mutagenTag);
    }

    const info = document.createElement('div');
    info.className = 'star-info';

    const palace = document.createElement('div');
    palace.className = 'star-palace';
    palace.textContent = star.palace;

    const brightness = document.createElement('div');
    brightness.className = `star-brightness ${brightnessMap[star.brightness] || 'unknown'}`;
    brightness.textContent = star.brightness || '--';

    const brightnessBar = document.createElement('div');
    brightnessBar.className = 'star-brightness-bar';

    const brightnessFill = document.createElement('span');
    brightnessFill.className = 'star-brightness-bar-fill';

    const brightnessMeta = getBrightnessBarMeta(star.brightness);
    brightnessFill.style.width = `${brightnessMeta.ratio}%`;
    brightnessFill.style.backgroundColor = brightnessMeta.color;
    brightnessBar.appendChild(brightnessFill);

    info.appendChild(palace);
    info.appendChild(brightness);
    info.appendChild(brightnessBar);

    card.appendChild(nameEl);
    card.appendChild(info);

    return card;
}

/**
 * 显示宫位详情模态框 - 修复Bug3: 用palace.name
 */
function showPalaceDetail(palace) {
    console.log('查看宫位详情:', palace);

    // 关闭已存在的模态框
    const existingModal = document.querySelector('.modal');
    if (existingModal) existingModal.remove();

    const palaceName = getPalaceName(palace);
    const ganzhi = palace.heavenlyStem
        ? palace.heavenlyStem + palace.earthlyBranch
        : (palace.earthlyBranch || '');

    // 收集所有星曜信息
    const majorHtml = (palace.majorStars || []).map(star => {
        const n = getStarName(star);
        const m = star.mutagen ? ` [${star.mutagen}]` : '';
        const b = star.brightness ? ` (${star.brightness})` : '';
        return n ? `<span class="star-tag major">${n}${m}${b}</span>` : '';
    }).join('') || '<span class="text-muted">无主星</span>';

    const minorHtml = (palace.minorStars || []).map(star => {
        const n = getStarName(star);
        return n ? `<span class="star-tag">${n}</span>` : '';
    }).join('');

    const adjHtml = (palace.adjectiveStars || []).map(star => {
        const n = getStarName(star);
        return n ? `<span class="star-tag lucky">${n}</span>` : '';
    }).join('');

    const modal = document.createElement('div');
    modal.className = 'modal palace-detail-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <div class="palace-title">
                    <h2>${palaceName}</h2>
                    <span class="palace-branch">${ganzhi}</span>
                    ${palace.isBodyPalace ? '<span class="body-palace-badge">身宫</span>' : ''}
                </div>
                <button class="close-btn" onclick="this.closest('.modal').remove()">×</button>
            </div>
            <div class="modal-body">
                <div class="palace-stars-section">
                    <h3>星曜分布</h3>
                    <div class="stars-row">${majorHtml}</div>
                    ${minorHtml ? `<div class="stars-row">${minorHtml}</div>` : ''}
                    ${adjHtml ? `<div class="stars-row">${adjHtml}</div>` : ''}
                </div>
                <div class="palace-interpretation">
                    <h3>宫位解读</h3>
                    <p>${getDefaultPalaceInterpretation(palaceName)}</p>
                </div>
                ${palace.decadal ? `
                <div class="palace-decadal">
                    <h3>大运信息</h3>
                    <p>大运宫位: ${palace.decadal.heavenlyStem || ''}${palace.decadal.earthlyBranch || ''}</p>
                </div>
                ` : ''}
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    attachModalCleanup(modal);
}

/**
 * 生成综合结论 - 修复Bug3: 用palace.name
 */
function generateConclusion(astrolabe, birthData) {
    // 优先使用 conclusion.js 中的增强版分析
    if (typeof generateFullConclusion === 'function') {
        try {
            const result = generateFullConclusion(astrolabe, birthData);
            if (result && result.public && result.professional) {
                return result; // 新版双层结论，renderConclusion会自动识别
            }
        } catch (e) {
            console.warn('增强版命理总结生成失败，回退到基础版', e);
        }
    }

    // 回退：基础版结论（兼容旧逻辑）
    const conclusion = {
        personality: '',
        career: '',
        wealth: '',
        relationships: '',
        health: '',
        suggestions: []
    };

    let palaceArray = [];
    if (Array.isArray(astrolabe.palaces)) {
        palaceArray = astrolabe.palaces;
    } else if (typeof astrolabe.palace === 'function') {
        for (let i = 0; i < 12; i++) {
            try {
                const p = astrolabe.palace(i);
                if (p) palaceArray.push(p);
            } catch (e) { /* skip */ }
        }
    }

    palaceArray.forEach(palace => {
        if (!palace) return;
        const majorStars = palace.majorStars || [];
        const palaceName = getPalaceName(palace);
        const starNames = majorStars.map(s => getStarName(s)).filter(n => n).join('、');
        
        if (palaceName === '命宫' && majorStars.length > 0) {
            conclusion.personality = `命宫坐${starNames}，性格${majorStars.length > 1 ? '复合多元' : '鲜明突出'}，具有独特的人格魅力。`;
        }
        if (palaceName === '官禄' && majorStars.length > 0) {
            conclusion.career = `官禄宫坐${starNames}，事业方面${majorStars.length > 1 ? '具有多方面才能' : '专注而深入'}。`;
        }
        if (palaceName === '财帛' && majorStars.length > 0) {
            conclusion.wealth = `财帛宫坐${starNames}，财运方面有其独特之处。`;
        }
        if (palaceName === '夫妻' && majorStars.length > 0) {
            conclusion.relationships = `夫妻宫坐${starNames}，感情方面值得深入分析。`;
        }
        if (palaceName === '疾厄' && majorStars.length > 0) {
            conclusion.health = `疾厄宫坐${starNames}，需要关注相关健康方面。`;
        }
    });

    if (conclusion.suggestions.length === 0) {
        conclusion.suggestions = [
            '命盘仅供参考，命运掌握在自己手中',
            '建议结合实际情况理性分析',
            '可以关注大运流年的运势变化'
        ];
    }

    return conclusion;
}

/**
 * 宫位默认解读
 */
function getDefaultPalaceInterpretation(palaceName) {
    const interpretations = {
        '命宫': '命宫代表一个人的先天禀赋、性格特质和人生格局，是整个命盘的核心。命宫的星曜组合决定了个人的基本性格和人生走向。',
        '兄弟': '兄弟宫主掌兄弟姐妹关系、朋友缘分以及人际交往能力，反映与同辈之间的相处模式和助力情况。',
        '夫妻': '夫妻宫主管婚姻感情、配偶特质和婚姻状况，显示婚姻的幸福程度、配偶的性格特征及夫妻关系。',
        '子女': '子女宫代表子女的缘分、数量和关系，显示与子女的感情、子女的发展以及生育情况。',
        '财帛': '财帛宫主财运、理财能力和财富积累方式，反映赚钱能力、理财观念和财富来源。',
        '疾厄': '疾厄宫主健康状况、体质强弱和易患疾病，显示身体各部位的健康状况和潜在健康风险。',
        '迁移': '迁移宫主管外出、旅行、人际关系及社会活动能力，反映在外发展的机遇和人际关系状况。',
        '交友': '交友宫代表朋友、部属和社交圈子，显示人际关系网络、朋友助力和社交能力。',
        '官禄': '官禄宫主事业发展、职业选择和工作成就，反映事业运、职位升迁和工作表现。',
        '田宅': '田宅宫主掌不动产、家庭环境和家居运势，显示房产状况、家庭氛围和祖业继承情况。',
        '福德': '福德宫主管精神享受、内心世界和福报，反映个人的幸福感、精神修养和内心满足程度。',
        '父母': '父母宫代表父母关系、长辈助力和家庭教育，显示与父母的感情、长辈的影响和家庭背景。',
        // 英文宫位名兼容（iztro默认用英文名）
        'soulPalace': '命宫代表一个人的先天禀赋、性格特质和人生格局，是整个命盘的核心。',
        'parentsPalace': '父母宫代表父母关系、长辈助力和家庭教育。',
        'spiritPalace': '福德宫主管精神享受、内心世界和福报。',
        'propertyPalace': '田宅宫主掌不动产、家庭环境和家居运势。',
        'careerPalace': '官禄宫主事业发展、职业选择和工作成就。',
        'friendsPalace': '交友宫代表朋友、部属和社交圈子。',
        'surfacePalace': '迁移宫主管外出、旅行、人际关系及社会活动能力。',
        'healthPalace': '疾厄宫主健康状况、体质强弱和易患疾病。',
        'wealthPalace': '财帛宫主财运、理财能力和财富积累方式。',
        'childrenPalace': '子女宫代表子女的缘分、数量和关系。',
        'spousePalace': '夫妻宫主管婚姻感情、配偶特质和婚姻状况。',
        'siblingsPalace': '兄弟宫主掌兄弟姐妹关系、朋友缘分以及人际交往能力。'
    };
    return interpretations[palaceName] || '暂无详细解读';
}


// ============================================================
// UI_NEW: 视觉深化功能函数
// ============================================================

/**
 * 初始化返回顶部按钮
 */
function initScrollToTop() {
    // 如果已存在，不重复创建
    if (document.getElementById('scrollTopBtn')) return;

    const btn = document.createElement('button');
    btn.id = 'scrollTopBtn';
    btn.className = 'scroll-top-btn';
    btn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    btn.setAttribute('aria-label', '返回顶部');
    btn.onclick = function() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    document.body.appendChild(btn);

    // 监听滚动显示/隐藏
    var ticking = false;
    window.addEventListener('scroll', function() {
        if (!ticking) {
            window.requestAnimationFrame(function() {
                if (window.scrollY > 400) {
                    btn.classList.add('visible');
                } else {
                    btn.classList.remove('visible');
                }
                ticking = false;
            });
            ticking = true;
        }
    });
}

/**
 * 初始化section徽章（壹·命盘、贰·主星等）
 */
function initSectionBadges() {
    var sections = [
        { id: 'chartGrid', badge: '壹', title: '命盘' },
        { id: 'majorStars', badge: '贰', title: '主星' },
        { id: 'conclusionSection', badge: '叁', title: '结论' },
    ];

    // 找父级容器给标题加徽章
    sections.forEach(function(s) {
        var el = document.getElementById(s.id);
        if (!el) return;

        // 找最近的容器标题
        var parent = el.closest('.info-card, .chart-container, .stars-section, #horoscopePanel, .conclusion-section');
        if (!parent) parent = el.parentElement;

        var heading = parent.querySelector('h2');
        if (heading && !heading.querySelector('.section-badge')) {
            var badge = document.createElement('span');
            badge.className = 'section-badge';
            badge.textContent = s.badge + ' · ' + s.title;
            heading.insertBefore(badge, heading.firstChild);
            heading.insertBefore(document.createTextNode(' '), null);
        }
    });
}

/**
 * 初始化结果区分隔线
 */
function initResultSectionDividers() {
    var result = document.getElementById('result');
    if (!result) return;

    // 先清理旧的分隔线，避免重复渲染
    result.querySelectorAll('.section-divider').forEach(function(divider) {
        divider.remove();
    });

    var sections = Array.prototype.filter.call(result.children, function(el) {
        return el.matches && el.matches('.info-card, .chart-container, .stars-section, #horoscopePanel, #conclusionSection');
    });

    for (var i = 0; i < sections.length - 1; i++) {
        var divider = document.createElement('div');
        divider.className = 'section-divider';
        divider.innerHTML = '<span class="divider-diamond"></span>';
        sections[i].insertAdjacentElement('afterend', divider);
    }
}

/**
 * 初始化星光粒子背景
 */
function initStarParticles() {
    var result = document.getElementById('result');
    if (!result) return;

    // 清理旧粒子，避免多次计算后堆积
    result.querySelectorAll('.star-particle').forEach(function(particle) {
        particle.remove();
    });

    var width = result.clientWidth || result.offsetWidth || 0;
    var height = result.offsetHeight || result.scrollHeight || 0;
    if (!width || !height) return;

    var fragment = document.createDocumentFragment();

    for (var i = 0; i < 12; i++) {
        var particle = document.createElement('span');
        particle.className = 'star-particle';
        particle.setAttribute('aria-hidden', 'true');
        particle.style.left = Math.max(0, Math.random() * (width - 3)) + 'px';
        particle.style.top = Math.max(0, Math.random() * (height - 3)) + 'px';
        particle.style.animationDelay = (Math.random() * 5).toFixed(2) + 's';
        fragment.appendChild(particle);
    }

    result.insertBefore(fragment, result.firstChild);
}

/**
 * 初始化按钮点击波纹效果
 */
function initRippleEffect() {
    document.querySelectorAll('.btn-primary, .btn-secondary, .detail-tab').forEach(function(btn) {
        // 避免重复绑定
        if (btn.dataset.rippleInit) return;
        btn.dataset.rippleInit = '1';

        btn.addEventListener('click', function(e) {
            var rect = btn.getBoundingClientRect();
            var ripple = document.createElement('span');
            ripple.className = 'ripple-effect';
            var size = Math.max(rect.width, rect.height) * 1.5;
            var x = e.clientX - rect.left - size / 2;
            var y = e.clientY - rect.top - size / 2;
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            btn.style.position = 'relative';
            btn.style.overflow = 'hidden';
            btn.appendChild(ripple);
            setTimeout(function() {
                ripple.remove();
            }, 600);
        });
    });
}
