import React, { useMemo } from 'react';
import { View, Dimensions } from 'react-native';
import Svg, { Rect, Line, Defs, LinearGradient, Stop, Path, Circle, Text as SvgText } from 'react-native-svg';

interface CandleData {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface CandlestickChartProps {
  ticker: string;
  currentPrice: number;
  changePercentage: string;
  width?: number;
  height?: number;
}

const { width: screenWidth } = Dimensions.get('window');

export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  ticker,
  currentPrice,
  changePercentage,
  width = screenWidth * 0.42,
  height = 140,
}) => {
  const chartData = useMemo(() => {
    // Create unique seed based on ticker for consistent patterns
    const seed = ticker.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const random = (index: number) => {
      const x = Math.sin(seed * index * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    };

    const basePrice = parseFloat(currentPrice.toString());
    const changePercent = parseFloat(changePercentage.replace('%', ''));
    const volatility = Math.abs(changePercent) / 100 + 0.015; // Minimum volatility
    
    // Generate 20 candles for more detailed view
    const candles: CandleData[] = [];
    let previousClose = basePrice * (1 - changePercent / 100);
    
    for (let i = 0; i < 20; i++) {
      const progress = i / 19;
      // Create realistic trend progression
      const trendFactor = Math.sin(progress * Math.PI) * 0.5 + progress;
      const trend = changePercent * trendFactor / 20;
      
      // Add market noise and volatility
      const noise = (random(i) - 0.5) * volatility * basePrice * 2;
      const momentum = (random(i + 50) - 0.5) * 0.002 * basePrice;
      
      const open = previousClose;
      const rawClose = open * (1 + trend / 100) + noise + momentum;
      const close = Math.max(rawClose, 0.01); // Prevent negative prices
      
      // Generate realistic high/low based on intraday volatility
      const dayVolatility = volatility * basePrice * (0.3 + random(i + 100) * 0.7);
      const upperWick = random(i + 200) * dayVolatility;
      const lowerWick = random(i + 300) * dayVolatility;
      
      const high = Math.max(open, close) + upperWick;
      const low = Math.min(open, close) - lowerWick;
      
      // Volume with realistic patterns (higher on volatile days)
      const baseVolume = 500000 + random(i + 400) * 10000000;
      const volatilityMultiplier = 1 + Math.abs(close - open) / open * 5;
      const volume = baseVolume * volatilityMultiplier;
      
      candles.push({ open, high: Math.max(high, 0.01), low: Math.max(low, 0.01), close, volume });
      previousClose = close;
    }
    
    return candles;
  }, [ticker, currentPrice, changePercentage]);

  const { minPrice, maxPrice, priceRange, maxVolume } = useMemo(() => {
    const allPrices = chartData.flatMap(candle => [candle.high, candle.low]);
    const min = Math.min(...allPrices);
    const max = Math.max(...allPrices);
    const range = max - min;
    const maxVol = Math.max(...chartData.map(c => c.volume));
    
    return {
      minPrice: min - range * 0.15,
      maxPrice: max + range * 0.15,
      priceRange: range * 1.3,
      maxVolume: maxVol,
    };
  }, [chartData]);

  const getY = (price: number) => {
    return 25 + ((maxPrice - price) / priceRange) * (height - 70);
  };

  const candleWidth = Math.max((width - 60) / chartData.length * 0.7, 2);
  const candleSpacing = (width - 60) / chartData.length;

  // Determine dynamic theme based on ticker and performance
  const isPositive = parseFloat(changePercentage.replace('%', '')) >= 0;
  const tickerHash = ticker.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const performanceIntensity = Math.min(Math.abs(parseFloat(changePercentage.replace('%', ''))), 10) / 10;
  
  const themes = [
    {
      name: 'emerald',
      positive: '#10B981',
      negative: '#EF4444',
      gradient1: '#ECFDF5',
      gradient2: '#6EE7B7',
      accent: '#059669',
      glow: '#10B981',
    },
    {
      name: 'sapphire',
      positive: '#3B82F6',
      negative: '#8B5CF6',
      gradient1: '#EFF6FF',
      gradient2: '#93C5FD',
      accent: '#1D4ED8',
      glow: '#3B82F6',
    },
    {
      name: 'amber',
      positive: '#F59E0B',
      negative: '#DC2626',
      gradient1: '#FFFBEB',
      gradient2: '#FDE68A',
      accent: '#D97706',
      glow: '#F59E0B',
    },
    {
      name: 'rose',
      positive: '#EC4899',
      negative: '#7C3AED',
      gradient1: '#FDF2F8',
      gradient2: '#F9A8D4',
      accent: '#BE185D',
      glow: '#EC4899',
    },
    {
      name: 'teal',
      positive: '#14B8A6',
      negative: '#EF4444',
      gradient1: '#F0FDFA',
      gradient2: '#5EEAD4',
      accent: '#0F766E',
      glow: '#14B8A6',
    },
  ];

  const selectedTheme = themes[tickerHash % themes.length];
  const intensityAlpha = Math.round(performanceIntensity * 100);

  return (
    <View className="rounded-2xl p-1 my-2 overflow-hidden">
      <Svg width={width} height={height}>
        <Defs>
          {/* Main Background Gradient */}
          <LinearGradient id={`bg-${ticker}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={selectedTheme.gradient1} stopOpacity="1" />
            <Stop offset="50%" stopColor={selectedTheme.gradient2} stopOpacity="0.3" />
            <Stop offset="100%" stopColor={selectedTheme.gradient1} stopOpacity="0.8" />
          </LinearGradient>
          
          {/* Candle Gradient */}
          <LinearGradient id={`candle-${ticker}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={selectedTheme.positive} stopOpacity="0.9" />
            <Stop offset="100%" stopColor={selectedTheme.accent} stopOpacity="0.7" />
          </LinearGradient>
          
          {/* Volume Gradient */}
          <LinearGradient id={`volume-${ticker}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor={selectedTheme.glow} stopOpacity="0.6" />
            <Stop offset="100%" stopColor={selectedTheme.glow} stopOpacity="0.1" />
          </LinearGradient>
          
          {/* Glow Effect */}
          <LinearGradient id={`glow-${ticker}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <Stop offset="0%" stopColor={selectedTheme.glow} stopOpacity="0" />
            <Stop offset="50%" stopColor={selectedTheme.glow} stopOpacity={`0.${intensityAlpha}`} />
            <Stop offset="100%" stopColor={selectedTheme.glow} stopOpacity="0" />
          </LinearGradient>
        </Defs>

        {/* Background */}
        <Rect
          x="0"
          y="0"
          width={width}
          height={height}
          fill={`url(#bg-${ticker})`}
          rx="12"
        />

        {/* Subtle Grid Lines */}
        {[0.25, 0.5, 0.75].map((ratio, index) => (
          <Line
            key={`grid-${index}`}
            x1={30}
            y1={25 + ratio * (height - 70)}
            x2={width - 30}
            y2={25 + ratio * (height - 70)}
            stroke={selectedTheme.accent}
            strokeWidth="0.5"
            strokeOpacity="0.2"
            strokeDasharray="3,3"
          />
        ))}

        {/* Volume Bars Background */}
        {chartData.map((candle, index) => {
          const x = 30 + index * candleSpacing + candleSpacing / 2;
          const volumeHeight = Math.min((candle.volume / maxVolume) * 25, 25);
          
          return (
            <Rect
              key={`volume-${index}`}
              x={x - candleWidth / 3}
              y={height - 30}
              width={candleWidth * 0.6}
              height={volumeHeight}
              fill={`url(#volume-${ticker})`}
              rx={1}
              opacity="0.6"
            />
          );
        })}

        {/* Beautiful Candlesticks */}
        {chartData.map((candle, index) => {
          const x = 30 + index * candleSpacing + candleSpacing / 2;
          const isBullish = candle.close > candle.open;
          const color = isBullish ? selectedTheme.positive : selectedTheme.negative;
          
          const openY = getY(candle.open);
          const closeY = getY(candle.close);
          const highY = getY(candle.high);
          const lowY = getY(candle.low);
          
          const bodyTop = Math.min(openY, closeY);
          const bodyHeight = Math.max(Math.abs(closeY - openY), 1);
          
          // Calculate intensity for this candle
          const candleIntensity = Math.abs(candle.close - candle.open) / candle.open;
          const glowOpacity = Math.min(candleIntensity * 10, 0.8);

          return (
            <React.Fragment key={`candle-${index}`}>
              {/* Glow Effect for High Volatility Candles */}
              {candleIntensity > 0.02 && (
                <Rect
                  x={x - candleWidth / 2 - 2}
                  y={bodyTop - 2}
                  width={candleWidth + 4}
                  height={bodyHeight + 4}
                  fill={color}
                  opacity={glowOpacity * 0.3}
                  rx={2}
                />
              )}
              
              {/* High-Low Wick with Gradient */}
              <Line
                x1={x}
                y1={highY}
                x2={x}
                y2={lowY}
                stroke={color}
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.8"
              />
              
              {/* Candle Body with Beautiful Styling */}
              <Rect
                x={x - candleWidth / 2}
                y={bodyTop}
                width={candleWidth}
                height={bodyHeight}
                fill={isBullish ? `url(#candle-${ticker})` : 'white'}
                stroke={color}
                strokeWidth="1.5"
                rx="1"
                opacity={isBullish ? "0.9" : "1"}
              />
              
              {/* High/Low Caps */}
              <Line
                x1={x - candleWidth / 4}
                y1={highY}
                x2={x + candleWidth / 4}
                y2={highY}
                stroke={color}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <Line
                x1={x - candleWidth / 4}
                y1={lowY}
                x2={x + candleWidth / 4}
                y2={lowY}
                stroke={color}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </React.Fragment>
          );
        })}

        {/* Smooth Trend Line */}
        {(() => {
          const points = chartData.map((candle, index) => {
            const x = 30 + index * candleSpacing + candleSpacing / 2;
            const y = getY((candle.open + candle.close) / 2);
            return { x, y };
          });

          const pathData = points
            .map((point, index) => {
              if (index === 0) return `M ${point.x} ${point.y}`;
              const prevPoint = points[index - 1];
              const cp1x = prevPoint.x + candleSpacing * 0.3;
              const cp1y = prevPoint.y;
              const cp2x = point.x - candleSpacing * 0.3;
              const cp2y = point.y;
              return `C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${point.x} ${point.y}`;
            })
            .join(' ');

          return (
            <Path
              d={pathData}
              stroke={isPositive ? selectedTheme.positive : selectedTheme.negative}
              strokeWidth="2.5"
              fill="none"
              opacity="0.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })()}

        {/* Current Price Indicator with Glow */}
        {(() => {
          const lastCandle = chartData[chartData.length - 1];
          const currentY = getY(lastCandle.close);
          
          return (
            <React.Fragment>
              {/* Glow Line */}
              <Line
                x1={width - 60}
                y1={currentY}
                x2={width - 15}
                y2={currentY}
                stroke={`url(#glow-${ticker})`}
                strokeWidth="4"
                strokeLinecap="round"
              />
              
              {/* Main Price Line */}
              <Line
                x1={width - 55}
                y1={currentY}
                x2={width - 20}
                y2={currentY}
                stroke={isPositive ? selectedTheme.positive : selectedTheme.negative}
                strokeWidth="3"
                strokeLinecap="round"
              />
              
              {/* Price Point with Pulse Effect */}
              <Circle
                cx={width - 20}
                cy={currentY}
                r="4"
                fill={isPositive ? selectedTheme.positive : selectedTheme.negative}
                opacity="0.9"
              />
              <Circle
                cx={width - 20}
                cy={currentY}
                r="7"
                fill={isPositive ? selectedTheme.positive : selectedTheme.negative}
                opacity="0.3"
              />
            </React.Fragment>
          );
        })()}

        {/* Performance Badge (dynamic & precise spacing) */}
        {(() => {
          const raw = parseFloat(changePercentage.replace('%', ''));
          const sign = isPositive ? '+' : '';
          const numText = isFinite(raw) ? raw.toFixed(1) : '0.0';
          // Approx character width at fontSize 8 ~4.2px; add padding
          const contentChars = sign.length + numText.length + 1; // + number %
          const badgeWidth = Math.max(34, 6 + contentChars * 4.2); // min width 34
          const baseX = 8; // left edge
          const centerY = 18;
          const signX = baseX + 6; // slight left padding
          const numberX = sign ? signX + 5 : signX; // space after sign
          // Slightly tighter gap for negative (no sign) values
          // Bring % a bit closer for negatives (no sign)
          const percentX = numberX + numText.length * 4.2 + (sign ? 2 : 0.3);
          return (
            <React.Fragment>
              <Rect
                x={baseX}
                y={8}
                width={badgeWidth}
                height={16}
                fill={isPositive ? selectedTheme.positive : selectedTheme.negative}
                rx="8"
                opacity="0.9"
              />
              {sign && (
                <SvgText
                  x={signX}
                  y={centerY}
                  fontSize="8"
                  fontWeight="600"
                  fill="white"
                  textAnchor="start"
                >
                  {sign}
                </SvgText>
              )}
              <SvgText
                x={numberX}
                y={centerY}
                fontSize="8"
                fontWeight="600"
                fill="white"
                textAnchor="start"
              >
                {numText}
              </SvgText>
              <SvgText
                x={percentX}
                y={centerY}
                fontSize="8"
                fontWeight="600"
                fill="white"
                textAnchor="start"
              >
                %
              </SvgText>
            </React.Fragment>
          );
        })()}

        {/* Ticker Badge */}
        <Rect
          x={width - 50}
          y={8}
          width={42}
          height={16}
          fill={selectedTheme.accent}
          rx="8"
          opacity="0.8"
        />
        <SvgText
          x={width - 29}
          y={18}
          fontSize="8"
          fontWeight="700"
          fill="white"
          textAnchor="middle"
        >
          {ticker}
        </SvgText>
      </Svg>
    </View>
  );
};
