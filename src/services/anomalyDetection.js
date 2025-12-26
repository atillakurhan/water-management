/**
 * Anomaly Detection Service
 * Detects leaks, abnormal consumption patterns, and system anomalies
 */

export const AnomalyDetectionService = {
  /**
   * Detect anomalies in water flow data
   */
  detectFlowAnomalies(flowData, threshold = 0.3) {
    if (!flowData || flowData.length < 3) return [];

    const anomalies = [];
    const avg = flowData.reduce((sum, d) => sum + d.value, 0) / flowData.length;
    const stdDev = Math.sqrt(
      flowData.reduce((sum, d) => sum + Math.pow(d.value - avg, 2), 0) / flowData.length
    );

    flowData.forEach((point, idx) => {
      const zScore = Math.abs((point.value - avg) / stdDev);
      if (zScore > threshold * 3) {
        anomalies.push({
          timestamp: point.timestamp,
          value: point.value,
          type: point.value > avg ? 'spike' : 'drop',
          severity: zScore > 5 ? 'critical' : zScore > 3 ? 'high' : 'medium',
          location: point.location,
          message: point.value > avg 
            ? `Anormal yüksek akış tespit edildi: ${point.value.toFixed(0)} L/s`
            : `Anormal düşük akış tespit edildi: ${point.value.toFixed(0)} L/s`
        });
      }
    });

    return anomalies;
  },

  /**
   * Detect potential leaks based on pressure and flow correlation
   */
  detectLeaks(pressureData, flowData) {
    const leaks = [];
    
    if (!pressureData || !flowData || pressureData.length !== flowData.length) {
      return leaks;
    }

    for (let i = 0; i < pressureData.length; i++) {
      const pressure = pressureData[i].value;
      const flow = flowData[i].value;
      
      // Leak indicator: Low pressure but high flow
      if (pressure < 0.5 && flow > 1.5) {
        leaks.push({
          timestamp: pressureData[i].timestamp,
          location: pressureData[i].location,
          pressure: pressure,
          flow: flow,
          confidence: 0.85,
          message: `Olası kaçak tespit edildi: Düşük basınç (${pressure.toFixed(2)} bar) ancak yüksek akış (${flow.toFixed(2)} L/s)`
        });
      }
    }

    return leaks;
  },

  /**
   * Predict dam level based on consumption and rainfall
   */
  predictDamLevel(currentLevel, consumption, rainfall, days = 90) {
    // Convert to daily values
    const dailyConsumption = consumption; // Already in m³/day
    const annualRainfall = rainfall; // Annual rainfall in m³
    const dailyRainfall = annualRainfall / 365; // Convert annual to daily
    
    // Capacity factor: assume 50M m³ capacity = 100% level
    // 1% level = 500,000 m³
    const capacityFactor = 50000000; // 50M m³ capacity
    const levelChangePerM3 = 100 / capacityFactor; // % change per m³
    
    const predictions = [];
    let predictedLevel = currentLevel;

    // Start from day 0 (today)
    for (let day = 0; day <= days; day++) {
      // Calculate daily net change (rainfall - consumption)
      const netDailyChange = dailyRainfall - dailyConsumption;
      
      // Convert to level change percentage
      const levelChange = netDailyChange * levelChangePerM3;
      
      // Update predicted level
      predictedLevel = predictedLevel + levelChange;
      
      // Add small random variation for realism (±0.1%)
      const variation = (Math.random() - 0.5) * 0.2;
      predictedLevel = predictedLevel + variation;
      
      // Clamp between 0 and 100
      predictedLevel = Math.max(0, Math.min(100, predictedLevel));
      
      predictions.push({
        day,
        level: Math.round(predictedLevel * 10) / 10, // Round to 1 decimal
        date: new Date(Date.now() + day * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    return predictions;
  },

  /**
   * Drought simulation
   */
  simulateDrought(baseRainfall, reductionRate, years = 5) {
    const simulation = [];
    let currentRainfall = baseRainfall;

    for (let year = 0; year <= years; year++) {
      currentRainfall = currentRainfall * (1 - reductionRate);
      simulation.push({
        year: new Date().getFullYear() + year,
        rainfall: Math.max(0, currentRainfall),
        droughtIndex: Math.min(1, (baseRainfall - currentRainfall) / baseRainfall),
        impact: currentRainfall < baseRainfall * 0.7 ? 'critical' : 
                currentRainfall < baseRainfall * 0.85 ? 'high' : 'moderate'
      });
    }

    return simulation;
  }
};

