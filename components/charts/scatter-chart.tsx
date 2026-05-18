'use client';

import { ResponsiveContainer, ScatterChart as RScatterChart, Scatter, XAxis, YAxis, Tooltip, Legend } from 'recharts';

const COLORS = ['#7C3AED', '#06B6D4', '#F59E0B', '#EF4444', '#10B981'];

interface ScatterChartProps {
  data: number[][];
  labels: number[];
}

export default function ScatterChart({ data, labels }: ScatterChartProps) {
  const safeData = data ?? [];
  const safeLabels = labels ?? [];
  const uniqueLabels = [...new Set(safeLabels)]?.sort?.() ?? [];

  const datasets = uniqueLabels?.map?.((label: number, idx: number) => {
    const points = safeData
      ?.map?.((point: number[], i: number) => {
        if ((safeLabels?.[i] ?? -1) === label) {
          return { x: point?.[0] ?? 0, y: point?.[1] ?? 0 };
        }
        return null;
      })
      ?.filter?.((p: any) => p !== null) ?? [];
    return { label, points, color: COLORS?.[idx % COLORS.length] ?? '#7C3AED' };
  }) ?? [];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RScatterChart margin={{ top: 10, right: 10, bottom: 30, left: 10 }}>
        <XAxis
          type="number"
          dataKey="x"
          tickLine={false}
          tick={{ fontSize: 10 }}
          label={{ value: 'Komponent 1', position: 'insideBottom', offset: -15, style: { textAnchor: 'middle', fontSize: 11 } }}
        />
        <YAxis
          type="number"
          dataKey="y"
          tickLine={false}
          tick={{ fontSize: 10 }}
          label={{ value: 'Komponent 2', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 11 } }}
        />
        <Tooltip contentStyle={{ fontSize: 11 }} />
        <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11 }} />
        {datasets?.map?.((ds: any) => (
          <Scatter
            key={ds?.label}
            name={`S\u0131n\u0131f ${ds?.label}`}
            data={ds?.points ?? []}
            fill={ds?.color ?? '#7C3AED'}
            opacity={0.7}
          />
        )) ?? []}
      </RScatterChart>
    </ResponsiveContainer>
  );
}
