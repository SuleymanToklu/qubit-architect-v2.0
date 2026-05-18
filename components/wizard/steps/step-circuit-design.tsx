'use client';

import { useState, useCallback, useEffect } from 'react';
import { useExperimentStore } from '@/lib/experiment-store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { ArrowRight, ArrowLeft, CircuitBoard, Info, Zap, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import dynamic from 'next/dynamic';

const CircuitDiagram = dynamic(() => import('@/components/charts/circuit-diagram'), { ssr: false, loading: () => <div className="h-[200px] flex items-center justify-center text-muted-foreground">Devre yükleniyor...</div> });
const ProbabilityChart = dynamic(() => import('@/components/charts/probability-chart'), { ssr: false, loading: () => <div className="h-[200px] flex items-center justify-center text-muted-foreground">Grafik yükleniyor...</div> });

export function StepCircuitDesign() {
  const store = useExperimentStore();
  const [templates, setTemplates] = useState<any[]>([]);
  const [isPreviewing, setIsPreviewing] = useState(false);

  useEffect(() => {
    fetch('/api/circuit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'list_templates' }),
    })
      .then((r: Response) => r?.json?.())
      .then((data: any) => setTemplates(data?.templates ?? []))
      .catch((e: any) => console.error('Templates error:', e));
  }, []);

  const handlePreview = useCallback(async () => {
    setIsPreviewing(true);
    try {
      const res = await fetch('/api/circuit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'preview',
          templateId: store?.circuitTemplate,
          numQubits: store?.numQubits,
          numLayers: store?.numLayers,
        }),
      });
      const data = await res?.json?.();
      store?.setCircuitPreview?.(data);
    } catch (error: any) {
      console.error('Preview error:', error);
      toast.error('Önizleme başarısız');
    } finally {
      setIsPreviewing(false);
    }
  }, [store]);

  const handleNext = () => {
    store?.setStep?.(5);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight">Kuantum Devre Tasarımı</h2>
        <p className="text-muted-foreground mt-1">
          Veri kodlama için kuantum devre şablonunu seçin ve parametreleri ayarlayın.
        </p>
      </div>

      {/* Template Selection */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <CircuitBoard className="h-4 w-4 text-primary" />
            Devre Şablonu
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-3">
            {templates?.map?.((t: any) => (
              <button
                key={t?.id}
                onClick={() => { store?.setCircuitTemplate?.(t?.id ?? 'z_rotation'); store?.setCircuitPreview?.(null); }}
                className={cn(
                  'p-4 rounded-lg border transition-all text-left',
                  store?.circuitTemplate === t?.id
                    ? 'border-primary/50 bg-primary/5 ring-1 ring-primary/20'
                    : 'border-border hover:bg-muted/50'
                )}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Zap className={cn('h-4 w-4', store?.circuitTemplate === t?.id ? 'text-primary' : 'text-muted-foreground')} />
                  <span className="font-medium text-sm">{t?.name ?? ''}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{t?.description ?? ''}</p>
              </button>
            )) ?? []}
          </div>
        </CardContent>
      </Card>

      {/* Parameters */}
      <div className="max-w-sm">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              Qubit Sayısı
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild><Info className="h-4 w-4 text-muted-foreground cursor-help" /></TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p>Kuantum devredeki qubit sayısı. Fazla qubit daha karmaşık modellere olanak sağlar ama simülasyon süresi artar.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <span className="text-4xl font-display font-bold text-primary">{store?.numQubits ?? 2}</span>
              <span className="text-muted-foreground ml-1">qubit</span>
            </div>
            <Slider
              value={[store?.numQubits ?? 2]}
              onValueChange={(v: number[]) => { store?.setNumQubits?.(v?.[0] ?? 2); store?.setCircuitPreview?.(null); }}
              min={2}
              max={5}
              step={1}
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>2 (hızlı)</span>
              <span>5 (karmaşık)</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Preview Button */}
      <div className="flex justify-center">
        <Button onClick={handlePreview} loading={isPreviewing} className="gap-2" size="lg">
          <Eye className="h-4 w-4" />
          Devreyi Önizle
        </Button>
      </div>

      {/* Circuit Preview */}
      {store?.circuitPreview && (
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Kuantum Devre Diyagramı</CardTitle>
            </CardHeader>
            <CardContent>
              <CircuitDiagram
                diagram={store?.circuitPreview?.diagram}
                numQubits={store?.circuitPreview?.numQubits ?? 2}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Olasılık Dağılımı</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ProbabilityChart
                  measurements={store?.circuitPreview?.simulation?.measurements ?? {}}
                  numQubits={store?.circuitPreview?.numQubits ?? 2}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => store?.setStep?.(3)} className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Geri
        </Button>
        <Button onClick={handleNext} className="gap-2">
          Devam Et <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
