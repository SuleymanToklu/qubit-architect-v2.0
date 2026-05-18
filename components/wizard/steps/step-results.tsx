'use client';

import { useExperimentStore } from '@/lib/experiment-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Trophy, Target, Crosshair, Repeat, BarChart3, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import dynamic from 'next/dynamic';

const ComparisonBarChart = dynamic(() => import('@/components/charts/comparison-bar-chart'), { ssr: false, loading: () => <div className="h-[300px] flex items-center justify-center text-muted-foreground">Grafik yükleniyor...</div> });
const RadarChartComponent = dynamic(() => import('@/components/charts/radar-chart-component'), { ssr: false, loading: () => <div className="h-[300px] flex items-center justify-center text-muted-foreground">Grafik yükleniyor...</div> });
const TrainingCurves = dynamic(() => import('@/components/charts/training-curves'), { ssr: false, loading: () => <div className="h-[300px] flex items-center justify-center text-muted-foreground">Grafik yükleniyor...</div> });
const ConfusionMatrixChart = dynamic(() => import('@/components/charts/confusion-matrix'), { ssr: false, loading: () => <div className="h-[200px] flex items-center justify-center text-muted-foreground">Grafik yükleniyor...</div> });

const MODEL_LABELS: Record<string, string> = {
  qnn: 'QNN',
  qsvm: 'Q-SVM',
  qknn: 'Q-KNN',
  pegasos: 'PEGASOS',
  csvm: 'C-SVM',
  logreg: 'LogReg',
};

const MODEL_COLORS: Record<string, string> = {
  qnn: 'text-purple-500',
  qsvm: 'text-cyan-500',
  qknn: 'text-indigo-500',
  pegasos: 'text-rose-500',
  csvm: 'text-amber-500',
  logreg: 'text-green-500',
};

const MODEL_BG: Record<string, string> = {
  qnn: 'bg-purple-500/10',
  qsvm: 'bg-cyan-500/10',
  qknn: 'bg-indigo-500/10',
  pegasos: 'bg-rose-500/10',
  csvm: 'bg-amber-500/10',
  logreg: 'bg-green-500/10',
};

export function StepResults() {
  const store = useExperimentStore();
  const results = store?.results ?? [];

  // Find best model
  const bestModel = results?.reduce?.((best: any, r: any) => {
    if (!best || (r?.accuracy ?? 0) > (best?.accuracy ?? 0)) return r;
    return best;
  }, null);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight">Sonuç Dashboardı</h2>
        <p className="text-muted-foreground mt-1">
          Model performanslarını karşılaştırın ve en iyi modeli belirleyin.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        {results?.map?.((r: any) => {
          const isBest = r?.modelType === bestModel?.modelType;
          return (
            <Card key={r?.modelType ?? r?.id} className={cn('relative overflow-hidden', isBest && 'ring-1 ring-primary/30')}>
              {isBest && (
                <div className="absolute top-2 right-2">
                  <Badge className="bg-primary/20 text-primary border-primary/30 gap-1">
                    <Trophy className="h-3 w-3" /> En İyi
                  </Badge>
                </div>
              )}
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center', MODEL_BG?.[r?.modelType ?? ''] ?? 'bg-muted')}>
                    <span className={cn('text-xs font-bold', MODEL_COLORS?.[r?.modelType ?? ''] ?? 'text-muted-foreground')}>
                      {MODEL_LABELS?.[r?.modelType ?? ''] ?? r?.modelType ?? ''}
                    </span>
                  </div>
                  <span className="font-medium text-sm">{MODEL_LABELS?.[r?.modelType ?? ''] ?? r?.modelType ?? ''}</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-2 rounded-lg bg-muted/50">
                    <Target className="h-3.5 w-3.5 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-lg font-bold font-mono">{((r?.accuracy ?? 0) * 100)?.toFixed?.(1)}%</p>
                    <p className="text-[10px] text-muted-foreground">Accuracy</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-muted/50">
                    <Crosshair className="h-3.5 w-3.5 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-lg font-bold font-mono">{((r?.precision ?? 0) * 100)?.toFixed?.(1)}%</p>
                    <p className="text-[10px] text-muted-foreground">Precision</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-muted/50">
                    <Repeat className="h-3.5 w-3.5 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-lg font-bold font-mono">{((r?.recall ?? 0) * 100)?.toFixed?.(1)}%</p>
                    <p className="text-[10px] text-muted-foreground">Recall</p>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-muted/50">
                    <BarChart3 className="h-3.5 w-3.5 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-lg font-bold font-mono">{((r?.f1Score ?? 0) * 100)?.toFixed?.(1)}%</p>
                    <p className="text-[10px] text-muted-foreground">F1-Score</p>
                  </div>
                </div>

                <div className="mt-3 text-xs text-muted-foreground text-center">
                  Eğitim süresi: {(r?.trainingTime ?? 0)?.toFixed?.(2)}s
                </div>
              </CardContent>
            </Card>
          );
        }) ?? []}
      </div>

      {/* Charts */}
      {(results?.length ?? 0) > 0 && (
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Model Karşılaştırma</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ComparisonBarChart results={results} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Performans Radarı</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <RadarChartComponent results={results} />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Training Curves */}
      {(results?.length ?? 0) > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Eğitim Eğrileri</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <TrainingCurves results={results} />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Confusion Matrices */}
      {(results?.length ?? 0) > 0 && (
        <div className="grid sm:grid-cols-3 gap-4">
          {results?.map?.((r: any) => (
            <Card key={`cm-${r?.modelType ?? r?.id}`}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">{MODEL_LABELS?.[r?.modelType ?? ''] ?? ''} - Confusion Matrix</CardTitle>
              </CardHeader>
              <CardContent>
                <ConfusionMatrixChart matrix={r?.confusionMatrix ?? []} />
              </CardContent>
            </Card>
          )) ?? []}
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => store?.setStep?.(5)} className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Geri
        </Button>
        <Button variant="outline" onClick={() => store?.reset?.()} className="gap-2">
          <RefreshCw className="h-4 w-4" /> Yeni Deney Başlat
        </Button>
      </div>
    </div>
  );
}
