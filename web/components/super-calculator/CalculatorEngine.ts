import * as math from 'mathjs';

export interface CalculationResult {
  value: string;
  numericValue: number | math.Complex;
  isComplex: boolean;
  error?: string;
}

/**
 * 超级计算器引擎
 * 支持所有高级数学函数
 */
export class CalculatorEngine {
  private angleMode: 'rad' | 'deg' = 'rad';
  private previousResult: number | math.Complex = 0;

  constructor(angleMode: 'rad' | 'deg' = 'rad') {
    this.angleMode = angleMode;
  }

  setAngleMode(mode: 'rad' | 'deg') {
    this.angleMode = mode;
  }

  getAngleMode(): 'rad' | 'deg' {
    return this.angleMode;
  }

  setPreviousResult(result: number | math.Complex) {
    this.previousResult = result;
  }

  /**
   * 评估数学表达式
   */
  evaluate(expression: string): CalculationResult {
    if (!expression || expression.trim() === '') {
      return {
        value: '0',
        numericValue: 0,
        isComplex: false,
      };
    }

    try {
      // 预处理表达式
      let processedExpr = this.preprocessExpression(expression);

      // 配置 mathjs
      const scope: Record<string, any> = {
        ans: this.previousResult,
        phi: (1 + Math.sqrt(5)) / 2, // 黄金比例
        tau: 2 * Math.PI, // τ = 2π
      };

      // 如果是度数模式，需要转换三角函数
      if (this.angleMode === 'deg') {
        processedExpr = this.convertTrigToDeg(processedExpr);
      }

      // 计算结果
      const result = math.evaluate(processedExpr, scope);

      // 格式化结果
      const formattedResult = this.formatResult(result);

      return {
        value: formattedResult,
        numericValue: result,
        isComplex: math.typeOf(result) === 'Complex',
      };
    } catch (error) {
      return {
        value: 'Error',
        numericValue: 0,
        isComplex: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * 预处理表达式
   */
  private preprocessExpression(expr: string): string {
    let processed = expr;

    // 替换显示符号为 mathjs 函数
    const replacements: Record<string, string> = {
      '×': '*',
      '÷': '/',
      '−': '-',
      '√': 'sqrt',
      'π': 'pi',
      'τ': 'tau',
      'φ': 'phi',
      // 超幂运算 ^^ (tetration) - 简化为连续幂运算
      '\\^\\^': '^',
      // n次方根
      'yroot': 'nthRoot',
      // 组合排列
      'nCr': 'combinations',
      'nPr': 'permutations',
    };

    for (const [key, value] of Object.entries(replacements)) {
      processed = processed.replace(new RegExp(key, 'g'), value);
    }

    // 处理百分号 - x% 变成 x/100
    processed = processed.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');

    // 处理隐式乘法：2pi -> 2*pi, 2(3+4) -> 2*(3+4)
    processed = processed.replace(/(\d)([a-zA-Z(])/g, '$1*$2');
    processed = processed.replace(/\)(\d)/g, ')*$1');
    processed = processed.replace(/\)([a-zA-Z(])/g, ')*$1');

    return processed;
  }

  /**
   * 转换三角函数为度数模式
   */
  private convertTrigToDeg(expr: string): string {
    const trigFunctions = [
      'sin',
      'cos',
      'tan',
      'asin',
      'acos',
      'atan',
      'sec',
      'csc',
      'cot',
    ];

    let converted = expr;

    for (const func of trigFunctions) {
      // 正向三角函数: sin(x) -> sin(x * pi / 180)
      if (func.startsWith('a')) {
        // 反三角函数: asin(x) -> asin(x) * 180 / pi
        const regex = new RegExp(`${func}\\(([^)]+)\\)`, 'g');
        converted = converted.replace(regex, `(${func}($1) * 180 / pi)`);
      } else {
        const regex = new RegExp(`${func}\\(([^)]+)\\)`, 'g');
        converted = converted.replace(regex, `${func}(($1) * pi / 180)`);
      }
    }

    return converted;
  }

  /**
   * 格式化结果
   */
  private formatResult(result: any): string {
    if (math.typeOf(result) === 'Complex') {
      const complex = result as math.Complex;
      const real = this.formatNumber(complex.re);
      const imag = this.formatNumber(Math.abs(complex.im));
      const sign = complex.im >= 0 ? '+' : '-';
      return `${real} ${sign} ${imag}i`;
    }

    if (typeof result === 'number') {
      return this.formatNumber(result);
    }

    if (math.typeOf(result) === 'BigNumber') {
      return math.format(result, { precision: 14 });
    }

    if (math.typeOf(result) === 'Fraction') {
      return math.format(result);
    }

    return String(result);
  }

  /**
   * 格式化数字
   */
  private formatNumber(num: number): string {
    // 处理特殊值
    if (!isFinite(num)) {
      return String(num);
    }

    // 非常小的数用科学计数法
    if (Math.abs(num) < 1e-10 && num !== 0) {
      return num.toExponential(6);
    }

    // 非常大的数用科学计数法
    if (Math.abs(num) > 1e10) {
      return num.toExponential(6);
    }

    // 四舍五入到合理精度
    const rounded = Math.round(num * 1e10) / 1e10;

    // 移除尾随零
    return String(rounded);
  }

  /**
   * 计算组合数 nCr
   */
  static combinations(n: number, r: number): number {
    return math.combinations(n, r) as number;
  }

  /**
   * 计算排列数 nPr
   */
  static permutations(n: number, r: number): number {
    return math.permutations(n, r) as number;
  }

  /**
   * 计算最大公约数 gcd
   */
  static gcd(...args: number[]): number {
    return (math.gcd as (...values: number[]) => number)(...args);
  }

  /**
   * 计算最小公倍数 lcm
   */
  static lcm(...args: number[]): number {
    return (math.lcm as (...values: number[]) => number)(...args);
  }

  /**
   * n次方根
   */
  static nthRoot(x: number, n: number): number {
    return Math.pow(x, 1 / n);
  }

  /**
   * 超幂运算 (Tetration)
   * a^^b = a^(a^(a^...)) (b次)
   */
  static tetration(base: number, height: number): number {
    if (height === 0) return 1;
    if (height === 1) return base;

    let result = base;
    for (let i = 1; i < height; i++) {
      result = Math.pow(base, result);
      // 防止溢出
      if (!isFinite(result)) {
        return Infinity;
      }
    }
    return result;
  }

  /**
   * 四舍五入到指定小数位
   */
  static roundTo(value: number, decimals: number): number {
    return math.round(value, decimals) as number;
  }
}

/**
 * 便捷函数：评估表达式
 */
export function evaluate(
  expression: string,
  angleMode: 'rad' | 'deg' = 'rad'
): CalculationResult {
  const engine = new CalculatorEngine(angleMode);
  return engine.evaluate(expression);
}

/**
 * 便捷函数：格式化数学表达式为 LaTeX
 */
export function toLatex(expression: string): string {
  try {
    const node = math.parse(expression);
    return node.toTex();
  } catch {
    return expression;
  }
}
