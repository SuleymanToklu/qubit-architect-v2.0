'use client';

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';

const MODEL_LABELS: Record<string, string> = {
  qnn: 'QNN',
  qsvm: 'Q-SVM',
  csvm: 'C-SVM',
};

const COLORS = ['#7C3AED', '#06B6D4', '#F59E0B'];

interface TrainingCurvesProps {
  results: any[];
}

export default function TrainingCurves({ results }: TrainingCurvesProps) {
  // Merge training histories
  const maxEpochs = Math.max(...(results ?? [])?.map?.((r: any) => r?.trainingHistory?.length ?? 0) ?? [0]);
  
  const chartData = Array.from({ length: maxEpochs })?.map?.((_: any, i: number) => {
    const entry: any = { epoch: i + 1 };
    (results ?? [])?.forEach?.((r: any, rIdx: number) => {
      const history = r?.trainingHistory ?? [];
      const point = history?.[i];
      const label = MODEL_LABELS?.[r?.modelType ?? ''] ?? r?.modelType ?? '';
      entry[`${label} Accuracy`] = point ? parseFloat(((point?.accuracy ?? 0) * 100)?.toFixed?.(1) ?? '0') : null;
      entry[`${label} Loss`] = point ? parseFloat((point?.loss ?? 0)?.toFixed?.(3) ?? '0') : null;
    });
    return entry;
  }) ?? [];

  const lineKeys = (results ?? [])?.map?.((r: any) => MODEL_LABELS?.[r?.modelType ?? ''] ?? r?.modelType ?? '') ?? [];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={chartData} margin={{ top: 10, right: 10, bottom: 30, left: 10 }}>
        <XAxis
          dataKey="epoch"
          tickLine={false}
          tick={{ fontSize: 10 }}
          label={{ value: 'Epoch', position: 'insideBottom', offset: -15, style: { textAnchor: 'middle', fontSize: 11 } }}
        />
        <YAxis
          tickLine={false}
          tick={{ fontSize: 10 }}
          label={{ value: 'Accuracy (%)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fontSize: 11 } }}
        />
        <Tooltip contentStyle={{ fontSize: 11 }} />
        <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11 }} />
        {lineKeys?.map?.((key: string, idx: number) => (
          <Line
            key={key}
            type="monotone"
            dataKey={`${key} Accuracy`}
            stroke={COLORS?.[idx] ?? '#7C3AED'}
            strokeWidth={2}
            dot={false}
            connectNulls
          />
        )) ?? []}
      </LineChart>
    </ResponsiveContainer>
  );
}
