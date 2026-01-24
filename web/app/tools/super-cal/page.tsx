import { Metadata } from 'next';
import { SuperCalculator } from '@/components/super-calculator';

export const metadata: Metadata = {
  title: 'Super Calculator | Singapore Math',
  description:
    'Advanced scientific calculator with 40+ mathematical functions including trigonometry, hyperbolic functions, combinatorics, tetration, and more. Supports both radians and degrees mode.',
  keywords: [
    'scientific calculator',
    'super calculator',
    'trigonometry',
    'hyperbolic functions',
    'tetration',
    'combinatorics',
    'nCr',
    'nPr',
    'gcd',
    'lcm',
    'math calculator',
    'advanced calculator',
  ],
};

export default function SuperCalculatorPage() {
  return <SuperCalculator />;
}
