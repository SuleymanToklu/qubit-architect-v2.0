'use client';

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

const MODEL_LABELS: Record<string, string> = {
  qnn: 'QNN',
  qsvm: 'Q-SVM',
  csvm: 'C-SVM',
};

interface ComparisonBarChartProps {
  results: any[];
}

export default function ComparisonBarChart({ results }: ComparisonBarChartProps) {
  const metrics = ['accuracy', 'precision', 'recall', 'f1Score'];
  const metricLabels: Record<string, string> = {
    accuracy: 'Accuracy',
    precision: 'Precision',
    recall: 'Recall',
    f1Score: 'F1-Score',
  };

  const chartData = metrics?.map?.((metric: string) => {
    const entry: any = { metric: metricLabels?.[metric] ?? metric };
    (results ?? [])?.forEach?.((r: any) => {
      entry[MODEL_LABELS?.[r?.modelType ?? ''] ?? r?.modelType ?? ''] = parseFloat(((r?.[metric] ?? 0) * 100)?.toFixed?.(1) ?? '0');
    });
    return entry;
  }) ?? [];

  const colors = ['#7C3AED', '#06B6D4', '#F59E0B'];
  const modelKeys = (results ?? [])?.map?.((r: any) => MODEL_LABELS?.[r?.modelType ?? ''] ?? r?.modelType ?? '') ?? [];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData} margin={{ top: 10, right: 10, bottom: 30, left: 10 }}>
        <XAxis
          dataKey="metric"
          tickLine={false}
          tick={{ fontSize: 10 }}
        />
        <YAxis
          tickLine={false}
          tick={{ fontSize: 10 }}
          domain={[0, 100]}
          label={{ value: 'Skor (%)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 11 } }}
        />
        <Tooltip contentStyle={{ fontSize: 11 }} />
        <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11 }} />
        {modelKeys?.map?.((key: string, idx: number) => (
          <Bar key={key} dataKey={key} fill={colors?.[idx] ?? '#7C3AED'} radius={[4, 4, 0, 0]} />
        )) ?? []}
      </BarChart>
    </ResponsiveContainer>
  );
}
