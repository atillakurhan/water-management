import { useState, useEffect, useRef } from 'react';

function useRealTimeData(fetchFunction, refreshInterval = null) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const isInitialLoad = useRef(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Sadece ilk yüklemede loading state'ini true yap
        if (isInitialLoad.current) {
          setLoading(true);
        }
        const result = await fetchFunction();
        setData(result);
        setError(null);
      } catch (err) {
        console.error('Data fetch error:', err);
        setError(err);
      } finally {
        // İlk yükleme tamamlandıktan sonra loading'i false yap ve bir daha true yapma
        if (isInitialLoad.current) {
          setLoading(false);
          isInitialLoad.current = false;
        }
      }
    };

    loadData();

    if (refreshInterval) {
      const interval = setInterval(loadData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [fetchFunction, refreshInterval]);

  return { data, loading, error };
}

export default useRealTimeData;






