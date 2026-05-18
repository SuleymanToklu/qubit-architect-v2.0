'use client';

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

interface ProbabilityChartProps {
  measurements: Record<string, number>;
  numQubits: number;
}

export default function ProbabilityChart({ measurements, numQubits }: ProbabilityChartProps) {
  const safeMeasurements = measurements ?? {};
  const total = Object.values(safeMeasurements)?.reduce?.((s: number, v: number) => s + v, 0) ?? 1;
  
  const chartData = Object.entries(safeMeasurements)
    ?.sort?.((a: any, b: any) => (a?.[0] ?? '').localeCompare(b?.[0] ?? ''))
    ?.map?.(([state, count]: [string, number]) => ({
      state: `|${state}\u27E9`,
      probability: parseFloat(((count / (total || 1)) * 100)?.toFixed?.(1) ?? '0'),
    })) ?? [];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} margin={{ top: 10, right: 10, bottom: 30, left: 10 }}>
        <XAxis
          dataKey="state"
          tickLine={false}
          tick={{ fontSize: 10 }}
          interval={0}
        />
        <YAxis
          tickLine={false}
          tick={{ fontSize: 10 }}
          label={{ value: 'Olas\u0131l\u0131k (%)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 11 } }}
        />
        <Tooltip contentStyle={{ fontSize: 11 }} />
        <Bar dataKey="probability" fill="#06B6D4" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
