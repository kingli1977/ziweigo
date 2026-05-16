// 应用工具模块 - 通用工具类和函数
// 注意：使用全局函数声明（非ES6模块），因为HTML中的onclick需要访问全局作用域

/**
 * 星曜亮度映射（中文到CSS类名）
 */
const brightnessMap = {
    '庙': 'bright',
    '旺': 'strong',
    '平': 'neutral',
    '陷': 'weak',
    '利': 'good',
    '得': 'gain'
};

/**
 * 获取本地日期字符串（YYYY-MM-DD）
 * 避免使用 toISOString() 导致 UTC 跨日偏移
 */
function getLocalDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * 格式化日期
 */
function formatDate(dateString) {
    if (!dateString) return '';
    const parts = dateString.split('-');
    if (parts.length !== 3) {
        // Fallback for non-standard format
        const date = new Date(dateString);
        return `${date.getFullYear()}年${String(date.getMonth() + 1).padStart(2, '0')}月${String(date.getDate()).padStart(2, '0')}日`;
    }
    return `${parts[0]}年${parts[1].padStart(2, '0')}月${parts[2].padStart(2, '0')}日`;
}

/**
 * 获取时辰名称（带时间范围）
 */
function getHourName(hourIndex) {
    const hourNames = [
        '早子时 (00:00-01:00)',
        '丑时 (01:00-03:00)',
        '寅时 (03:00-05:00)',
        '卯时 (05:00-07:00)',
        '辰时 (07:00-09:00)',
        '巳时 (09:00-11:00)',
        '午时 (11:00-13:00)',
        '未时 (13:00-15:00)',
        '申时 (15:00-17:00)',
        '酉时 (17:00-19:00)',
        '戌时 (19:00-21:00)',
        '亥时 (21:00-23:00)',
        '晚子时 (23:00-00:00)'
    ];
    return hourNames[hourIndex] || '未知时辰';
}

/**
 * Toast 提示组件
 */
class Toast {
    static container = null;

    static init() {
        if (!Toast.container) {
            Toast.container = document.createElement('div');
            Toast.container.className = 'toast-container';
            document.body.appendChild(Toast.container);
        }
    }

    static show(message, type = 'info', duration = 3000) {
        if (!Toast.container) Toast.init();

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icon = document.createElement('span');
        icon.className = 'toast-icon';
        icon.textContent = Toast.getIcon(type);
        
        const content = document.createElement('span');
        content.className = 'toast-content';
        content.textContent = message;

        toast.appendChild(icon);
        toast.appendChild(content);
        Toast.container.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    static success(message) { this.show(message, 'success'); }
    static error(message) { this.show(message, 'error'); }
    static warning(message) { this.show(message, 'warning'); }
    static info(message) { this.show(message, 'info'); }

    static getIcon(type) {
        const icons = {
            success: '✓',
            error: '✗',
            warning: '⚠',
            info: 'ℹ'
        };
        return icons[type] || icons.info;
    }
}

/**
 * 显示/隐藏加载动画
 */
function showLoading(show) {
    const loading = document.getElementById('loading');
    if (show) {
        loading.classList.remove('hidden');
    } else {
        loading.classList.add('hidden');
    }
}

/**
 * 显示错误信息
 */
function showError(message) {
    Toast.error(message);
    console.error(message);
}

/**
 * 为弹窗绑定统一的关闭清理逻辑
 * 兼容遮罩点击、ESC 关闭，以及外部直接 remove()
 */
function attachModalCleanup(modal) {
    if (!modal) return null;

    const nativeRemove = modal.remove.bind(modal);
    let closed = false;

    const cleanup = () => {
        if (closed) return;
        closed = true;
        document.removeEventListener('keydown', escHandler);
        modal.removeEventListener('click', backdropHandler);
        nativeRemove();
    };

    const backdropHandler = (e) => {
        if (e.target === modal) {
            cleanup();
        }
    };

    const escHandler = (e) => {
        if (e.key === 'Escape') {
            cleanup();
        }
    };

    modal.addEventListener('click', backdropHandler);
    document.addEventListener('keydown', escHandler);
    modal.remove = cleanup;

    return modal;
}
