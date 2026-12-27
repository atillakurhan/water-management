import { useState, useEffect, useRef } from 'react';

/**
 * Sayıları animasyonlu olarak gösterir - önceki değerden yeni değere yumuşak geçiş
 * Asla 0'dan başlamaz, önceki değeri korur
 */
export function useAnimatedValue(targetValue, duration = 1000, decimals = 0) {
  // İlk değer olarak targetValue'yu kullan, eğer yoksa null (0 değil!)
  const [displayValue, setDisplayValue] = useState(() => {
    return targetValue !== undefined && targetValue !== null ? targetValue : null;
  });
  const previousValueRef = useRef(targetValue !== undefined && targetValue !== null ? targetValue : null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    // İlk mount'ta direkt değeri göster, animasyon yapma
    if (isInitialMount.current) {
      if (targetValue !== undefined && targetValue !== null) {
        setDisplayValue(targetValue);
        previousValueRef.current = targetValue;
      }
      isInitialMount.current = false;
      return;
    }

    if (targetValue === undefined || targetValue === null) return;

    const startValue = previousValueRef.current;

    // Eğer önceki değer yoksa, direkt yeni değeri göster
    if (startValue === null || startValue === undefined) {
      setDisplayValue(targetValue);
      previousValueRef.current = targetValue;
      return;
    }

    const difference = targetValue - startValue;

    // Eğer değişim çok küçükse, animasyon yapma, direkt göster
    const absDifference = Math.abs(difference);
    const changePercentage = Math.abs(difference / (Math.abs(startValue) || 1)) * 100;

    // Çok küçük değişimlerde animasyon yapma (0.1'den küçük veya %0.3'ten küçük)
    if (absDifference < 0.1 || changePercentage < 0.3) {
      setDisplayValue(targetValue);
      previousValueRef.current = targetValue;
      return;
    }

    // Çok kısa ve yumuşak animasyon süresi
    const animationDuration = Math.min(duration * 0.4, 500);
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / animationDuration, 1);

      // Çok yumuşak easing function (ease-out, daha sade)
      const easeOut = 1 - Math.pow(1 - progress, 2);

      const currentValue = startValue + difference * easeOut;

      setDisplayValue(currentValue);

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      } else {
        setDisplayValue(targetValue);
        previousValueRef.current = targetValue;
      }
    };

    let frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [targetValue, duration]);

  // Eğer displayValue hala null ise, targetValue'yu göster
  if (displayValue === null || displayValue === undefined) {
    return targetValue !== undefined && targetValue !== null
      ? (decimals > 0 ? parseFloat(targetValue.toFixed(decimals)) : Math.round(targetValue))
      : 0;
  }

  return decimals > 0
    ? parseFloat(displayValue.toFixed(decimals))
    : Math.round(displayValue);
}
