'use client';

import React, { useEffect, useRef } from 'react';
import {
  AreaSeries,
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  createChart,
  type UTCTimestamp,
} from 'lightweight-charts';
import type { OhlcvPoint } from '@/types/midnight';

interface PairChartProps {
  data: OhlcvPoint[];
  mode: 'candles' | 'line';
  positive: boolean;
}

export function PairChart({ data, mode, positive }: PairChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || data.length === 0) return;

    const chart = createChart(container, {
      layout: {
        background: { type: ColorType.Solid, color: '#090d16' },
        textColor: '#94a3b8',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        fontSize: 11,
      },
      grid: {
        vertLines: { color: 'rgba(148, 163, 184, 0.06)' },
        horzLines: { color: 'rgba(148, 163, 184, 0.06)' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: 'rgba(139, 92, 246, 0.45)', labelBackgroundColor: '#4c1d95' },
        horzLine: { color: 'rgba(139, 92, 246, 0.45)', labelBackgroundColor: '#4c1d95' },
      },
      rightPriceScale: {
        borderColor: 'rgba(148, 163, 184, 0.12)',
      },
      timeScale: {
        borderColor: 'rgba(148, 163, 184, 0.12)',
        timeVisible: true,
        secondsVisible: false,
      },
      width: container.clientWidth,
      height: 300,
    });

    const pricePrecision =
      data[data.length - 1].close < 0.01
        ? 6
        : data[data.length - 1].close < 1
          ? 4
          : 2;

    if (mode === 'candles') {
      const candleSeries = chart.addSeries(CandlestickSeries, {
        upColor: '#10b981',
        downColor: '#f43f5e',
        borderVisible: false,
        wickUpColor: '#10b981',
        wickDownColor: '#f43f5e',
        priceFormat: {
          type: 'price',
          precision: pricePrecision,
          minMove: 10 ** -pricePrecision,
        },
      });

      candleSeries.setData(
        data.map((d) => ({
          time: d.time as UTCTimestamp,
          open: d.open,
          high: d.high,
          low: d.low,
          close: d.close,
        }))
      );
    } else {
      const lineColor = positive ? '#10b981' : '#f43f5e';
      const areaSeries = chart.addSeries(AreaSeries, {
        lineColor,
        topColor: positive ? 'rgba(16, 185, 129, 0.28)' : 'rgba(244, 63, 94, 0.28)',
        bottomColor: 'rgba(9, 13, 22, 0.02)',
        lineWidth: 2,
        priceFormat: {
          type: 'price',
          precision: pricePrecision,
          minMove: 10 ** -pricePrecision,
        },
      });

      areaSeries.setData(
        data.map((d) => ({
          time: d.time as UTCTimestamp,
          value: d.close,
        }))
      );
    }

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: '',
    });

    volumeSeries.priceScale().applyOptions({
      scaleMargins: {
        top: 0.78,
        bottom: 0,
      },
    });

    volumeSeries.setData(
      data.map((d) => ({
        time: d.time as UTCTimestamp,
        value: d.volume,
        color: d.close >= d.open ? 'rgba(16, 185, 129, 0.26)' : 'rgba(244, 63, 94, 0.26)',
      }))
    );

    chart.timeScale().fitContent();

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          chart.applyOptions({ width: entry.contentRect.width });
        }
      }
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      chart.remove();
    };
  }, [data, mode, positive]);

  return (
    <div
      ref={containerRef}
      className="h-[300px] w-full overflow-hidden rounded-xl border border-slate-800/80 bg-[#090d16]"
    />
  );
}
