'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '@iconify/react';
import Display from './Display';
import Keyboard from './Keyboard';
import { CalculatorEngine, CalculationResult } from './CalculatorEngine';

interface HistoryItem {
  expression: string;
  result: string;
  timestamp: number;
}

export default function SuperCalculator() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState<CalculationResult>({
    value: '0',
    numericValue: 0,
    isComplex: false,
  });
  const [angleMode, setAngleMode] = useState<'rad' | 'deg'>('rad');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [engine] = useState(() => new CalculatorEngine(angleMode));

  // 更新计算引擎的角度模式
  useEffect(() => {
    engine.setAngleMode(angleMode);
  }, [angleMode, engine]);

  // 处理键盘输入
  const handleInput = useCallback((value: string) => {
    setExpression((prev) => prev + value);
  }, []);

  // 清空
  const handleClear = useCallback(() => {
    setExpression('');
    setResult({
      value: '0',
      numericValue: 0,
      isComplex: false,
    });
  }, []);

  // 退格
  const handleBackspace = useCallback(() => {
    setExpression((prev) => prev.slice(0, -1));
  }, []);

  // 计算
  const handleEquals = useCallback(() => {
    if (!expression.trim()) return;

    const calcResult = engine.evaluate(expression);
    setResult(calcResult);

    if (!calcResult.error) {
      // 保存到历史记录
      setHistory((prev) => [
        {
          expression,
          result: calcResult.value,
          timestamp: Date.now(),
        },
        ...prev.slice(0, 49), // 保留最近50条
      ]);

      // 保存结果供下次使用 (ans)
      engine.setPreviousResult(calcResult.numericValue);
    }
  }, [expression, engine]);

  // 从历史记录加载
  const loadFromHistory = useCallback((item: HistoryItem) => {
    setExpression(item.expression);
    setShowHistory(false);
  }, []);

  // 清空历史记录
  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  // 键盘快捷键支持
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 数字和运算符
      if (e.key >= '0' && e.key <= '9') {
        handleInput(e.key);
      } else if (['+', '-', '*', '/', '(', ')', '.', ','].includes(e.key)) {
        handleInput(e.key);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleEquals();
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleInput, handleEquals, handleBackspace, handleClear]);

  const containerStyle: React.CSSProperties = {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
  };

  const headerStyle: React.CSSProperties = {
    textAlign: 'center',
    marginBottom: '24px',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '32px',
    fontWeight: 700,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    marginBottom: '8px',
  };

  const subtitleStyle: React.CSSProperties = {
    fontSize: '14px',
    color: '#666',
  };

  const mainContentStyle: React.CSSProperties = {
    maxWidth: '800px',
    margin: '0 auto',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  };

  const historyButtonStyle: React.CSSProperties = {
    position: 'fixed',
    top: '20px',
    right: '20px',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    padding: '12px 16px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    zIndex: 10,
  };

  const historyPanelStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    right: 0,
    width: '100%',
    maxWidth: '400px',
    height: '100vh',
    background: '#fff',
    boxShadow: '-4px 0 20px rgba(0,0,0,0.1)',
    padding: '20px',
    overflowY: 'auto',
    zIndex: 20,
  };

  const overlayStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    height: '100vh',
    background: 'rgba(0,0,0,0.3)',
    zIndex: 15,
  };

  const historyItemStyle: React.CSSProperties = {
    padding: '12px',
    marginBottom: '8px',
    borderRadius: '8px',
    background: '#f5f5f5',
    cursor: 'pointer',
    transition: 'all 0.2s',
  };

  const featureListStyle: React.CSSProperties = {
    background: '#fff',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
    marginTop: '20px',
  };

  const featureGridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginTop: '12px',
  };

  const featureCategoryStyle: React.CSSProperties = {
    background: '#f9fafb',
    padding: '12px',
    borderRadius: '8px',
  };

  const featureTitleStyle: React.CSSProperties = {
    fontSize: '14px',
    fontWeight: 600,
    color: '#667eea',
    marginBottom: '8px',
  };

  const featureItemsStyle: React.CSSProperties = {
    fontSize: '12px',
    color: '#666',
    lineHeight: '1.6',
  };

  return (
    <div style={containerStyle}>
      {/* Header */}
      <motion.div
        style={headerStyle}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 style={titleStyle}>Super Calculator</h1>
        <p style={subtitleStyle}>
          Advanced Scientific Calculator with 40+ Mathematical Functions
        </p>
      </motion.div>

      {/* History Button */}
      <motion.button
        style={historyButtonStyle}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowHistory(true)}
      >
        <Icon icon="mdi:history" width={20} />
        History ({history.length})
      </motion.button>

      {/* Main Content */}
      <div style={mainContentStyle}>
        {/* Display */}
        <Display
          expression={expression}
          result={result}
          angleMode={angleMode}
          onClear={handleClear}
        />

        {/* Keyboard */}
        <Keyboard
          onInput={handleInput}
          onBackspace={handleBackspace}
          onEquals={handleEquals}
          angleMode={angleMode}
          onAngleModeChange={setAngleMode}
        />

        {/* Feature List */}
        <motion.div
          style={featureListStyle}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '12px' }}>
            📚 Supported Functions
          </h3>
          <div style={featureGridStyle}>
            <div style={featureCategoryStyle}>
              <div style={featureTitleStyle}>🔺 Trigonometry</div>
              <div style={featureItemsStyle}>
                sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, asinh, acosh, atanh
              </div>
            </div>
            <div style={featureCategoryStyle}>
              <div style={featureTitleStyle}>🔢 Combinatorics</div>
              <div style={featureItemsStyle}>nCr, nPr, gcd, lcm, factorial (!)</div>
            </div>
            <div style={featureCategoryStyle}>
              <div style={featureTitleStyle}>⚡ Power & Roots</div>
              <div style={featureItemsStyle}>x^y, x^^y (tetration), √, ³√, ⁿ√</div>
            </div>
            <div style={featureCategoryStyle}>
              <div style={featureTitleStyle}>📊 Logarithms</div>
              <div style={featureItemsStyle}>log, ln, log₂, exp</div>
            </div>
            <div style={featureCategoryStyle}>
              <div style={featureTitleStyle}>🎯 Rounding</div>
              <div style={featureItemsStyle}>round, ceil, floor, abs, sign</div>
            </div>
            <div style={featureCategoryStyle}>
              <div style={featureTitleStyle}>🔣 Constants</div>
              <div style={featureItemsStyle}>π (pi), e, φ (phi), τ (tau), i</div>
            </div>
          </div>
          <div style={{ marginTop: '16px', fontSize: '12px', color: '#888' }}>
            💡 Tip: Use keyboard shortcuts - Enter to calculate, Esc to clear, Backspace to delete
          </div>
        </motion.div>
      </div>

      {/* History Panel */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div
              style={overlayStyle}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
            />
            <motion.div
              style={historyPanelStyle}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px',
                }}
              >
                <h2 style={{ fontSize: '24px', fontWeight: 700 }}>History</h2>
                <button
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '8px',
                  }}
                  onClick={() => setShowHistory(false)}
                >
                  <Icon icon="mdi:close" width={24} />
                </button>
              </div>

              {history.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#999', marginTop: '40px' }}>
                  <Icon icon="mdi:history" width={48} style={{ opacity: 0.3 }} />
                  <p>No history yet</p>
                </div>
              ) : (
                <>
                  <button
                    onClick={clearHistory}
                    style={{
                      width: '100%',
                      padding: '10px',
                      marginBottom: '16px',
                      background: '#ef4444',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    Clear All
                  </button>
                  {history.map((item, index) => (
                    <motion.div
                      key={item.timestamp}
                      style={historyItemStyle}
                      whileHover={{ background: '#e5e7eb', transform: 'translateX(-4px)' }}
                      onClick={() => loadFromHistory(item)}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <div
                        style={{
                          fontSize: '12px',
                          color: '#888',
                          marginBottom: '4px',
                        }}
                      >
                        {new Date(item.timestamp).toLocaleTimeString()}
                      </div>
                      <div
                        style={{
                          fontSize: '14px',
                          fontFamily: '"SF Mono", monospace',
                          marginBottom: '4px',
                        }}
                      >
                        {item.expression}
                      </div>
                      <div
                        style={{
                          fontSize: '16px',
                          fontWeight: 600,
                          color: '#667eea',
                          fontFamily: '"SF Mono", monospace',
                        }}
                      >
                        = {item.result}
                      </div>
                    </motion.div>
                  ))}
                </>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
