/**
 * 高级数学函数图形计算器 v2.1 - 修复版
 * 修复内容：
 * 1. 表达式解析错误（y=x显示异常）
 * 2. 数据集标签不匹配导致的渲染空白
 * 3. 坐标轴范围适配不同函数类型
 * 4. MathJax渲染时机问题
 * 5. 异常值过滤逻辑优化
 */

// Prevent duplicate initialization
if (window.__CALCULATOR_LOADED__) {
    console.log('Calculator already loaded, skipping...');
} else {
window.__CALCULATOR_LOADED__ = true;

// 全局常量
const COLOR_PALETTE = [
    '#667eea', '#764ba2', '#f093fb', '#f5576c',
    '#4facfe', '#00f2fe', '#43e97b', '#38f9d7',
    '#ff6b6b', '#ff9f43', '#10ac84', '#5f27cd',
    '#0984e3', '#a29bfe', '#fd79a8', '#e17055'
];

const MATH_CONSTANTS = {
    'π': Math.PI,
    'e': Math.E,
    'ln2': Math.LN2,
    'ln10': Math.LN10,
    'log2e': Math.LOG2E,
    'log10e': Math.LOG10E,
    'sqrt2': Math.SQRT2,
    'sqrt1_2': Math.SQRT1_2
};

// 全局变量
let chartInstance = null;
let funcList = []; // 修复：初始为空数组，不预加载函数
let funcHistory = [];
let currentPrecision = 0.1;
let currentAxisRange = 10;
let currentLineWidth = 3;
let isDarkMode = false;
let mathJaxRenderTimer = null; // MathJax 渲染节流定时器

// DOM元素缓存
const DOM = {
    functionInput: document.getElementById('functionInput'),
    drawBtn: document.getElementById('drawBtn'),
    addFuncBtn: document.getElementById('addFuncBtn'),
    clearFuncBtn: document.getElementById('clearFuncBtn'),
    exportBtn: document.getElementById('exportBtn'),
    resetZoomBtn: document.getElementById('resetZoomBtn'),
    findZerosBtn: document.getElementById('findZerosBtn'),
    showDerivativeBtn: document.getElementById('showDerivativeBtn'),
    precision: document.getElementById('precision'),
    precisionValue: document.getElementById('precisionValue'),
    axisRange: document.getElementById('axisRange'),
    lineWidth: document.getElementById('lineWidth'),
    lineWidthValue: document.getElementById('lineWidthValue'),
    themeToggle: document.getElementById('themeToggle'),
    formulaDisplay: document.getElementById('formulaDisplay'),
    funcList: document.getElementById('funcList'),
    historyList: document.getElementById('historyList'),
    graphChart: document.getElementById('graphChart').getContext('2d'),
    graphCanvas: document.getElementById('graphChart')
};

// ===================== 性能优化工具函数 =====================
// 节流函数
function throttle(func, delay) {
    let lastCall = 0;
    return function(...args) {
        const now = Date.now();
        if (now - lastCall >= delay) {
            lastCall = now;
            return func.apply(this, args);
        }
    };
}

// 防抖函数
function debounce(func, delay) {
    let timer = null;
    return function(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}

// ===================== 核心修复：表达式解析函数 =====================
function normalizeExpression(expr) {
    if (!expr || typeof expr !== 'string') return '';

    // 先保存原始纯x表达式，避免被错误替换
    if (expr.trim() === 'x') return 'x';
    
    let normalized = expr.trim()
        .replace(/π/g, 'Math.PI')
        .replace(/e(?![a-zA-Z])/g, 'Math.E')
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/\^/g, '**')
        .replace(/sin\(/g, 'Math.sin(')
        .replace(/cos\(/g, 'Math.cos(')
        .replace(/tan\(/g, 'Math.tan(')
        .replace(/asin\(/g, 'Math.asin(')
        .replace(/acos\(/g, 'Math.acos(')
        .replace(/atan\(/g, 'Math.atan(')
        .replace(/sinh\(/g, 'Math.sinh(')
        .replace(/cosh\(/g, 'Math.cosh(')
        .replace(/tanh\(/g, 'Math.tanh(')
        .replace(/ln\(/g, 'Math.log(')
        .replace(/log\(/g, 'Math.log10(')
        .replace(/sqrt\(/g, 'Math.sqrt(')
        .replace(/abs\(/g, 'Math.abs(')
        .replace(/pow\(/g, 'Math.pow(')
        .replace(/exp\(/g, 'Math.exp(')
        .replace(/floor\(/g, 'Math.floor(')
        .replace(/ceil\(/g, 'Math.ceil(')
        .replace(/round\(/g, 'Math.round(')
        // 修复一次函数：仅在数字后加*，避免纯x被修改
        .replace(/(\d)x/g, '$1*x')
        // 移除错误的纯x替换逻辑
        .replace(/(?<=\()-(?=\d)/g, '-1*')
        .replace(/^-(?=\d)/g, '-1*');

    return normalized;
}

// ===================== 核心修复：生成X轴数据 =====================
function generateXData(range = 10, precision = 0.1, funcType = 'normal') {
    const xData = [];
    let minX, maxX;

    switch(funcType) {
        case 'trig':
            minX = -2 * Math.PI;
            maxX = 2 * Math.PI;
            break;
        case 'log':
            minX = 0.01;
            maxX = range * 2;
            break;
        case 'inverse':
            minX = -range * 2;
            maxX = range * 2;
            break;
        case 'pi':
            minX = -2 * Math.PI;
            maxX = 2 * Math.PI;
            break;
        default:
            minX = -parseInt(range);
            maxX = parseInt(range);
            break;
    }

    // 生成采样点，确保步长一致
    for (let x = minX; x <= maxX; x += precision) {
        if (funcType === 'inverse' && Math.abs(x) < 0.01) continue;
        xData.push(parseFloat(x.toFixed(6)));
    }

    return xData;
}

// ===================== 核心修复：计算Y轴数据 =====================
function calculateYData(xData, expr) {
    const yData = [];
    const normalizedExpr = normalizeExpression(expr);

    for (const x of xData) {
        try {
            let executableExpr = normalizedExpr.replace(/x/g, `(${x})`);
            let y = eval(executableExpr);
            
            // 优化异常值过滤：放宽限制，仅过滤真正的无效值
            if (isNaN(y) || !isFinite(y) || y === Infinity || y === -Infinity) {
                yData.push(null);
            } else {
                // 仅对超大值做限制，避免正常函数值被过滤
                yData.push(Math.abs(y) > 1000 ? null : parseFloat(y.toFixed(6)));
            }
        } catch (error) {
            yData.push(null);
        }
    }

    return yData;
}

// ===================== 核心修复：更新公式预览（优化版）=====================
function updateFormulaPreview(expr) {
    if (!expr) return;

    let latexExpr = expr
        .replace(/\^2/g, '^2')
        .replace(/\^3/g, '^3')
        .replace(/\^/g, '^')
        .replace(/×/g, ' \\times ')
        .replace(/÷/g, ' \\div ')
        .replace(/π/g, '\\pi')
        .replace(/sin/g, '\\sin')
        .replace(/cos/g, '\\cos')
        .replace(/tan/g, '\\tan')
        .replace(/ln/g, '\\ln')
        .replace(/log/g, '\\log');

    DOM.formulaDisplay.innerHTML = `$$y = ${latexExpr}$$`;

    // 优化：使用防抖避免频繁渲染
    clearTimeout(mathJaxRenderTimer);
    mathJaxRenderTimer = setTimeout(() => {
        if (window.MathJax) {
            MathJax.typesetPromise([DOM.formulaDisplay]).catch(err => console.error('MathJax渲染失败:', err));
        }
    }, 150);
}

// ===================== 输入验证函数 =====================
function validateExpression(expr) {
    if (!expr || typeof expr !== 'string') {
        return { valid: false, error: '表达式不能为空' };
    }

    const trimmed = expr.trim();
    if (trimmed.length === 0) {
        return { valid: false, error: '表达式不能为空' };
    }

    // 检查是否包含变量 x
    if (!/x/.test(trimmed)) {
        return { valid: false, error: '表达式必须包含变量 x' };
    }

    // 检查括号是否匹配
    let parenthesesCount = 0;
    for (const char of trimmed) {
        if (char === '(') parenthesesCount++;
        if (char === ')') parenthesesCount--;
        if (parenthesesCount < 0) {
            return { valid: false, error: '括号不匹配：右括号多余' };
        }
    }
    if (parenthesesCount > 0) {
        return { valid: false, error: '括号不匹配：左括号未闭合' };
    }

    // 检查是否包含非法字符
    const allowedChars = /^[x0-9+\-*/^().\s,eπsincostahlgqrtbpowfxE]+$/;
    if (!allowedChars.test(trimmed)) {
        return { valid: false, error: '包含非法字符，请检查表达式' };
    }

    // 尝试计算测试点
    try {
        const normalizedExpr = normalizeExpression(trimmed);
        const testX = 1;
        const executableExpr = normalizedExpr.replace(/x/g, `(${testX})`);
        const result = eval(executableExpr);

        // 检查是否所有点都是 NaN
        if (isNaN(result)) {
            return { valid: false, error: '表达式计算结果无效，请检查语法' };
        }
    } catch (error) {
        return { valid: false, error: `表达式语法错误：${error.message}` };
    }

    return { valid: true, error: null };
}

// 显示友好的错误提示
function showError(message, type = 'error') {
    // 创建提示框元素
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <i class="fa fa-${type === 'error' ? 'exclamation-circle' : 'check-circle'}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(toast);

    // 显示动画
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    // 3秒后自动消失
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

// 显示确认对话框
function showConfirm(message, onConfirm) {
    // 创建遮罩层
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    // 创建对话框
    const modal = document.createElement('div');
    modal.className = 'modal-dialog';
    modal.innerHTML = `
        <div class="modal-header">
            <i class="fa fa-exclamation-triangle"></i>
            <h3>确认操作</h3>
        </div>
        <div class="modal-body">
            <p>${message}</p>
        </div>
        <div class="modal-footer">
            <button class="btn-modal btn-cancel">取消</button>
            <button class="btn-modal btn-confirm">确认</button>
        </div>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // 显示动画
    setTimeout(() => {
        overlay.classList.add('show');
    }, 10);

    // 按钮事件
    const btnCancel = modal.querySelector('.btn-cancel');
    const btnConfirm = modal.querySelector('.btn-confirm');

    const closeModal = () => {
        overlay.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(overlay);
        }, 300);
    };

    btnCancel.onclick = closeModal;
    btnConfirm.onclick = () => {
        onConfirm();
        closeModal();
    };

    // 点击遮罩层关闭
    overlay.onclick = (e) => {
        if (e.target === overlay) {
            closeModal();
        }
    };
}

// 显示分析结果模态框
function showAnalysisModal(title, content) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    const modal = document.createElement('div');
    modal.className = 'modal-dialog analysis-modal';
    modal.innerHTML = `
        <div class="modal-header">
            <h3>${title}</h3>
            <button class="modal-close-btn">
                <i class="fa fa-times"></i>
            </button>
        </div>
        <div class="modal-body">
            ${content}
        </div>
        <div class="modal-footer">
            <button class="btn-modal btn-confirm">关闭</button>
        </div>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    setTimeout(() => {
        overlay.classList.add('show');
    }, 10);

    const closeModal = () => {
        overlay.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(overlay);
        }, 300);
    };

    const btnClose = modal.querySelector('.modal-close-btn');
    const btnConfirm = modal.querySelector('.btn-confirm');

    btnClose.onclick = closeModal;
    btnConfirm.onclick = closeModal;

    overlay.onclick = (e) => {
        if (e.target === overlay) {
            closeModal();
        }
    };
}

// ===================== 其他工具函数 =====================
function identifyFuncType(expr) {
    if (/sin|cos|tan|asin|acos|atan|sinh|cosh|tanh/.test(expr)) {
        return 'trig';
    } else if (/ln|log/.test(expr)) {
        return 'log';
    } else if (/\/x|x\*\*-1/.test(expr)) {
        return 'inverse';
    } else if (currentAxisRange === 'pi') {
        return 'pi';
    } else {
        return 'normal';
    }
}

function updateFuncListUI() {
    DOM.funcList.innerHTML = '';

    funcList.forEach((func, index) => {
        const funcItem = document.createElement('div');
        funcItem.className = 'func-item';
        if (func.isDerivative) {
            funcItem.classList.add('derivative-func');
        }
        funcItem.dataset.index = index;

        const displayText = func.isDerivative
            ? `y' = d(${func.originalExpr})/dx`
            : `y = ${func.expr}`;

        funcItem.innerHTML = `
            <span class="func-color" style="background: ${func.color};"></span>
            <span class="func-text">${displayText}</span>
            ${func.isDerivative ? '<span class="derivative-badge">导数</span>' : ''}
            <button class="func-remove" onclick="removeFunc(${index})">
                <i class="fa fa-times"></i>
            </button>
        `;

        DOM.funcList.appendChild(funcItem);
    });

    if (funcList.length === 0) {
        DOM.funcList.innerHTML = '<div class="history-empty">暂无渲染函数</div>';
    }
}

function addToHistory(expr) {
    if (funcHistory.includes(expr)) return;

    funcHistory.unshift(expr);
    if (funcHistory.length > 10) funcHistory.pop();

    updateHistoryUI();
}

function updateHistoryUI() {
    DOM.historyList.innerHTML = '';

    if (funcHistory.length === 0) {
        DOM.historyList.innerHTML = '<div class="history-empty">暂无历史记录</div>';
        return;
    }

    funcHistory.forEach(expr => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.textContent = `y = ${expr}`;
        historyItem.onclick = () => {
            DOM.functionInput.value = expr;
            updateFormulaPreview(expr);
        };

        DOM.historyList.appendChild(historyItem);
    });
}

function getNextColor() {
    return COLOR_PALETTE[funcList.length % COLOR_PALETTE.length];
}

// ===================== 核心修复：初始化图表 =====================
function initChart() {
    if (chartInstance) {
        chartInstance.destroy();
    }

    // 安全检查：函数列表为空时不渲染
    if (funcList.length === 0) {
        return;
    }

    // 修复：动态计算坐标轴范围
    let xMin, xMax, yMin, yMax;
    if (currentAxisRange === 'pi') {
        xMin = -2 * Math.PI;
        xMax = 2 * Math.PI;
        yMin = -3;
        yMax = 3;
    } else {
        const range = parseInt(currentAxisRange);
        xMin = -range;
        xMax = range;
        // 针对不同函数类型适配Y轴范围
        const firstFuncType = identifyFuncType(funcList[0].expr);
        if (firstFuncType === 'trig') {
            yMin = -3;
            yMax = 3;
        } else if (firstFuncType === 'log') {
            yMin = -5;
            yMax = 5;
        } else if (firstFuncType === 'inverse') {
            yMin = -range;
            yMax = range;
        } else if (funcList[0].expr.includes('e^x')) {
            yMin = -2;
            yMax = range;
        } else {
            yMin = -range;
            yMax = range;
        }
    }

    // 准备数据集
    const datasets = [];
    const allXData = generateXData(currentAxisRange, currentPrecision, identifyFuncType(funcList[0].expr));

    funcList.forEach((func, index) => {
        const funcType = identifyFuncType(func.expr);
        const yData = calculateYData(allXData, func.expr);

        datasets.push({
            label: `y = ${func.expr}`,
            data: yData,
            borderColor: func.color,
            borderWidth: func.lineWidth || currentLineWidth,
            backgroundColor: `${func.color}20`,
            fill: false,
            tension: 0.1,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointBackgroundColor: func.color,
            borderJoinStyle: 'round',
            segment: {
                borderColor: ctx => ctx.p0.parsed.y === null || ctx.p1.parsed.y === null ? 'rgba(0,0,0,0)' : func.color
            }
        });
    });

    // 图表配置
    const chartConfig = {
        type: 'line',
        data: {
            labels: allXData, // 修复：使用统一的X轴标签
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 800,
                easing: 'easeOutQuart'
            },
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                zoom: {
                    zoom: {
                        wheel: {
                            enabled: true,
                            speed: 0.1
                        },
                        pinch: {
                            enabled: true
                        },
                        mode: 'xy'
                    },
                    pan: {
                        enabled: true,
                        mode: 'xy',
                        modifierKey: 'ctrl'
                    },
                    limits: {
                        x: { min: -1000, max: 1000 },
                        y: { min: -1000, max: 1000 }
                    }
                },
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: isDarkMode ? '#e9ecef' : '#2d3436',
                        font: {
                            size: 14,
                            weight: '500'
                        },
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'line'
                    }
                },
                tooltip: {
                    backgroundColor: isDarkMode ? 'rgba(22, 33, 62, 0.9)' : 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#ffffff',
                    bodyColor: '#ffffff',
                    borderColor: isDarkMode ? '#2c3e50' : '#e8e8e8',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: true,
                    usePointStyle: true,
                    callbacks: {
                        title: function(context) {
                            return `X = ${parseFloat(context[0].label).toFixed(2)}`;
                        },
                        label: function(context) {
                            const value = context.raw;
                            return `${context.dataset.label}: ${value !== null ? value.toFixed(4) : '无定义'}`;
                        }
                    }
                },
                title: {
                    display: true,
                    text: '函数图形渲染结果',
                    color: isDarkMode ? '#e9ecef' : '#2d3436',
                    font: {
                        size: 18,
                        weight: '600'
                    },
                    padding: {
                        top: 10,
                        bottom: 20
                    }
                }
            },
            scales: {
                x: {
                    position: 'zero',
                    title: {
                        display: true,
                        text: 'X 轴',
                        color: isDarkMode ? '#adb5bd' : '#636e72',
                        font: {
                            size: 16,
                            weight: '500'
                        }
                    },
                    min: xMin,
                    max: xMax,
                    grid: {
                        color: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                        borderDash: [4, 4]
                    },
                    border: {
                        color: isDarkMode ? '#495057' : '#2d3436',
                        width: 2
                    },
                    ticks: {
                        color: isDarkMode ? '#adb5bd' : '#636e72',
                        font: { size: 14 },
                        padding: 10,
                        autoSkip: true,
                        maxTicksLimit: 20,
                        callback: function(value) {
                            const num = parseFloat(value);
                            if (Number.isInteger(num)) {
                                return num;
                            }
                            if (currentAxisRange === 'pi') {
                                const pi = Math.PI;
                                if (Math.abs(num + 2*pi) < 0.01) return '-2π';
                                if (Math.abs(num + pi) < 0.01) return '-π';
                                if (Math.abs(num) < 0.01) return '0';
                                if (Math.abs(num - pi) < 0.01) return 'π';
                                if (Math.abs(num - 2*pi) < 0.01) return '2π';
                            }
                            return '';
                        }
                    }
                },
                y: {
                    position: 'zero',
                    title: {
                        display: true,
                        text: 'Y 轴',
                        color: isDarkMode ? '#adb5bd' : '#636e72',
                        font: {
                            size: 16,
                            weight: '500'
                        }
                    },
                    min: yMin,
                    max: yMax,
                    grid: {
                        color: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                        borderDash: [4, 4]
                    },
                    border: {
                        color: isDarkMode ? '#495057' : '#2d3436',
                        width: 2
                    },
                    ticks: {
                        color: isDarkMode ? '#adb5bd' : '#636e72',
                        font: { size: 14 },
                        padding: 10,
                        autoSkip: true,
                        maxTicksLimit: 20,
                        callback: function(value) {
                            const num = parseFloat(value);
                            return Number.isInteger(num) ? num : '';
                        }
                    }
                }
            },
            elements: {
                line: {
                    tension: 0.1,
                    borderCapStyle: 'round'
                }
            },
            layout: {
                padding: {
                    top: 20,
                    right: 20,
                    bottom: 20,
                    left: 20
                }
            }
        }
    };

    chartInstance = new Chart(DOM.graphChart, chartConfig);
}

// ===================== 核心功能函数 =====================
function renderGraph() {
    // 修复：只重新渲染现有的函数列表，不修改列表内容
    if (funcList.length === 0) {
        showError('当前没有函数可渲染！请先添加函数。', 'warning');
        return;
    }

    // 更新第一个函数的公式预览
    updateFormulaPreview(funcList[0].expr);
    initChart();

    showError(`成功渲染 ${funcList.length} 个函数`, 'success');

    console.log(`[渲染日志] 重新渲染 ${funcList.length} 个函数 | 采样精度: ${currentPrecision} | 坐标轴范围: ${currentAxisRange}`);
}

function addNewFunc() {
    const inputExpr = DOM.functionInput.value.trim();

    // 输入验证
    const validation = validateExpression(inputExpr);
    if (!validation.valid) {
        showError(validation.error, 'error');
        return;
    }

    // 检查是否已存在相同函数
    if (funcList.some(func => func.expr === inputExpr)) {
        showError('该函数已存在于列表中！', 'error');
        return;
    }

    // 检查函数数量限制（最多16个，因为只有16种颜色）
    if (funcList.length >= 16) {
        showError('函数数量已达上限（16个），请删除部分函数后再添加', 'error');
        return;
    }

    // 添加新函数到列表
    funcList.push({
        expr: inputExpr,
        color: getNextColor(),
        lineWidth: currentLineWidth
    });

    // 添加到历史记录
    addToHistory(inputExpr);

    // 更新UI和重新渲染
    updateFuncListUI();
    updateFormulaPreview(inputExpr);

    // 检查是否有导数函数，使用对应的渲染方法
    const hasDerivatives = funcList.some(f => f.isDerivative);
    if (hasDerivatives) {
        initChartWithDerivatives();
    } else {
        initChart();
    }

    // 清空输入框
    DOM.functionInput.value = '';

    // 成功提示
    showError(`成功添加函数：y = ${inputExpr}`, 'success');

    console.log(`[添加函数] ${inputExpr} | 当前函数总数: ${funcList.length}`);
}

function removeFunc(index) {
    if (index < 0 || index >= funcList.length) return;

    const removedFunc = funcList[index].expr;
    funcList.splice(index, 1);
    updateFuncListUI();

    if (funcList.length > 0) {
        updateFormulaPreview(funcList[0].expr);

        // 检查是否有导数函数
        const hasDerivatives = funcList.some(f => f.isDerivative);
        if (hasDerivatives) {
            initChartWithDerivatives();
        } else {
            initChart();
        }
    } else {
        if (chartInstance) {
            chartInstance.destroy();
            chartInstance = null;
        }
        DOM.formulaDisplay.innerHTML = '$$y = ?$$';
        if (window.MathJax) {
            MathJax.typesetPromise([DOM.formulaDisplay]).catch(err => console.error('MathJax渲染失败:', err));
        }
    }

    console.log(`[删除函数] ${removedFunc} | 剩余函数: ${funcList.length}`);
}

function clearAllFuncs() {
    // 如果没有函数，直接返回
    if (funcList.length === 0) {
        showError('当前没有函数可清空', 'warning');
        return;
    }

    // 显示确认对话框
    showConfirm(
        `确定要清空所有函数吗？这将删除当前的 ${funcList.length} 个函数。`,
        () => {
            funcList = [];
            updateFuncListUI();

            if (chartInstance) {
                chartInstance.destroy();
                chartInstance = null;
            }

            DOM.formulaDisplay.innerHTML = '$$y = ?$$';
            if (window.MathJax) {
                MathJax.typesetPromise([DOM.formulaDisplay]).catch(err => console.error('MathJax渲染失败:', err));
            }
            DOM.functionInput.value = '';

            showError('已清空所有函数', 'success');
            console.log('[清空画布] 所有函数已清除');
        }
    );
}

function insertFunc(expr) {
    DOM.functionInput.value = expr;
    updateFormulaPreview(expr);
}

function toggleTheme() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode', isDarkMode);

    const iconClass = isDarkMode ? 'fa-sun-o' : 'fa-moon-o';
    const text = isDarkMode ? ' 切换亮色' : ' 切换暗黑';
    DOM.themeToggle.innerHTML = `<i class="fa ${iconClass}"></i>${text}`;

    if (funcList.length > 0) {
        initChart();
    }
}

function exportChart() {
    if (!chartInstance || funcList.length === 0) {
        showError('当前没有图表可导出，请先添加函数并渲染', 'warning');
        return;
    }

    try {
        // 获取 canvas 元素
        const canvas = document.getElementById('graphChart');

        // 转换为 PNG 数据
        const imageData = canvas.toDataURL('image/png', 1.0);

        // 创建下载链接
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        const filename = `function-graph-${timestamp}.png`;

        link.download = filename;
        link.href = imageData;
        link.click();

        showError(`图表已导出为 ${filename}`, 'success');
        console.log(`[导出图表] 文件名: ${filename}`);
    } catch (error) {
        showError(`导出失败：${error.message}`, 'error');
        console.error('[导出错误]', error);
    }
}

function resetZoom() {
    if (!chartInstance) {
        showError('当前没有图表可重置', 'warning');
        return;
    }

    chartInstance.resetZoom();
    showError('视图已重置', 'success');
    console.log('[重置缩放] 图表视图已恢复初始状态');
}

// ===================== 数学分析工具 =====================
// 查找零点（使用二分法）
function findZeros() {
    if (funcList.length === 0) {
        showError('请先添加函数', 'warning');
        return;
    }

    const results = [];

    funcList.forEach((func) => {
        const zeros = [];
        const range = parseInt(currentAxisRange) || 10;
        const step = 0.5;
        const precision = 0.001;

        // 生成采样点
        for (let x = -range; x < range; x += step) {
            const y1 = evaluateFunction(func.expr, x);
            const y2 = evaluateFunction(func.expr, x + step);

            // 检测符号变化（零点存在）
            if (y1 !== null && y2 !== null && y1 * y2 < 0) {
                // 使用二分法精确定位零点
                let left = x;
                let right = x + step;
                let mid;

                while (right - left > precision) {
                    mid = (left + right) / 2;
                    const yMid = evaluateFunction(func.expr, mid);
                    const yLeft = evaluateFunction(func.expr, left);

                    if (yMid === null || yLeft === null) break;

                    if (yMid * yLeft < 0) {
                        right = mid;
                    } else {
                        left = mid;
                    }
                }

                zeros.push(parseFloat(mid.toFixed(4)));
            }
        }

        if (zeros.length > 0) {
            results.push({
                func: func.expr,
                color: func.color,
                zeros: zeros
            });
        }
    });

    displayZerosResult(results);
}

// 计算函数值
function evaluateFunction(expr, x) {
    try {
        const normalizedExpr = normalizeExpression(expr);
        const executableExpr = normalizedExpr.replace(/x/g, `(${x})`);
        const y = eval(executableExpr);

        if (isNaN(y) || !isFinite(y)) {
            return null;
        }
        return y;
    } catch (error) {
        return null;
    }
}

// 显示零点结果
function displayZerosResult(results) {
    if (results.length === 0) {
        showError('在当前坐标范围内未找到零点', 'warning');
        return;
    }

    let message = '<div class="zeros-result">';
    message += '<h4><i class="fa fa-crosshairs"></i> 零点分析结果</h4>';

    results.forEach(result => {
        message += `<div class="func-zeros">`;
        message += `<div class="func-name" style="color: ${result.color}">y = ${result.func}</div>`;
        message += `<div class="zeros-list">`;
        result.zeros.forEach(zero => {
            message += `<span class="zero-point">x ≈ ${zero}</span>`;
        });
        message += `</div></div>`;
    });

    message += '</div>';

    showAnalysisModal('零点查找结果', message);
}

// 显示导数（数值微分法）
function showDerivative() {
    if (funcList.length === 0) {
        showError('请先添加函数', 'warning');
        return;
    }

    // 为每个函数计算并添加导数
    const derivativeFuncs = [];

    funcList.forEach(func => {
        const derivativeExpr = `${func.expr}_derivative`;

        // 检查是否已经存在该导数函数
        const exists = funcList.some(f => f.expr === derivativeExpr);
        if (!exists) {
            derivativeFuncs.push({
                originalExpr: func.expr,
                derivativeExpr: derivativeExpr,
                originalColor: func.color,
                func: func
            });
        }
    });

    if (derivativeFuncs.length === 0) {
        showError('所有函数的导数已经显示', 'warning');
        return;
    }

    // 添加导数函数到列表
    derivativeFuncs.forEach(item => {
        const derivativeColor = adjustColorBrightness(item.originalColor, -30);

        // 添加导数函数（用特殊标记）
        funcList.push({
            expr: item.derivativeExpr,
            originalExpr: item.originalExpr,
            color: derivativeColor,
            lineWidth: currentLineWidth,
            isDerivative: true
        });
    });

    // 重新渲染图表（需要修改 initChart 来处理导数）
    updateFuncListUI();
    initChartWithDerivatives();

    showError(`已添加 ${derivativeFuncs.length} 个导数函数`, 'success');
    console.log('[导数显示] 已添加导数函数');
}

// 调整颜色亮度
function adjustColorBrightness(hex, percent) {
    // 移除 # 号
    hex = hex.replace('#', '');

    // 转换为 RGB
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    // 调整亮度
    const adjustChannel = (channel) => {
        let adjusted = channel + percent;
        adjusted = Math.max(0, Math.min(255, adjusted));
        return Math.round(adjusted);
    };

    const newR = adjustChannel(r);
    const newG = adjustChannel(g);
    const newB = adjustChannel(b);

    // 转换回十六进制
    const toHex = (n) => {
        const hex = n.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    };

    return `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
}

// 数值微分（使用中心差分法）
function numericalDerivative(expr, x, h = 0.001) {
    const y1 = evaluateFunction(expr, x + h);
    const y2 = evaluateFunction(expr, x - h);

    if (y1 === null || y2 === null) {
        return null;
    }

    return (y1 - y2) / (2 * h);
}

// 带导数支持的图表初始化
function initChartWithDerivatives() {
    if (chartInstance) {
        chartInstance.destroy();
    }

    if (funcList.length === 0) {
        return;
    }

    // 复用原有的坐标轴计算逻辑
    let xMin, xMax, yMin, yMax;
    if (currentAxisRange === 'pi') {
        xMin = -2 * Math.PI;
        xMax = 2 * Math.PI;
        yMin = -3;
        yMax = 3;
    } else {
        const range = parseInt(currentAxisRange);
        xMin = -range;
        xMax = range;
        const firstFuncType = identifyFuncType(funcList[0].expr);
        if (firstFuncType === 'trig') {
            yMin = -3;
            yMax = 3;
        } else if (firstFuncType === 'log') {
            yMin = -5;
            yMax = 5;
        } else if (firstFuncType === 'inverse') {
            yMin = -range;
            yMax = range;
        } else if (funcList[0].expr.includes('e^x')) {
            yMin = -2;
            yMax = range;
        } else {
            yMin = -range;
            yMax = range;
        }
    }

    const datasets = [];
    const allXData = generateXData(currentAxisRange, currentPrecision, identifyFuncType(funcList[0].expr));

    funcList.forEach((func) => {
        let yData;

        if (func.isDerivative) {
            // 计算导数值
            yData = allXData.map(x => numericalDerivative(func.originalExpr, x));
        } else {
            // 普通函数值
            yData = calculateYData(allXData, func.expr);
        }

        const label = func.isDerivative ? `y' = d(${func.originalExpr})/dx` : `y = ${func.expr}`;
        const borderDash = func.isDerivative ? [5, 5] : [];

        datasets.push({
            label: label,
            data: yData,
            borderColor: func.color,
            borderWidth: func.lineWidth || currentLineWidth,
            backgroundColor: `${func.color}20`,
            fill: false,
            tension: 0.1,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointBackgroundColor: func.color,
            borderJoinStyle: 'round',
            borderDash: borderDash,
            segment: {
                borderColor: ctx => ctx.p0.parsed.y === null || ctx.p1.parsed.y === null ? 'rgba(0,0,0,0)' : func.color
            }
        });
    });

    // 使用原有的图表配置（从 initChart 复制）
    const chartConfig = {
        type: 'line',
        data: {
            labels: allXData,
            datasets: datasets
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: {
                duration: 800,
                easing: 'easeOutQuart'
            },
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                zoom: {
                    zoom: {
                        wheel: {
                            enabled: true,
                            speed: 0.1
                        },
                        pinch: {
                            enabled: true
                        },
                        mode: 'xy'
                    },
                    pan: {
                        enabled: true,
                        mode: 'xy',
                        modifierKey: 'ctrl'
                    },
                    limits: {
                        x: { min: -1000, max: 1000 },
                        y: { min: -1000, max: 1000 }
                    }
                },
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: isDarkMode ? '#e9ecef' : '#2d3436',
                        font: {
                            size: 14,
                            weight: '500'
                        },
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'line'
                    }
                },
                tooltip: {
                    backgroundColor: isDarkMode ? 'rgba(22, 33, 62, 0.9)' : 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#ffffff',
                    bodyColor: '#ffffff',
                    borderColor: isDarkMode ? '#2c3e50' : '#e8e8e8',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: true,
                    usePointStyle: true,
                    callbacks: {
                        title: function(context) {
                            return `X = ${parseFloat(context[0].label).toFixed(2)}`;
                        },
                        label: function(context) {
                            const value = context.raw;
                            return `${context.dataset.label}: ${value !== null ? value.toFixed(4) : '无定义'}`;
                        }
                    }
                },
                title: {
                    display: true,
                    text: '函数图形渲染结果',
                    color: isDarkMode ? '#e9ecef' : '#2d3436',
                    font: {
                        size: 18,
                        weight: '600'
                    },
                    padding: {
                        top: 10,
                        bottom: 20
                    }
                }
            },
            scales: {
                x: {
                    position: 'zero',
                    title: {
                        display: true,
                        text: 'X 轴',
                        color: isDarkMode ? '#adb5bd' : '#636e72',
                        font: {
                            size: 16,
                            weight: '500'
                        }
                    },
                    min: xMin,
                    max: xMax,
                    grid: {
                        color: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                        borderDash: [4, 4]
                    },
                    border: {
                        color: isDarkMode ? '#495057' : '#2d3436',
                        width: 2
                    },
                    ticks: {
                        color: isDarkMode ? '#adb5bd' : '#636e72',
                        font: { size: 14 },
                        padding: 10,
                        autoSkip: true,
                        maxTicksLimit: 20,
                        callback: function(value) {
                            const num = parseFloat(value);
                            if (Number.isInteger(num)) {
                                return num;
                            }
                            if (currentAxisRange === 'pi') {
                                const pi = Math.PI;
                                if (Math.abs(num + 2*pi) < 0.01) return '-2π';
                                if (Math.abs(num + pi) < 0.01) return '-π';
                                if (Math.abs(num) < 0.01) return '0';
                                if (Math.abs(num - pi) < 0.01) return 'π';
                                if (Math.abs(num - 2*pi) < 0.01) return '2π';
                            }
                            return '';
                        }
                    }
                },
                y: {
                    position: 'zero',
                    title: {
                        display: true,
                        text: 'Y 轴',
                        color: isDarkMode ? '#adb5bd' : '#636e72',
                        font: {
                            size: 16,
                            weight: '500'
                        }
                    },
                    min: yMin,
                    max: yMax,
                    grid: {
                        color: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                        borderDash: [4, 4]
                    },
                    border: {
                        color: isDarkMode ? '#495057' : '#2d3436',
                        width: 2
                    },
                    ticks: {
                        color: isDarkMode ? '#adb5bd' : '#636e72',
                        font: { size: 14 },
                        padding: 10,
                        autoSkip: true,
                        maxTicksLimit: 20,
                        callback: function(value) {
                            const num = parseFloat(value);
                            return Number.isInteger(num) ? num : '';
                        }
                    }
                }
            },
            elements: {
                line: {
                    tension: 0.1,
                    borderCapStyle: 'round'
                }
            },
            layout: {
                padding: {
                    top: 20,
                    right: 20,
                    bottom: 20,
                    left: 20
                }
            }
        }
    };

    chartInstance = new Chart(DOM.graphChart, chartConfig);
}

// ===================== 事件绑定 =====================
function bindEvents() {
    DOM.drawBtn.addEventListener('click', renderGraph);
    DOM.addFuncBtn.addEventListener('click', addNewFunc);
    DOM.clearFuncBtn.addEventListener('click', clearAllFuncs);
    DOM.exportBtn.addEventListener('click', exportChart);
    DOM.resetZoomBtn.addEventListener('click', resetZoom);
    DOM.findZerosBtn.addEventListener('click', findZeros);
    DOM.showDerivativeBtn.addEventListener('click', showDerivative);
    DOM.themeToggle.addEventListener('click', toggleTheme);

    // 双击画布重置缩放
    DOM.graphCanvas.addEventListener('dblclick', resetZoom);

    // 优化：精度滑块使用节流，避免频繁重绘
    const throttledRenderGraph = throttle(() => {
        if (funcList.length > 0) {
            renderGraph();
        }
    }, 300);

    DOM.precision.addEventListener('input', function() {
        currentPrecision = parseFloat(this.value);
        DOM.precisionValue.textContent = currentPrecision.toFixed(2);
        throttledRenderGraph();
    });

    DOM.axisRange.addEventListener('change', function() {
        currentAxisRange = this.value;
        if (funcList.length > 0) {
            renderGraph();
        }
    });

    // 优化：线条宽度滑块使用节流
    const throttledLineWidthUpdate = throttle(() => {
        funcList.forEach(func => {
            func.lineWidth = currentLineWidth;
        });
        if (funcList.length > 0) {
            renderGraph();
        }
    }, 300);

    DOM.lineWidth.addEventListener('input', function() {
        currentLineWidth = parseInt(this.value);
        DOM.lineWidthValue.textContent = `${currentLineWidth}px`;
        throttledLineWidthUpdate();
    });

    DOM.functionInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            addNewFunc(); // 修复：Enter 键应该添加函数，而不是渲染
        }
    });

    // 优化：窗口大小调整使用防抖
    const debouncedResize = debounce(() => {
        if (chartInstance) {
            chartInstance.resize();
        }
    }, 250);

    window.addEventListener('resize', debouncedResize);
}

// ===================== 初始化 =====================
function initCalculator() {
    DOM.precisionValue.textContent = currentPrecision.toFixed(2);
    DOM.lineWidthValue.textContent = `${currentLineWidth}px`;
    updateFuncListUI();
    updateHistoryUI();

    // 修复：初始化时显示空状态
    DOM.formulaDisplay.innerHTML = '$$y = ?$$';
    if (window.MathJax) {
        MathJax.typesetPromise([DOM.formulaDisplay]).catch(err => console.error('MathJax渲染失败:', err));
    }

    bindEvents();

    console.log(`
        %c🎉 高级数学函数图形计算器 v3.0 专业版已启动
        %c✓ 核心功能：添加/渲染逻辑分离、函数列表管理、输入验证
        %c✓ 用户体验：Toast提示、确认对话框、图表导出、性能优化
        %c✓ 交互功能：滚轮缩放、Ctrl+拖拽平移、双击重置视图
        %c✓ 数学分析：零点查找（二分法）、导数可视化（数值微分）
    `,
    'color: #667eea; font-size: 16px; font-weight: bold;',
    'color: #28a745; font-size: 11px;',
    'color: #17a2b8; font-size: 11px;',
    'color: #ffc107; font-size: 11px;',
    'color: #e17055; font-size: 11px;'
    );
}

// 暴露全局函数
window.insertFunc = insertFunc;
window.removeFunc = removeFunc;
window.renderGraph = renderGraph;

// 启动应用
document.addEventListener('DOMContentLoaded', initCalculator);

} // End of duplicate load guard