import React from 'react';
import { useAnimatedValue } from '../hooks/useAnimatedValue';

function AnimatedNumber({ value, decimals = 0, suffix = '', prefix = '', className = '', duration = 1000 }) {
  const animatedValue = useAnimatedValue(value, duration, decimals);

  return (
    <span className={`inline-block ${className}`}>
      {prefix}{animatedValue.toLocaleString('tr-TR', { 
        minimumFractionDigits: decimals, 
        maximumFractionDigits: decimals 
      })}{suffix}
    </span>
  );
}

export default AnimatedNumber;

