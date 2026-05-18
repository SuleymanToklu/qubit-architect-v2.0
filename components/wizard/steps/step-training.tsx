'use client';

import { useState, useCallback } from 'react';
import { useExperimentStore } from '@/lib/experiment-store';
import { parseCSV, handleMissingData, normalizeData, extractNumericMatrix, labelEncode } from '@/lib/ml/preprocessing';
import { pca, lda } from '@/lib/ml/dimensionality-reduction';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, ArrowLeft, Brain, Cpu, Atom, Play, Loader2, Network, Zap, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export function StepTraining() {
  const store = useExperimentStore();
  const [isTraining, setIsTraining] = useState(false);
  const [progress, setProgress] = useState(0);

  const modelOptions = [
    {
      id: 'qnn',
      name: 'Quantum Neural Network',
      shortName: 'QNN',
      icon: Atom,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      desc: 'Variasyonel kuantum sınıflandırıcı. Parametreli kuantum kapıları kullanır.',
    },
    {
      id: 'qsvm',
      name: 'Quantum SVM',
      shortName: 'Q-SVM',
      icon: Cpu,
      color: 'text-cyan-500',
      bgColor: 'bg-cyan-500/10',
      desc: 'Kuantum çekirdek fonksiyonu ile SVM. Kuantum avantajı arar.',
    },
    {
      id: 'qknn',
      name: 'Quantum KNN',
      shortName: 'Q-KNN',
      icon: Network,
      color: 'text-indigo-500',
      bgColor: 'bg-indigo-500/10',
      desc: 'Kuantum çekirdek mesafesiyle K en yakın komşu sınıflandırması.',
    },
    {
      id: 'pegasos',
      name: 'PEGASOS SVM',
      shortName: 'PEGASOS',
      icon: Zap,
      color: 'text-rose-500',
      bgColor: 'bg-rose-500/10',
      desc: 'Stokastik alt-gradyan (SGD) ile primal SVM. Büyük veri için hızlı.',
    },
    {
      id: 'csvm',
      name: 'Classical SVM',
      shortName: 'C-SVM',
      icon: Brain,
      color: 'text-amber-500',
      bgColor: 'bg-amber-500/10',
      desc: 'Klasik destek vektör makinesi. Karşılaştırma için taban çizgisi.',
    },
    {
      id: 'logreg',
      name: 'Logistic Regression',
      shortName: 'LogReg',
      icon: TrendingUp,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
      desc: 'Gradyan inişli lojistik regresyon. Klasik hızlı taban çizgisi.',
    },
  ];

  const toggleModel = (id: string) => {
    const current = store?.selectedModels ?? [];
    if (current?.includes?.(id)) {
      if ((current?.length ?? 0) > 1) {
        store?.setSelectedModels?.(current?.filter?.((m: string) => m !== id) ?? []);
      }
    } else {
      store?.setSelectedModels?.([...current, id]);
    }
  };

  const handleTrain = useCallback(async () => {
    setIsTraining(true);
    setProgress(0);
    store?.setTrainingStatus?.('training');

    const interval = setInterval(() => {
      setProgress((p: number) => Math.min(p + 4, 85));
    }, 400);

    try {
      // Process data client-side to avoid sending large CSV payloads to Vercel
      const csvContent = store?.csvContent ?? '';
      if (!csvContent) throw new Error('Veri bulunamadı. Lütfen CSV dosyasını tekrar yükleyin.');

      const parsed = parseCSV(csvContent);
      const processedRows = handleMissingData(parsed?.rows ?? [], parsed?.columns ?? [], store?.missingStrategy ?? 'mean');

      const featureCols = store?.selectedFeatures ?? [];
      const featureIndices = featureCols
        .map((name: string) => parsed?.headers?.indexOf?.(name) ?? -1)
        .filter((i: number) => i >= 0);
      const targetIdx = parsed?.headers?.indexOf?.(store?.targetColumn ?? '') ?? -1;

      if (featureIndices.length === 0 || targetIdx < 0) {
        throw new Error('Özellik veya hedef sütunları yapılandırılmamış.');
      }

      let numericData = extractNumericMatrix(processedRows, featureIndices);
      const { normalized } = normalizeData(numericData, store?.normalizationMethod ?? 'standard');
      numericData = normalized;

      const { labels, classes } = labelEncode(processedRows, targetIdx);

      let finalData = numericData;
      if (store?.reductionMethod && store?.numComponents) {
        const nComp = Math.min(store.numComponents, featureIndices.length);
        if (store.reductionMethod === 'lda') {
          const result = lda(numericData, labels, nComp);
          finalData = result?.transformed ?? numericData;
        } else {
          const result = pca(numericData, nComp);
          finalData = result?.transformed ?? numericData;
        }
      }

      setProgress(40);

      const res = await fetch('/api/train', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          processedData: finalData,
          labels,
          classes,
          circuitTemplate: store?.circuitTemplate,
          numQubits: store?.numQubits,
          numLayers: store?.numLayers,
          models: store?.selectedModels,
          modelConfigs: store?.modelConfigs,
        }),
      });

      let data: any;
      if (!res.ok) {
        const text = await res.text();
        const msg = text.toLowerCase().includes('request entity') || text.toLowerCase().includes('too large')
          ? 'Veri seti çok büyük. Daha az özellik seçin veya daha küçük bir veri seti kullanın.'
          : `Sunucu hatası: ${res.status}`;
        throw new Error(msg);
      }
      try {
        data = await res.json();
      } catch {
        throw new Error('Sunucudan geçersiz yanıt alındı.');
      }

      if (data?.error) throw new Error(data.error);

      clearInterval(interval);
      setProgress(100);
      store?.setResults?.(data?.results ?? []);
      store?.setClasses?.(data?.classes ?? classes ?? []);
      store?.setTrainingStatus?.('completed');
      toast.success('Eğitim tamamlandı!');
    } catch (error: any) {
      console.error('Training error:', error);
      clearInterval(interval);
      store?.setTrainingStatus?.('error');
      toast.error(error?.message ?? 'Eğitim başarısız oldu');
    } finally {
      setIsTraining(false);
    }
  }, [store]);

  const handleNext = () => {
    if ((store?.results?.length ?? 0) === 0) {
      toast.error('Lütfen önce modelleri eğitin.');
      return;
    }
    store?.setStep?.(6);
  };

  const qnnSelected = store?.selectedModels?.includes?.('qnn');
  const qsvmSelected = store?.selectedModels?.includes?.('qsvm');
  const qknnSelected = store?.selectedModels?.includes?.('qknn');
  const pegasosSelected = store?.selectedModels?.includes?.('pegasos');
  const csvmSelected = store?.selectedModels?.includes?.('csvm');
  const logregSelected = store?.selectedModels?.includes?.('logreg');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight">Model Seçimi ve Eğitimi</h2>
        <p className="text-muted-foreground mt-1">
          Eğitmek istediğiniz modelleri seçin ve parametreleri ayarlayın.
        </p>
      </div>

      {/* Model Selection */}
      <div className="grid sm:grid-cols-3 gap-4">
        {modelOptions?.map?.((model: any) => {
          const Icon = model?.icon ?? Brain;
          const isSelected = store?.selectedModels?.includes?.(model?.id ?? '') ?? false;
          return (
            <Card
              key={model?.id}
              className={cn(
                'cursor-pointer transition-all',
                isSelected ? 'ring-1 ring-primary/30 bg-primary/5' : 'hover:bg-muted/50'
              )}
              onClick={() => toggleModel(model?.id ?? '')}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center', model?.bgColor ?? 'bg-muted')}>
                    <Icon className={cn('h-5 w-5', model?.color ?? 'text-muted-foreground')} />
                  </div>
                  <Switch checked={isSelected} onCheckedChange={() => toggleModel(model?.id ?? '')} />
                </div>
                <h3 className="font-medium text-sm">{model?.name ?? ''}</h3>
                <p className="text-xs text-muted-foreground mt-1">{model?.desc ?? ''}</p>
              </CardContent>
            </Card>
          );
        }) ?? []}
      </div>

      {/* Parameter Panels */}
      <div className="grid md:grid-cols-3 gap-4">
        {qnnSelected && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Atom className="h-4 w-4 text-purple-500" />
                QNN Parametreleri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span>Learning Rate</span>
                  <span className="font-mono text-primary">{store?.modelConfigs?.qnn?.learningRate ?? 0.1}</span>
                </div>
                <Slider
                  value={[store?.modelConfigs?.qnn?.learningRate ?? 0.1]}
                  onValueChange={(v: number[]) => store?.setModelConfig?.('qnn', { ...(store?.modelConfigs?.qnn ?? {}), learningRate: v?.[0] ?? 0.1 })}
                  min={0.01} max={1.0} step={0.01}
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span>Epoch Sayısı</span>
                  <span className="font-mono text-primary">{store?.modelConfigs?.qnn?.epochs ?? 20}</span>
                </div>
                <Slider
                  value={[store?.modelConfigs?.qnn?.epochs ?? 20]}
                  onValueChange={(v: number[]) => store?.setModelConfig?.('qnn', { ...(store?.modelConfigs?.qnn ?? {}), epochs: v?.[0] ?? 20 })}
                  min={5} max={50} step={5}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {qsvmSelected && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Cpu className="h-4 w-4 text-cyan-500" />
                Q-SVM Parametreleri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span>C (Regularizasyon)</span>
                  <span className="font-mono text-primary">{store?.modelConfigs?.qsvm?.C ?? 1.0}</span>
                </div>
                <Slider
                  value={[store?.modelConfigs?.qsvm?.C ?? 1.0]}
                  onValueChange={(v: number[]) => store?.setModelConfig?.('qsvm', { ...(store?.modelConfigs?.qsvm ?? {}), C: v?.[0] ?? 1.0 })}
                  min={0.1} max={10} step={0.1}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {qknnSelected && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Network className="h-4 w-4 text-indigo-500" />
                Q-KNN Parametreleri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span>K (Komşu Sayısı)</span>
                  <span className="font-mono text-primary">{store?.modelConfigs?.qknn?.k ?? 5}</span>
                </div>
                <Slider
                  value={[store?.modelConfigs?.qknn?.k ?? 5]}
                  onValueChange={(v: number[]) => store?.setModelConfig?.('qknn', { ...(store?.modelConfigs?.qknn ?? {}), k: v?.[0] ?? 5 })}
                  min={1} max={15} step={1}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {pegasosSelected && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Zap className="h-4 w-4 text-rose-500" />
                PEGASOS Parametreleri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span>Lambda (Reg.)</span>
                  <span className="font-mono text-primary">{store?.modelConfigs?.pegasos?.lambda ?? 0.01}</span>
                </div>
                <Slider
                  value={[store?.modelConfigs?.pegasos?.lambda ?? 0.01]}
                  onValueChange={(v: number[]) => store?.setModelConfig?.('pegasos', { ...(store?.modelConfigs?.pegasos ?? {}), lambda: v?.[0] ?? 0.01 })}
                  min={0.001} max={1} step={0.001}
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span>İterasyon</span>
                  <span className="font-mono text-primary">{store?.modelConfigs?.pegasos?.maxIterations ?? 1000}</span>
                </div>
                <Slider
                  value={[store?.modelConfigs?.pegasos?.maxIterations ?? 1000]}
                  onValueChange={(v: number[]) => store?.setModelConfig?.('pegasos', { ...(store?.modelConfigs?.pegasos ?? {}), maxIterations: v?.[0] ?? 1000 })}
                  min={100} max={5000} step={100}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {csvmSelected && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Brain className="h-4 w-4 text-amber-500" />
                C-SVM Parametreleri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span>C (Regularizasyon)</span>
                  <span className="font-mono text-primary">{store?.modelConfigs?.csvm?.C ?? 1.0}</span>
                </div>
                <Slider
                  value={[store?.modelConfigs?.csvm?.C ?? 1.0]}
                  onValueChange={(v: number[]) => store?.setModelConfig?.('csvm', { ...(store?.modelConfigs?.csvm ?? {}), C: v?.[0] ?? 1.0 })}
                  min={0.1} max={10} step={0.1}
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span>Gamma (RBF)</span>
                  <span className="font-mono text-primary">{store?.modelConfigs?.csvm?.gamma ?? 0.5}</span>
                </div>
                <Slider
                  value={[store?.modelConfigs?.csvm?.gamma ?? 0.5]}
                  onValueChange={(v: number[]) => store?.setModelConfig?.('csvm', { ...(store?.modelConfigs?.csvm ?? {}), gamma: v?.[0] ?? 0.5 })}
                  min={0.01} max={5} step={0.01}
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span>Kernel</span>
                  <span className="font-mono text-primary">{store?.modelConfigs?.csvm?.kernel ?? 'rbf'}</span>
                </div>
                <div className="flex gap-2">
                  {['rbf', 'linear'].map((k: string) => (
                    <Button
                      key={k}
                      variant={store?.modelConfigs?.csvm?.kernel === k ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => store?.setModelConfig?.('csvm', { ...(store?.modelConfigs?.csvm ?? {}), kernel: k })}
                      className="flex-1 text-xs"
                    >
                      {k?.toUpperCase?.()}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {logregSelected && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                LogReg Parametreleri
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span>Learning Rate</span>
                  <span className="font-mono text-primary">{store?.modelConfigs?.logreg?.learningRate ?? 0.1}</span>
                </div>
                <Slider
                  value={[store?.modelConfigs?.logreg?.learningRate ?? 0.1]}
                  onValueChange={(v: number[]) => store?.setModelConfig?.('logreg', { ...(store?.modelConfigs?.logreg ?? {}), learningRate: v?.[0] ?? 0.1 })}
                  min={0.001} max={1} step={0.001}
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span>Epoch Sayısı</span>
                  <span className="font-mono text-primary">{store?.modelConfigs?.logreg?.epochs ?? 50}</span>
                </div>
                <Slider
                  value={[store?.modelConfigs?.logreg?.epochs ?? 50]}
                  onValueChange={(v: number[]) => store?.setModelConfig?.('logreg', { ...(store?.modelConfigs?.logreg ?? {}), epochs: v?.[0] ?? 50 })}
                  min={10} max={200} step={10}
                />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span>L2 Regularizasyon</span>
                  <span className="font-mono text-primary">{store?.modelConfigs?.logreg?.l2 ?? 0.01}</span>
                </div>
                <Slider
                  value={[store?.modelConfigs?.logreg?.l2 ?? 0.01]}
                  onValueChange={(v: number[]) => store?.setModelConfig?.('logreg', { ...(store?.modelConfigs?.logreg ?? {}), l2: v?.[0] ?? 0.01 })}
                  min={0} max={1} step={0.01}
                />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Training Button */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-6 text-center">
          {isTraining && (
            <div className="mb-4">
              <Progress value={progress} className="h-3 mb-2" />
              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Modeller eğitiliyor... %{progress}
              </div>
            </div>
          )}
          {store?.trainingStatus === 'completed' && (
            <div className="mb-4">
              <Badge className="bg-green-500/20 text-green-500 border-green-500/30">Eğitim Tamamlandı ✓</Badge>
            </div>
          )}
          <Button
            onClick={handleTrain}
            disabled={isTraining || (store?.selectedModels?.length ?? 0) === 0}
            size="lg"
            className="gap-2"
          >
            {isTraining ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            {store?.trainingStatus === 'completed' ? 'Yeniden Eğit' : 'Eğitimi Başlat'}
          </Button>
          <p className="text-xs text-muted-foreground mt-3">
            {store?.selectedModels?.length ?? 0} model seçili • Qubit: {store?.numQubits ?? 2}
          </p>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => store?.setStep?.(4)} className="gap-2">
          <ArrowLeft className="h-4 w-4" /> Geri
        </Button>
        <Button onClick={handleNext} disabled={(store?.results?.length ?? 0) === 0} className="gap-2">
          Sonuçları Gör <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
