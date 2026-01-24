'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Icon } from '@iconify/react';
import type { CalculationResult } from './CalculatorEngine';

interface DisplayProps {
  expression: string;
  result: CalculationResult;
  angleMode: 'rad' | 'deg';
  onClear: () => void;
}

export default function Display({
  expression,
  result,
  angleMode,
  onClear,
}: DisplayProps) {
  const displayStyle: React.CSSProperties = {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: '20px',
    padding: '24px',
    color: '#fff',
    boxShadow: '0 10px 40px rgba(102, 126, 234, 0.3)',
    minHeight: '160px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  };

  const badgeStyle: React.CSSProperties = {
    background: 'rgba(255, 255, 255, 0.2)',
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 600,
    backdropFilter: 'blur(10px)',
  };

  const clearButtonStyle: React.CSSProperties = {
    background: 'rgba(255, 255, 255, 0.2)',
    border: 'none',
    borderRadius: '8px',
    padding: '6px 12px',
    color: '#fff',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    backdropFilter: 'blur(10px)',
  };

  const expressionStyle: React.CSSProperties = {
    fontSize: '20px',
    fontFamily: '"SF Mono", "Fira Code", monospace',
    marginBottom: '12px',
    minHeight: '30px',
    wordBreak: 'break-all',
    opacity: 0.9,
  };

  const resultStyle: React.CSSProperties = {
    fontSize: '36px',
    fontFamily: '"SF Mono", "Fira Code", monospace',
    fontWeight: 700,
    wordBreak: 'break-all',
    textAlign: 'right',
  };

  const errorStyle: React.CSSProperties = {
    ...resultStyle,
    fontSize: '24px',
    color: '#ffcccc',
  };

  const infoRowStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '12px',
    fontSize: '11px',
    opacity: 0.7,
  };

  return (
    <motion.div
      style={displayStyle}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div style={headerStyle}>
        <div style={badgeStyle}>SUPER CALCULATOR</div>
        <motion.button
          style={clearButtonStyle}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onClear}
        >
          <Icon icon="mdi:close-circle" width={16} />
          Clear
        </motion.button>
      </div>

      <div>
        <div style={expressionStyle}>
          {expression || <span style={{ opacity: 0.5 }}>Enter expression...</span>}
        </div>

        <motion.div
          style={result.error ? errorStyle : resultStyle}
          key={result.value}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
        >
          {result.error ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end' }}>
              <Icon icon="mdi:alert-circle" width={24} />
              {result.error}
            </div>
          ) : (
            result.value
          )}
        </motion.div>
      </div>

      <div style={infoRowStyle}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <span>Mode: {angleMode.toUpperCase()}</span>
          {result.isComplex && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Icon icon="mdi:alpha-c-circle" width={14} />
              Complex
            </span>
          )}
        </div>
        <div>{expression.length} chars</div>
      </div>
    </motion.div>
  );
}
