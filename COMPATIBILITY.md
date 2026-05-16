# 浏览器兼容性检查清单

> 最后更新: 2026-05-11

## 支持的浏览器

| 浏览器 | 最低版本 | 状态 | 备注 |
|--------|----------|------|------|
| Chrome | 80+ | 完全支持 | 主要测试目标 |
| Firefox | 78+ | 完全支持 | - |
| Safari | 14+ | 完全支持 | iOS/macOS |
| Edge | 80+ | 完全支持 | Chromium内核 |
| iOS Safari | 14+ | 完全支持 | 响应式布局 |
| Android Chrome | 80+ | 完全支持 | 响应式布局 |

## CSS特性兼容性

| 特性 | 用途 | 降级方案 |
|------|------|---------|
| CSS Grid | 命盘4x4方形布局 | Flexbox回退（移动端） |
| CSS Variables | 主题切换（深色/浅色） | 固定颜色值 |
| aspect-ratio | 命盘正方形比例 | padding-top hack |
| prefers-color-scheme | 系统主题自动检测 | 手动切换按钮 |
| backdrop-filter | 模糊效果 | 纯色半透明背景 |

## JavaScript特性兼容性

| 特性 | 用途 | 降级方案 |
|------|------|---------|
| ES6 const/let | 全局使用 | 不支持IE11 |
| Template literals | HTML模板拼接 | 不支持IE11 |
| class | Toast组件 | 不支持IE11 |
| Array.forEach | 数据遍历 | 不支持IE11 |
| localStorage | 历史记录存储 | 功能不可用提示 |
| html2canvas | 导出图片 | CDN加载，需网络 |

## 外部依赖

| 库 | 版本 | 加载方式 | 离线可用 |
|----|------|---------|---------|
| iztro | latest | 本地(iztro.min.js) | 是 |
| html2canvas | 1.4.1 | CDN(unpkg) | 否 |
| Font Awesome | 6.5.1 | CDN(cdnjs) | 否（图标不显示） |
| Noto Serif SC | - | CDN(Google Fonts) | 否（回退到系统字体） |
| Ma Shan Zheng | - | CDN(Google Fonts) | 否（回退到系统字体） |

## 已知问题

1. **html2canvas离线不可用** - 导出图片功能需要网络连接加载CDN
2. **Font Awesome离线不可用** - 图标不显示，不影响功能
3. **CSS Grid在极老浏览器不支持** - IE11完全不支持，建议提示用户升级
4. **农历转换精度有限** - utils.js农历数据覆盖2000-2050年，超出范围可能不准确（优先使用iztro提供的农历数据）
5. **横屏小屏设备** - 320px以下极小屏幕保持4x4布局但宫位卡片会非常紧凑

## 测试要点

- [ ] Chrome桌面版 - 排盘、大运流年、导出、历史记录
- [ ] Safari桌面版 - 排盘、模态框动画、深色模式
- [ ] iPhone Safari - 触摸交互、滚动、响应式布局
- [ ] Android Chrome - 同上
- [ ] 深色模式切换 - 系统偏好自动检测 + 手动切换
- [ ] 边界日期 - 闰月、子时跨日、闰年2月29日
- [ ] 离线模式 - 仅iztro可用，CDN资源不可用时的降级体验
