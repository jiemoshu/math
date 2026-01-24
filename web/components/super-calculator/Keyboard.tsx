'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Icon } from '@iconify/react';

interface KeyboardProps {
  onInput: (value: string) => void;
  onBackspace: () => void;
  onEquals: () => void;
  angleMode: 'rad' | 'deg';
  onAngleModeChange: (mode: 'rad' | 'deg') => void;
}

type KeyCategory = 'number' | 'operator' | 'function' | 'trig' | 'constant' | 'special';

interface KeyConfig {
  label: string;
  value: string;
  category: KeyCategory;
  span?: number;
  sublabel?: string;
}

const buttonVariants = {
  tap: { scale: 0.92 },
  hover: { scale: 1.03, boxShadow: '0 6px 20px rgba(0,0,0,0.15)' },
};

const categoryColors: Record<KeyCategory, { bg: string; shadow: string }> = {
  number: { bg: '#ffffff', shadow: 'rgba(0,0,0,0.08)' },
  operator: { bg: '#3b82f6', shadow: 'rgba(59,130,246,0.3)' },
  function: { bg: '#8b5cf6', shadow: 'rgba(139,92,246,0.3)' },
  trig: { bg: '#ec4899', shadow: 'rgba(236,72,153,0.3)' },
  constant: { bg: '#f59e0b', shadow: 'rgba(245,158,11,0.3)' },
  special: { bg: '#10b981', shadow: 'rgba(16,185,129,0.3)' },
};

