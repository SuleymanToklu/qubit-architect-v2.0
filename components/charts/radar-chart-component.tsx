'use client';

import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Tooltip } from 'recharts';

const MODEL_LABELS: Record<string, string> = {
  qnn: 'QNN',
  qsvm: 'Q-SVM',
  csvm: 'C-SVM',
};

const COLORS = ['#7C3AED', '#06B6D4', '#F59E0B'];

interface RadarChartComponentProps {
  results: any[];
}

export default function RadarChartComponent({ results }: RadarChartComponentProps) {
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

  const modelKeys = (results ?? [])?.map?.((r: any) => MODEL_LABELS?.[r?.modelType ?? ''] ?? r?.modelType ?? '') ?? [];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart data={chartData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
        <PolarGrid />
        <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10 }} />
        <PolarRadiusAxis tick={{ fontSize: 9 }} domain={[0, 100]} />
        <Tooltip contentStyle={{ fontSize: 11 }} />
        <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11 }} />
        {modelKeys?.map?.((key: string, idx: number) => (
          <Radar
            key={key}
            name={key}
            dataKey={key}
            stroke={COLORS?.[idx] ?? '#7C3AED'}
            fill={COLORS?.[idx] ?? '#7C3AED'}
            fillOpacity={0.15}
          />
        )) ?? []}
      </RadarChart>
    </ResponsiveContainer>
  );
}
