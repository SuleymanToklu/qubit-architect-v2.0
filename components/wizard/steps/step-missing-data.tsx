'use client';

import { useState, useEffect, useCallback } from 'react';
import { useExperimentStore } from '@/lib/experiment-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, ArrowLeft, AlertTriangle, CheckCircle2, Info, Eraser } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export function StepMissingData() {
  const store = useExperimentStore();
  const [analyzed, setAnalyzed] = useState(false);
  const totalMissing = store?.missingStats?.reduce?.((sum: number, col: any) => sum + (col?.missingCount ?? 0), 0) ?? 0;

  const analyze = useCallback(async () => {
    // Missing stats are already computed client-side during upload (from parsed columns)
    if ((store?.missingStats?.length ?? 0) > 0) {
      setAnalyzed(true);
      return;
    }
    // Fallback: re-compute via API if store is empty
    if (!store?.csvContent) { setAnalyzed(true); return; }
    store?.setLoading?.(true);
    try {
      const res = await fetch('/api/preprocess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvContent: store.csvContent, action: 'analyze_missing' }),
      });
      const data = await res?.json?.();
      store?.setMissingStats?.(data?.missingStats ?? []);
      setAnalyzed(true);
    } catch (error: any) {
      console.error('Analyze error:', error);
      toast.error('Analiz başarısız oldu');
    } finally {
      store?.setLoading?.(false);
    }
  }, [store]);

  useEffect(() => {
    if (store?.experimentId && !analyzed) {
      analyze();
    }
  }, [store?.experimentId, analyzed, analyze]);

  const handleProcess = useCallback(async () => {
    // Strategy is stored in Zustand; no API call needed unless we need row count
    store?.setMissingProcessed?.(true);
    const totalRows = store?.rowCount ?? 0;
    toast.success(`Eksik veriler işlenecek (${store?.missingStrategy ?? 'mean'} stratejisi). ${totalRows} satır hazır.`);
  }, [store]);

  const handleNext = () => {
    if (!store?.missingProcessed && totalMissing > 0) {
      toast.error('Lütfen önce eksik verileri işleyin.');
      return;
    }
    store?.setStep?.(3);
  };

  const strategies = [
    { id: 'mean', name: 'Ortalama ile Doldur', desc: 'Eksik değerleri sütun ortalaması ile doldurur', icon: 'μ' },
    { id: 'median', name: 'Medyan ile Doldur', desc: 'Eksik değerleri sütun medyanı ile doldurur', icon: 'M̃' },
    { id: 'mode', name: 'Mod ile Doldur', desc: 'En sık görülen değerle doldurur', icon: 'Mo' },
    { id: 'drop', name: 'Satırları Sil', desc: 'Eksik değer içeren satırları tamamen kaldırır', icon: '✗' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight">Eksik Veri Analizi</h2>
        <p className="text-muted-foreground mt-1">Veri setinizdeki eksik değerleri tespit edin ve uygun strateji ile doldurun.</p>
      </div>

      {/* Summary */}
      <Card className={cn(
        'border-l-4',
        totalMissing > 0 ? 'border-l-amber-500' : 'border-l-green-500'
      )}>
        <CardContent className="p-4 flex items-center gap-4">
          {totalMissing > 0 ? (
            <AlertTriangle className="h-8 w-8 text-amber-500 flex-shrink-0" />
          ) : (
            <CheckCircle2 className="h-8 w-8 text-green-500 flex-shrink-0" />
          )}
          <div>
            <p className="font-medium">
              {totalMissing > 0
                ? `${totalMissing} eksik değer tespit edildi`
                : 'Eksik değer bulunamadı!'}
            </p>
            <p className="text-sm text-muted-foreground">
              {totalMissing > 0
                ? 'Aşağıdan bir strateji seçerek eksik değerleri işleyin.'
                : 'Veri setiniz temiz. Bir sonraki adıma geçebilirsiniz.'}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Column Details */}
      {(store?.missingStats?.length ?? 0) > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Sütun Bazlı Analiz</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {store?.missingStats?.map?.((col: any, i: number) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-muted/30">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium truncate">{col?.name ?? ''}</span>
                      <Badge variant="outline" className="text-xs">{col?.type === 'numeric' ? 'Sayısal' : 'Kategorik'}</Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-1.5">
                      <Progress
                        value={100 - parseFloat(col?.missingPercent ?? '0')}
                        className="h-1.5 flex-1"
                      />
                      <span className={cn(
                        'text-xs font-mono',
                        (col?.missingCount ?? 0) > 0 ? 'text-amber-500' : 'text-green-500'
                      )}>
                        {col?.missingCount ?? 0} eksik (%{col?.missingPercent ?? '0'})
                      </span>
                    </div>
                  </div>
                  {col?.type === 'numeric' && (
                    <div className="text-xs text-muted-foreground font-mono hidden sm:block">
                      μ={col?.mean?.toFixed?.(2) ?? '0'} | M={col?.median?.toFixed?.(2) ?? '0'}
                    </div>
                  )}
                </div>
              )) ?? []}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Strategy Selection */}
      {totalMissing > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              Doldurma Stratejisi
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild><Info className="h-4 w-4 text-muted-foreground cursor-help" /></TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Seçtiğiniz strateji tüm eksik değerlere uygulanacaktır.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-3">
              {strategies?.map?.((s: any) => (
                <button
                  key={s?.id}
                  onClick={() => { store?.setMissingStrategy?.(s?.id ?? 'mean'); store?.setMissingProcessed?.(false); }}
                  className={cn(
                    'p-4 rounded-lg border transition-all text-left',
                    store?.missingStrategy === s?.id
                      ? 'border-primary/50 bg-primary/5'
                      : 'border-border hover:bg-muted/50'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'h-9 w-9 rounded-lg flex items-center justify-center font-mono text-sm font-bold',
                      store?.missingStrategy === s?.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                    )}>
                      {s?.icon ?? ''}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{s?.name ?? ''}</p>
                      <p className="text-xs text-muted-foreground">{s?.desc ?? ''}</p>
                    </div>
                  </div>
                </button>
              )) ?? []}
            </div>
            <Button
              onClick={handleProcess}
              disabled={store?.isLoading || store?.missingProcessed}
              className="mt-4 gap-2"
            >
              <Eraser className="h-4 w-4" />
              {store?.missingProcessed ? 'Tamamlandı ✓' : 'Eksik Verileri İşle'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => store?.setStep?.(1)} className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Geri
        </Button>
        <Button onClick={handleNext} className="gap-2">
          Devam Et <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
