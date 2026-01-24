# 数学函数图形计算器 v3.0

## 路由说明

该计算器已集成到 Next.js 项目中，作为独立路由，不会干扰其他页面。

**访问路径**: `/calculator`

**完整 URL**: `http://localhost:3000/calculator`

## 文件结构

```
web/app/calculator/
├── page.tsx           # 主页面组件
├── layout.tsx         # 局部布局（加载外部依赖）
├── calculator.css     # 样式文件
└── README.md          # 本说明文档

web/public/calculator/
└── calculator.js      # 核心逻辑脚本
```

## 技术特点

### 独立性设计
- ✅ 使用独立的 `layout.tsx` 加载计算器专用依赖（Chart.js、MathJax、Hammer.js、Font Awesome）
- ✅ CSS 作用域隔离，不影响其他页面样式
- ✅ JavaScript 在组件挂载后动态加载，卸载时自动清理
- ✅ 完全遵循 Next.js 14 App Router 模式

### 外部依赖
计算器使用以下 CDN 资源：
- **Chart.js** - 图表绘制
- **chartjs-plugin-zoom** - 缩放插件
- **Hammer.js** - 触摸手势支持
- **MathJax 3** - LaTeX 公式渲染
- **Font Awesome 4.7** - 图标库

这些资源仅在 `/calculator` 路由加载，不会影响其他页面的性能。

## 功能特性

### 核心功能
- ✨ 多函数叠加绘图（最多 16 个函数）
- 🎨 16 色调色板自动分配
- 📐 实时 LaTeX 公式预览
- 🔍 交互式缩放和平移（滚轮缩放、Ctrl+拖拽平移）
- 📊 导出图表为 PNG 图片

### 数学分析工具
- 🎯 零点查找（二分法）
- 📈 导数可视化（中心差分法）
- 📝 函数历史记录
- ⚙️ 精度、坐标轴范围、线条宽度调节

### 快捷函数库
预置常用函数：
- 一次函数：y=x
- 二次函数：y=x²
- 三角函数：sin(x)、cos(x)、tan(x)
- 反比例：y=1/x
- 指数/对数：e^x、ln(x)
- 复杂多项式：x³ + 2x² - 5x + 1

### UI 特性
- 🌙 暗黑模式切换
- 🎉 Toast 通知系统
- ✅ 表达式验证（括号匹配、语法检查）
- 💫 平滑动画过渡

## 使用方法

1. 在输入框中输入函数表达式（例如：`x^2`、`sin(x)`、`e^x`）
2. 点击"添加函数"或按 Enter 键
3. 函数自动渲染到画布上
4. 使用鼠标滚轮缩放，Ctrl+拖拽平移
5. 点击"查找零点"或"显示导数"进行数学分析

## 开发说明

### 启动开发服务器
```bash
cd web
npm run dev
```

访问 `http://localhost:3000/calculator`

### 修改计算器代码
- **页面结构**: 编辑 `web/app/calculator/page.tsx`
- **样式**: 编辑 `web/app/calculator/calculator.css`
- **逻辑**: 编辑 `web/public/calculator/calculator.js`

### 注意事项
- 计算器使用 `'use client'` 标记为客户端组件
- JavaScript 使用 `useEffect` 动态加载，确保 DOM 准备就绪
- 外部依赖通过 `next/script` 的 `strategy="beforeInteractive"` 加载，确保在页面交互前准备好
- 所有全局函数（如 `insertFunc`）挂载到 `window` 对象供 JSX 调用

## 版本信息

**当前版本**: v3.0 专业版

**技术栈**:
- Next.js 14.2.0 (App Router)
- Chart.js
- MathJax 3
- React 18
- TypeScript

**构建日期**: 2026-01-10
