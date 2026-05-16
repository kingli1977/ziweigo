// 紫微斗数应用 - 入口文件
// 职责：初始化应用、绑定事件、调度各模块
// 其他逻辑分散在：js/ui.js（渲染）、js/astro.js（排盘）、js/utils.js（工具）

// 全局状态（供 onclick 属性访问）
let currentAstrolabe = null;
let currentBirthData = null;

// 等待DOM和所有资源加载完成
window.addEventListener('load', function() {
    initializeApp();
});

/**
 * 应用初始化
 */
function initializeApp() {
    console.log('Initializing app...');
    console.log('iztro available:', typeof iztro);

    if (typeof iztro === 'undefined') {
        showError('iztro库加载失败，请检查网络连接');
        showLoading(false);
        return;
    }

    if (typeof iztro.astro === 'undefined') {
        showError('iztro API不可用');
        showLoading(false);
        return;
    }

    console.log('iztro.astro keys:', Object.keys(iztro.astro));

    // 设置默认日期为本地今天，避免 UTC 跨日偏移
    const today = getLocalDateString();
    document.getElementById('birthDate').value = today;
    document.getElementById('birthDate').max = today;

    // 绑定按钮事件
    document.getElementById('calculateBtn').addEventListener('click', calculateChart);
    console.log('应用初始化完成');
}

/**
 * 计算命盘 - 入口调度函数
 */
function calculateChart() {
    const birthDate = document.getElementById('birthDate').value;
    const birthHour = parseInt(document.getElementById('birthHour').value, 10);
    const gender = document.getElementById('gender').value;

    if (!birthDate) {
        showError('请选择出生日期');
        return;
    }

    showLoading(true);

    setTimeout(() => {
        try {
            const astrolabe = iztro.astro.astrolabeBySolarDate(birthDate, birthHour, gender, true);

            if (!astrolabe) {
                throw new Error('排盘计算失败');
            }

            // 委托给 ui.js 的渲染函数
            renderResult(astrolabe, birthDate, birthHour, gender);
            showLoading(false);

        } catch (error) {
            console.error('计算错误:', error);
            showError('排盘计算失败: ' + error.message);
            showLoading(false);
        }
    }, 100);
}

// getLunarInfo 已移至 utils.js（农历工具库）
