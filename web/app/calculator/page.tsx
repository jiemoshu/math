'use client';

import { useEffect } from 'react';
import './calculator.css';

export default function CalculatorPage() {
  useEffect(() => {
    // Prevent duplicate script loading
    const existingScript = document.querySelector('script[src="/calculator/calculator.js"]');
    if (existingScript) {
      return;
    }

    const script = document.createElement('script');
    script.src = '/calculator/calculator.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      // Cleanup script on unmount
      const scriptToRemove = document.querySelector('script[src="/calculator/calculator.js"]');
      if (scriptToRemove) {
        document.body.removeChild(scriptToRemove);
      }
      // Reset the loaded flag so the script can be reloaded on next mount
      (window as any).__CALCULATOR_LOADED__ = false;
    };
  }, []);

  return (
    <>
      <div className="calculator-wrapper">
        {/* 顶部导航栏 */}
        <nav className="navbar">
          <div className="navbar-left">
            <i className="fa fa-line-chart"></i>
            <h2>高级数学函数图形计算器</h2>
          </div>
          <div className="navbar-right">
            <button className="theme-toggle" id="themeToggle">
              <i className="fa fa-moon-o"></i> 切换主题
            </button>
          </div>
        </nav>

        {/* 主内容区 */}
        <div className="main-container">
          {/* 左侧功能面板 */}
          <div className="sidebar">
            <div className="panel-title">
              <i className="fa fa-cog"></i> 系统配置
            </div>

            {/* 精度调节 */}
            <div className="config-item">
              <label htmlFor="precision">采样精度：</label>
              <input type="range" id="precision" min="0.01" max="0.5" step="0.01" defaultValue="0.1" />
              <span id="precisionValue">0.1</span>
            </div>

            {/* 坐标轴范围 */}
            <div className="config-item">
              <label htmlFor="axisRange">坐标轴范围：</label>
              <select id="axisRange">
                <option value="10">±10（默认）</option>
                <option value="20">±20（宽范围）</option>
                <option value="5">±5（窄范围）</option>
                <option value="pi">±2π（三角函数专用）</option>
              </select>
            </div>

            {/* 函数样式 */}
            <div className="config-item">
              <label htmlFor="lineWidth">线条宽度：</label>
              <input type="range" id="lineWidth" min="1" max="8" step="1" defaultValue="3" />
              <span id="lineWidthValue">3px</span>
            </div>

            {/* 历史记录 */}
            <div className="panel-title mt-20">
              <i className="fa fa-history"></i> 函数历史
            </div>
            <div id="historyList" className="history-list">
              <div className="history-empty">暂无历史记录</div>
            </div>

            {/* 分析工具 */}
            <div className="panel-title mt-20">
              <i className="fa fa-calculator"></i> 数学分析工具
            </div>
            <div className="analysis-tools">
              <button className="tool-btn" id="findZerosBtn">
                <i className="fa fa-crosshairs"></i> 查找零点
              </button>
              <button className="tool-btn" id="showDerivativeBtn">
                <i className="fa fa-line-chart"></i> 显示导数
              </button>
            </div>

            {/* 快捷函数库 */}
            <div className="panel-title mt-20">
              <i className="fa fa-bookmark"></i> 快捷函数库
            </div>
            <div className="shortcut-funcs">
              <div className="shortcut-item" onClick={() => (window as any).insertFunc?.('x')}>一次函数: y=x</div>
              <div className="shortcut-item" onClick={() => (window as any).insertFunc?.('x^2')}>二次函数: y=x²</div>
              <div className="shortcut-item" onClick={() => (window as any).insertFunc?.('sin(x)')}>正弦函数: y=sin(x)</div>
              <div className="shortcut-item" onClick={() => (window as any).insertFunc?.('cos(x)')}>余弦函数: y=cos(x)</div>
              <div className="shortcut-item" onClick={() => (window as any).insertFunc?.('tan(x)')}>正切函数: y=tan(x)</div>
              <div className="shortcut-item" onClick={() => (window as any).insertFunc?.('1/x')}>反比例函数: y=1/x</div>
              <div className="shortcut-item" onClick={() => (window as any).insertFunc?.('e^x')}>指数函数: y=e^x</div>
              <div className="shortcut-item" onClick={() => (window as any).insertFunc?.('ln(x)')}>对数函数: y=ln(x)</div>
              <div className="shortcut-item" onClick={() => (window as any).insertFunc?.('x^3 + 2x^2 - 5x + 1')}>三次函数: 复杂多项式</div>
            </div>
          </div>

          {/* 右侧绘图区 */}
          <div className="content-area">
            {/* 函数输入区 */}
            <div className="input-panel">
              <div className="input-left">
                <label htmlFor="functionInput" className="input-label">
                  <i className="fa fa-pencil"></i> 函数表达式：
                </label>
                <div className="input-group">
                  <input type="text" id="functionInput" placeholder="输入函数表达式，例如：x^2、sin(x)、e^x、ln(x)、1/x 等" defaultValue="" />
                  <button id="addFuncBtn" className="btn btn-primary">
                    <i className="fa fa-plus"></i> 添加函数
                  </button>
                  <button id="clearFuncBtn" className="btn btn-danger">
                    <i className="fa fa-trash"></i> 清空画布
                  </button>
                </div>
              </div>
              <div className="input-right">
                <button id="drawBtn" className="btn btn-success draw-main-btn">
                  <i className="fa fa-refresh"></i> 渲染图形
                </button>
                <button id="exportBtn" className="btn btn-primary draw-main-btn">
                  <i className="fa fa-download"></i> 导出图表
                </button>
              </div>
            </div>

            {/* 公式预览区 */}
            <div className="formula-preview">
              <label>当前函数公式预览：</label>
              <div id="formulaDisplay">$$y = ?$$</div>
            </div>

            {/* 画布容器 */}
            <div className="chart-wrapper">
              <canvas id="graphChart"></canvas>
              <button id="resetZoomBtn" className="reset-zoom-btn" title="重置视图（双击也可重置）">
                <i className="fa fa-undo"></i>
              </button>
              <div className="chart-hint">
                <i className="fa fa-info-circle"></i>
                滚轮缩放 | Ctrl+拖拽平移 | 双击重置
              </div>
            </div>

            {/* 函数列表 */}
            <div className="func-list-panel">
              <div className="panel-title">
                <i className="fa fa-list"></i> 当前渲染函数列表
              </div>
              <div id="funcList" className="func-list">
                <div className="history-empty">暂无渲染函数</div>
              </div>
            </div>
          </div>
        </div>

        {/* 页脚 */}
        <footer className="footer">
          <div className="footer-left">
            <span>高级数学图形计算器 v3.0 专业版 | 基于Chart.js + MathJax构建</span>
          </div>
          <div className="footer-right">
            <span>多函数叠加 | 交互缩放 | 零点查找 | 导数可视化 | 暗黑模式</span>
          </div>
        </footer>
      </div>
    </>
  );
}
