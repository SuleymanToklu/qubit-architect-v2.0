'use client';

import { cn } from '@/lib/utils';

interface ConfusionMatrixChartProps {
  matrix: number[][];
}

export default function ConfusionMatrixChart({ matrix }: ConfusionMatrixChartProps) {
  const safeMatrix = matrix ?? [[0, 0], [0, 0]];
  const maxVal = Math.max(...(safeMatrix?.flat?.() ?? [0]), 1);
  const labels = ['0', '1'];

  return (
    <div className="flex flex-col items-center">
      <div className="text-[10px] text-muted-foreground mb-2">Tahmin</div>
      <div className="flex">
        <div className="flex flex-col items-center justify-center mr-2">
          <div className="text-[10px] text-muted-foreground rotate-[-90deg] whitespace-nowrap">Gerçek</div>
        </div>
        <div className="space-y-1">
          {/* Header */}
          <div className="flex gap-1">
            <div className="h-8 w-8" />
            {labels?.map?.((l: string) => (
              <div key={`h-${l}`} className="h-8 w-16 flex items-center justify-center text-xs font-mono text-muted-foreground">
                {l}
              </div>
            )) ?? []}
          </div>
          {/* Rows */}
          {safeMatrix?.map?.((row: number[], i: number) => (
            <div key={i} className="flex gap-1">
              <div className="h-16 w-8 flex items-center justify-center text-xs font-mono text-muted-foreground">
                {labels?.[i] ?? i}
              </div>
              {row?.map?.((val: number, j: number) => {
                const intensity = maxVal > 0 ? (val / maxVal) : 0;
                const isDiagonal = i === j;
                return (
                  <div
                    key={`${i}-${j}`}
                    className={cn(
                      'h-16 w-16 rounded-lg flex flex-col items-center justify-center transition-all',
                      isDiagonal ? 'bg-primary/20 ring-1 ring-primary/30' : 'bg-muted/50'
                    )}
                    style={{ opacity: 0.4 + intensity * 0.6 }}
                  >
                    <span className="text-lg font-bold font-mono">{val}</span>
                  </div>
                );
              }) ?? []}
            </div>
          )) ?? []}
        </div>
      </div>
    </div>
  );
}
