import Script from 'next/script';

export const metadata = {
  title: '高级数学函数图形计算器 v3.0',
  description: '多函数叠加 | 交互缩放 | 零点查找 | 导数可视化',
};

export default function CalculatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {/* Font Awesome */}
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/font-awesome@4.7.0/css/font-awesome.min.css"
      />

      {/* MathJax */}
      <Script
        src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js"
        strategy="beforeInteractive"
      />

      {/* Chart.js */}
      <Script
        src="https://cdn.jsdelivr.net/npm/chart.js"
        strategy="beforeInteractive"
      />

      {/* Hammer.js for touch gestures */}
      <Script
        src="https://cdn.jsdelivr.net/npm/hammerjs@2.0.8"
        strategy="beforeInteractive"
      />

      {/* Chart.js Zoom Plugin */}
      <Script
        src="https://cdn.jsdelivr.net/npm/chartjs-plugin-zoom@2.0.1/dist/chartjs-plugin-zoom.min.js"
        strategy="beforeInteractive"
      />

      {children}
    </>
  );
}
