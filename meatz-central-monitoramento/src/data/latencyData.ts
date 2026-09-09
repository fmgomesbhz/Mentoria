export interface LatencyDataPoint {
  time: string;
  hour: number;
  saipos: number;
  cardapio: number;
  ifood: number;
  deliveryDireto: number;
  videosoft: number;
  isPeakHour?: boolean;
}

export function generate24hLatencyHistory(): LatencyDataPoint[] {
  const points: LatencyDataPoint[] = [];
  const now = new Date();
  
  // Generate 24 hourly points ending at current hour
  for (let i = 23; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 60 * 60 * 1000);
    const hour = d.getHours();
    const timeLabel = `${hour < 10 ? '0' : ''}${hour}:00`;
    
    // Dinner peak is typically 19:00 - 22:00, lunch peak is 12:00 - 14:00
    const isDinnerPeak = hour >= 19 && hour <= 21;
    const isLunchPeak = hour >= 12 && hour <= 13;
    const isNightOff = hour >= 1 && hour <= 10;
    
    // Base latencies
    let saiposBase = 120;
    let cardapioBase = 280;
    let ifoodBase = 190;
    let ddBase = 150;
    let videoBase = 75;
    
    if (isDinnerPeak) {
      // Peak order influx creates higher latency & occasional spikes
      saiposBase = 320 + Math.floor(Math.random() * 160);
      ifoodBase = 290 + Math.floor(Math.random() * 140);
      cardapioBase = 380 + Math.floor(Math.random() * 120);
      ddBase = 230 + Math.floor(Math.random() * 90);
      videoBase = 95 + Math.floor(Math.random() * 40);
    } else if (isLunchPeak) {
      saiposBase = 220 + Math.floor(Math.random() * 90);
      ifoodBase = 240 + Math.floor(Math.random() * 80);
      cardapioBase = 330 + Math.floor(Math.random() * 80);
      ddBase = 180 + Math.floor(Math.random() * 60);
      videoBase = 85 + Math.floor(Math.random() * 25);
    } else if (isNightOff) {
      // Low traffic period
      saiposBase = 85 + Math.floor(Math.random() * 30);
      ifoodBase = 120 + Math.floor(Math.random() * 40);
      cardapioBase = 190 + Math.floor(Math.random() * 50);
      ddBase = 110 + Math.floor(Math.random() * 30);
      videoBase = 60 + Math.floor(Math.random() * 20);
    } else {
      saiposBase = 140 + Math.floor(Math.random() * 50);
      ifoodBase = 180 + Math.floor(Math.random() * 50);
      cardapioBase = 290 + Math.floor(Math.random() * 60);
      ddBase = 150 + Math.floor(Math.random() * 40);
      videoBase = 75 + Math.floor(Math.random() * 20);
    }

    points.push({
      time: timeLabel,
      hour,
      saipos: saiposBase,
      cardapio: cardapioBase,
      ifood: ifoodBase,
      deliveryDireto: ddBase,
      videosoft: videoBase,
      isPeakHour: isDinnerPeak || isLunchPeak,
    });
  }

  return points;
}