export default function Keyboard({
  onInput,
  onBackspace,
  onEquals,
  angleMode,
  onAngleModeChange,
}: KeyboardProps) {
  const [keyboardPage, setKeyboardPage] = useState<'main' | 'trig' | 'func' | 'advanced'>('main');

  // 主键盘页面
  const mainKeys: KeyConfig[] = [
    // Row 1
    { label: '7', value: '7', category: 'number' },
    { label: '8', value: '8', category: 'number' },
    { label: '9', value: '9', category: 'number' },
    { label: '÷', value: '/', category: 'operator' },
    { label: '(', value: '(', category: 'operator' },
    { label: ')', value: ')', category: 'operator' },
    // Row 2
    { label: '4', value: '4', category: 'number' },
    { label: '5', value: '5', category: 'number' },
    { label: '6', value: '6', category: 'number' },
    { label: '×', value: '*', category: 'operator' },
    { label: 'x²', value: '^2', category: 'function' },
    { label: '√', value: 'sqrt(', category: 'function' },
    // Row 3
    { label: '1', value: '1', category: 'number' },
    { label: '2', value: '2', category: 'number' },
    { label: '3', value: '3', category: 'number' },
    { label: '−', value: '-', category: 'operator' },
    { label: 'xⁿ', value: '^', category: 'function', sublabel: 'power' },
    { label: 'ⁿ√x', value: 'yroot(', category: 'function', sublabel: 'nth root' },
    // Row 4
    { label: '0', value: '0', category: 'number' },
    { label: '.', value: '.', category: 'number' },
    { label: '±', value: '-', category: 'operator' },
    { label: '+', value: '+', category: 'operator' },
    { label: 'log', value: 'log10(', category: 'function' },
    { label: 'ln', value: 'log(', category: 'function' },
    // Row 5
    { label: 'π', value: 'pi', category: 'constant' },
    { label: 'e', value: 'e', category: 'constant' },
    { label: '%', value: '%', category: 'operator', sublabel: 'percent' },
    { label: ',', value: ',', category: 'operator' },
    { label: 'e^x', value: 'exp(', category: 'function' },
    { label: '10^x', value: '10^', category: 'function' },
  ];

  // 三角函数页面
  const trigKeys: KeyConfig[] = [
    // Row 1 - 基本三角函数
    { label: 'sin', value: 'sin(', category: 'trig' },
    { label: 'cos', value: 'cos(', category: 'trig' },
    { label: 'tan', value: 'tan(', category: 'trig' },
    { label: 'sec', value: 'sec(', category: 'trig' },
    { label: 'csc', value: 'csc(', category: 'trig' },
    { label: 'cot', value: 'cot(', category: 'trig' },
    // Row 2 - 反三角函数
    { label: 'asin', value: 'asin(', category: 'trig', sublabel: 'arcsin' },
    { label: 'acos', value: 'acos(', category: 'trig', sublabel: 'arccos' },
    { label: 'atan', value: 'atan(', category: 'trig', sublabel: 'arctan' },
    { label: 'asec', value: 'asec(', category: 'trig' },
    { label: 'acsc', value: 'acsc(', category: 'trig' },
    { label: 'acot', value: 'acot(', category: 'trig' },
    // Row 3 - 双曲函数
    { label: 'sinh', value: 'sinh(', category: 'trig', sublabel: 'hyperbolic' },
    { label: 'cosh', value: 'cosh(', category: 'trig', sublabel: 'hyperbolic' },
    { label: 'tanh', value: 'tanh(', category: 'trig', sublabel: 'hyperbolic' },
    { label: 'sech', value: 'sech(', category: 'trig' },
    { label: 'csch', value: 'csch(', category: 'trig' },
    { label: 'coth', value: 'coth(', category: 'trig' },
    // Row 4 - 反双曲函数
    { label: 'asinh', value: 'asinh(', category: 'trig', sublabel: 'arc-hyp' },
    { label: 'acosh', value: 'acosh(', category: 'trig', sublabel: 'arc-hyp' },
    { label: 'atanh', value: 'atanh(', category: 'trig', sublabel: 'arc-hyp' },
    { label: 'asech', value: 'asech(', category: 'trig' },
    { label: 'acsch', value: 'acsch(', category: 'trig' },
    { label: 'acoth', value: 'acoth(', category: 'trig' },
  ];

  // 函数页面 - 组合排列等
  const funcKeys: KeyConfig[] = [
    // Row 1 - 组合与排列
    { label: 'nCr', value: 'combinations(', category: 'special', sublabel: 'combination' },
    { label: 'nPr', value: 'permutations(', category: 'special', sublabel: 'permutation' },
    { label: 'n!', value: '!', category: 'function', sublabel: 'factorial' },
    { label: 'gcd', value: 'gcd(', category: 'special', sublabel: 'greatest common divisor' },
    { label: 'lcm', value: 'lcm(', category: 'special', sublabel: 'least common multiple' },
    { label: 'mod', value: 'mod(', category: 'function' },
    // Row 2 - 舍入函数
    { label: 'round', value: 'round(', category: 'function', sublabel: 'round to n decimals' },
    { label: 'ceil', value: 'ceil(', category: 'function', sublabel: 'ceiling' },
    { label: 'floor', value: 'floor(', category: 'function', sublabel: 'floor' },
    { label: 'abs', value: 'abs(', category: 'function', sublabel: 'absolute' },
    { label: 'sign', value: 'sign(', category: 'function' },
    { label: 'trunc', value: 'trunc(', category: 'function' },
    // Row 3 - 其他函数
    { label: 'min', value: 'min(', category: 'function' },
    { label: 'max', value: 'max(', category: 'function' },
    { label: 'cbrt', value: 'cbrt(', category: 'function', sublabel: 'cube root' },
    { label: 'log₂', value: 'log2(', category: 'function' },
    { label: 'atan2', value: 'atan2(', category: 'function' },
    { label: 'hypot', value: 'hypot(', category: 'function' },
    // Row 4 - 常数和其他
    { label: 'φ', value: 'phi', category: 'constant', sublabel: 'golden ratio' },
    { label: 'τ', value: 'tau', category: 'constant', sublabel: '2π' },
    { label: 'i', value: 'i', category: 'constant', sublabel: 'imaginary' },
    { label: '‰', value: '/1000', category: 'operator', sublabel: 'per mille' },
    { label: 'Ans', value: 'ans', category: 'constant', sublabel: 'previous result' },
    { label: 'x', value: 'x', category: 'constant', sublabel: 'variable' },
  ];

  // 高级页面 - 超幂运算等
  const advancedKeys: KeyConfig[] = [
    // Row 1 - 超幂运算和高级幂运算
    { label: 'x^^y', value: '^^', category: 'special', sublabel: 'tetration' },
    { label: 'x^y', value: '^', category: 'function', sublabel: 'power' },
    { label: '2^x', value: '2^', category: 'function' },
    { label: 'e^x', value: 'exp(', category: 'function' },
    { label: '10^x', value: '10^', category: 'function' },
    { label: 'x^2', value: '^2', category: 'function' },
    // Row 2 - 根号运算
    { label: '√x', value: 'sqrt(', category: 'function', sublabel: 'square root' },
    { label: '³√x', value: 'cbrt(', category: 'function', sublabel: 'cube root' },
    { label: 'ⁿ√x', value: 'yroot(', category: 'function', sublabel: 'nth root' },
    { label: '√(x²+y²)', value: 'hypot(', category: 'function', sublabel: 'hypotenuse' },
    { label: '1/x', value: '^-1', category: 'function', sublabel: 'reciprocal' },
    { label: 'x³', value: '^3', category: 'function' },
    // Row 3 - 对数
    { label: 'log', value: 'log10(', category: 'function', sublabel: 'base 10' },
    { label: 'ln', value: 'log(', category: 'function', sublabel: 'natural log' },
    { label: 'log₂', value: 'log2(', category: 'function', sublabel: 'base 2' },
    { label: 'logₐb', value: 'log(', category: 'function', sublabel: 'log(b)/log(a)' },
    { label: 'exp', value: 'exp(', category: 'function', sublabel: 'e^x' },
    { label: 'expm1', value: 'expm1(', category: 'function', sublabel: 'e^x - 1' },
    // Row 4 - 百分号和其他
    { label: '%', value: '%', category: 'operator', sublabel: 'percent' },
    { label: '‰', value: '/1000', category: 'operator', sublabel: 'per mille' },
    { label: 'ratio', value: '/', category: 'operator' },
    { label: '±', value: '-', category: 'operator', sublabel: 'negate' },
    { label: '|x|', value: 'abs(', category: 'function', sublabel: 'absolute' },
    { label: 'sgn', value: 'sign(', category: 'function', sublabel: 'sign' },
  ];

  const keys =
    keyboardPage === 'trig'
      ? trigKeys
      : keyboardPage === 'func'
        ? funcKeys
        : keyboardPage === 'advanced'
          ? advancedKeys
          : mainKeys;

  const getButtonStyle = (category: KeyCategory): React.CSSProperties => {
    const colors = categoryColors[category];
    const isLight = category === 'number';
    return {
      background: `linear-gradient(145deg, ${colors.bg}, ${colors.bg}dd)`,
      border: 'none',
      borderRadius: '12px',
      padding: '10px 6px',
      fontSize: '13px',
      fontWeight: 600,
      color: isLight ? '#333' : '#fff',
      cursor: 'pointer',
      boxShadow: `0 4px 12px ${colors.shadow}`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '44px',
      fontFamily: '"SF Mono", "Fira Code", monospace',
      position: 'relative',
    };
  };

  const sublabelStyle: React.CSSProperties = {
    fontSize: '8px',
    opacity: 0.7,
    marginTop: '2px',
    fontWeight: 400,
  };

  const containerStyle: React.CSSProperties = {
    background: 'linear-gradient(145deg, #ffffff, #f0f0f0)',
    borderRadius: '20px',
    padding: '16px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.8)',
  };

  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: '8px 12px',
    border: 'none',
    borderRadius: '8px',
    background: active ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'transparent',
    color: active ? '#fff' : '#666',
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s',
  });

  const controlRowStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '8px',
    marginTop: '12px',
  };

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: '8px',
    marginTop: '12px',
  };

  const modeSwitchStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    padding: '6px 12px',
    borderRadius: '8px',
    background: angleMode === 'rad' ? '#22c55e20' : '#3b82f620',
    color: angleMode === 'rad' ? '#16a34a' : '#2563eb',
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    border: 'none',
  };

  return (
    <motion.div
      style={containerStyle}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    >
      {/* Tab Navigation */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '8px',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          <button style={tabStyle(keyboardPage === 'main')} onClick={() => setKeyboardPage('main')}>
            Main
          </button>
          <button style={tabStyle(keyboardPage === 'trig')} onClick={() => setKeyboardPage('trig')}>
            Trig
          </button>
          <button style={tabStyle(keyboardPage === 'func')} onClick={() => setKeyboardPage('func')}>
            Func
          </button>
          <button
            style={tabStyle(keyboardPage === 'advanced')}
            onClick={() => setKeyboardPage('advanced')}
          >
            Advanced
          </button>
        </div>
        <button
          style={modeSwitchStyle}
          onClick={() => onAngleModeChange(angleMode === 'rad' ? 'deg' : 'rad')}
        >
          <Icon icon={angleMode === 'rad' ? 'mdi:alpha-r-circle' : 'mdi:alpha-d-circle'} width={14} />
          {angleMode === 'rad' ? 'RAD' : 'DEG'}
        </button>
      </div>

      {/* Keyboard Grid */}
      <div style={gridStyle}>
        {keys.map((key, index) => (
          <motion.button
            key={`${keyboardPage}-${index}`}
            style={{
              ...getButtonStyle(key.category),
              gridColumn: key.span ? `span ${key.span}` : undefined,
            }}
            variants={buttonVariants}
            whileTap="tap"
            whileHover="hover"
            onClick={() => onInput(key.value)}
          >
            <div>{key.label}</div>
            {key.sublabel && <div style={sublabelStyle}>{key.sublabel}</div>}
          </motion.button>
        ))}
      </div>

      {/* Control Row */}
      <div style={controlRowStyle}>
        <motion.button
          style={getButtonStyle('operator')}
          variants={buttonVariants}
          whileTap="tap"
          whileHover="hover"
          onClick={onBackspace}
        >
          <Icon icon="mdi:backspace" width={20} />
        </motion.button>
        <motion.button
          style={{
            ...getButtonStyle('special'),
            gridColumn: 'span 3',
            background: 'linear-gradient(145deg, #22c55e, #16a34a)',
            boxShadow: '0 4px 12px rgba(34,197,94,0.3)',
            fontSize: '16px',
          }}
          variants={buttonVariants}
          whileTap="tap"
          whileHover="hover"
          onClick={onEquals}
        >
          <Icon icon="mdi:equal" width={24} />
          <span style={{ marginLeft: '8px' }}>Calculate</span>
        </motion.button>
      </div>
    </motion.div>
  );
}
