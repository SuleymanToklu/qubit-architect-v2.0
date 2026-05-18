'use client';

import { useState, useCallback } from 'react';
import { useExperimentStore } from '@/lib/experiment-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { ArrowRight, ArrowLeft, Shrink, Info, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import dynamic from 'next/dynamic';

const ScatterChart = dynamic(() => import('@/components/charts/scatter-chart'), { ssr: false, loading: () => <div className="h-[300px] flex items-center justify-center text-muted-foreground">Grafik yükleniyor...</div> });
const BarChartComponent = dynamic(() => import('@/components/charts/variance-chart'), { ssr: false, loading: () => <div className="h-[200px] flex items-center justify-center text-muted-foreground">Grafik yükleniyor...</div> });

export function StepDimensionality() {
  const store = useExperimentStore();
  const [isReducing, setIsReducing] = useState(false);
  const maxComponents = Math.min((store?.selectedFeatures?.length ?? 2), 5);

  const handleReduce = useCallback(async () => {
    setIsReducing(true);
    store?.setLoading?.(true);
    try {
      const res = await fetch('/api/reduce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          csvContent: store?.csvContent,
          featureColumns: store?.selectedFeatures,
          targetColumn: store?.targetColumn,
          normalizationMethod: store?.normalizationMethod,
          missingStrategy: store?.missingStrategy,
          method: store?.reductionMethod,
          numComponents: store?.numComponents,
        }),
      });
      const data = await res?.json?.();
      if (data?.error) throw new Error(data.error);
      store?.setReductionResult?.(data);
      toast.success('Boyut indirgeme tamamlandı!');
    } catch (error: any) {
      console.error('Reduction error:', error);
      toast.error(error?.message ?? 'Boyut indirgeme başarısız');
    } finally {
      setIsReducing(false);
      store?.setLoading?.(false);
    }
  }, [store]);

  const handleNext = () => {
    store?.setStep?.(4);
  };

  const methods = [
    {
      id: 'pca',
      name: 'PCA',
      fullName: 'Principal Component Analysis',
      desc: 'Varyansı maksimize eden yönleri bulur. Etiket bilgisi kullanmaz.',
    },
    {
      id: 'lda',
      name: 'LDA',
      fullName: 'Linear Discriminant Analysis',
      desc: 'Sınıflar arası ayrımı maksimize eder. Etiket bilgisi kullanır.',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight">Boyut İndirgeme</h2>
        <p className="text-muted-foreground mt-1">
          Yüksek boyutlu veriyi daha az boyuta indirin. Bu adım kuantum devredeki qubit sayısını etkiler.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Method Selection */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Shrink className="h-4 w-4 text-primary" />
              Yöntem Seçimi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {methods?.map?.((m: any) => (
              <button
                key={m?.id}
                onClick={() => { store?.setReductionMethod?.(m?.id ?? 'pca'); store?.setReductionResult?.(null); }}
                className={cn(
                  'w-full p-4 rounded-lg border transition-all text-left',
                  store?.reductionMethod === m?.id
                    ? 'border-primary/50 bg-primary/5'
                    : 'border-border hover:bg-muted/50'
                )}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono font-bold text-sm">{m?.name ?? ''}</span>
                  <Badge variant="outline" className="text-xs">{m?.fullName ?? ''}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">{m?.desc ?? ''}</p>
              </button>
            )) ?? []}
          </CardContent>
        </Card>

        {/* Component Count */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              Komponent Sayısı
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild><Info className="h-4 w-4 text-muted-foreground cursor-help" /></TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Verinin kaç boyuta indirgenmesi gerektiğini belirler. 2-3 boyut görselleştirme için idealdir.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <span className="text-4xl font-display font-bold text-primary">{store?.numComponents ?? 2}</span>
              <span className="text-muted-foreground ml-1">komponent</span>
            </div>
            <Slider
              value={[store?.numComponents ?? 2]}
              onValueChange={(v: number[]) => { store?.setNumComponents?.(v?.[0] ?? 2); store?.setReductionResult?.(null); }}
              min={2}
              max={maxComponents}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>2 (minimum)</span>
              <span>{maxComponents} (maksimum)</span>
            </div>
            <Button
              onClick={handleReduce}
              disabled={isReducing}
              loading={isReducing}
              className="w-full gap-2"
            >
              <BarChart3 className="h-4 w-4" />
              Boyut İndirgemeyi Çalıştır
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      {store?.reductionResult && (
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">2D Scatter Plot</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ScatterChart
                  data={store?.reductionResult?.transformed ?? []}
                  labels={store?.reductionResult?.labels ?? []}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Açıklanan Varyans</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <BarChartComponent
                  data={store?.reductionResult?.explainedVariance ?? []}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => store?.setStep?.(2)} className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Geri
        </Button>
        <Button onClick={handleNext} className="gap-2">
          Devam Et <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
