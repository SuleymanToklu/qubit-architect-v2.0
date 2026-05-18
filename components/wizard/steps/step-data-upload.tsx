'use client';

import { useState, useCallback } from 'react';
import { useExperimentStore } from '@/lib/experiment-store';
import { parseCSV } from '@/lib/ml/preprocessing';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Upload, FileSpreadsheet, ArrowRight, Check, Info } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export function StepDataUpload() {
  const store = useExperimentStore();
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileUpload = useCallback(async (file: File) => {
    if (!file) return;
    if (!file?.name?.endsWith?.('.csv') && file?.type !== 'text/csv') {
      toast.error('Lütfen CSV dosyası yükleyin.');
      return;
    }

    store?.setLoading?.(true);
    store?.setError?.(null);
    setUploadProgress(20);

    try {
      const content = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e?.target?.result as string ?? '');
        reader.onerror = () => reject(new Error('Dosya okunamadı'));
        reader.readAsText(file);
      });

      setUploadProgress(60);

      const parsed = parseCSV(content);
      if ((parsed?.rowCount ?? 0) === 0) throw new Error('Geçerli veri bulunamadı.');

      setUploadProgress(100);

      // Generate a local session ID (no DB needed)
      const localId = `local-${Date.now()}`;
      store?.setCsvContent?.(content);
      store?.setExperimentId?.(localId);
      store?.setDatasetId?.(localId);
      store?.setDatasetInfo?.({
        headers: parsed?.headers ?? [],
        rows: parsed?.rows?.slice?.(0, 20) ?? [],
        columns: parsed?.columns ?? [],
        rowCount: parsed?.rowCount ?? 0,
        name: file.name,
      });

      // Auto-select numeric features, last categorical as target
      const cols = parsed?.columns ?? [];
      const numericCols = cols?.filter?.((c: any) => c?.type === 'numeric')?.map?.((c: any) => c?.name ?? '') ?? [];
      const categoricalCols = cols?.filter?.((c: any) => c?.type === 'categorical')?.map?.((c: any) => c?.name ?? '') ?? [];

      if (categoricalCols?.length > 0) {
        store?.setTarget?.(categoricalCols[categoricalCols.length - 1]);
        store?.setFeatures?.(numericCols);
      } else if (numericCols?.length > 1) {
        store?.setTarget?.(numericCols[numericCols.length - 1]);
        store?.setFeatures?.(numericCols?.slice?.(0, -1) ?? []);
      }

      // Auto-compute missing stats from parsed columns
      const missingStats = parsed?.columns?.map?.((col: any) => ({
        name: col?.name ?? '',
        type: col?.type ?? 'numeric',
        missingCount: col?.missingCount ?? 0,
        missingPercent: ((col?.missingCount ?? 0) / (parsed?.rowCount ?? 1) * 100)?.toFixed?.(1) ?? '0',
        mean: col?.mean,
        median: col?.median,
        mode: col?.mode,
      })) ?? [];
      store?.setMissingStats?.(missingStats);

      toast.success(`${file.name} başarıyla yüklendi!`);
    } catch (error: any) {
      console.error('Upload error:', error);
      store?.setError?.(error?.message ?? 'Yükleme hatası');
      toast.error(error?.message ?? 'Dosya yüklenemedi');
    } finally {
      store?.setLoading?.(false);
    }
  }, [store]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e?.preventDefault?.();
    setIsDragging(false);
    const file = e?.dataTransfer?.files?.[0];
    if (file) handleFileUpload(file);
  }, [handleFileUpload]);

  const handleNext = useCallback(() => {
    if (!store?.experimentId || !store?.targetColumn || (store?.selectedFeatures?.length ?? 0) === 0) {
      toast.error('Lütfen özellik ve hedef sütunlarını seçin.');
      return;
    }
    store?.setStep?.(2);
  }, [store]);

  const toggleFeature = (name: string) => {
    const current = store?.selectedFeatures ?? [];
    if (current?.includes?.(name)) {
      store?.setFeatures?.(current?.filter?.((f: string) => f !== name) ?? []);
    } else {
      store?.setFeatures?.([...current, name]);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight">Veri Yükleme ve Ön İşleme</h2>
        <p className="text-muted-foreground mt-1">Sınıflandırma veri setinizi yükleyin, özellik ve hedef sütunlarını seçin.</p>
      </div>

      {/* Upload Zone */}
      {!store?.datasetId && (
        <Card>
          <CardContent className="p-0">
            <label
              className={cn(
                'flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-xl cursor-pointer transition-all',
                isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-muted/50'
              )}
              onDragOver={(e: React.DragEvent) => { e?.preventDefault?.(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  const file = e?.target?.files?.[0];
                  if (file) handleFileUpload(file);
                }}
              />
              <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <Upload className="h-7 w-7 text-primary" />
              </div>
              <p className="font-medium text-lg">CSV dosyanızı sürükleyin veya seçin</p>
              <p className="text-sm text-muted-foreground mt-1">Sınıflandırma veri seti (CSV formatı)</p>
              {store?.isLoading && (
                <div className="w-full max-w-xs mt-6">
                  <Progress value={uploadProgress} className="h-2" />
                  <p className="text-xs text-center text-muted-foreground mt-2">İşleniyor... %{uploadProgress}</p>
                </div>
              )}
            </label>
          </CardContent>
        </Card>
      )}

      {/* Dataset Preview */}
      {store?.datasetId && (store?.headers?.length ?? 0) > 0 && (
        <>
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileSpreadsheet className="h-5 w-5 text-primary" />
                  <div>
                    <CardTitle className="text-base">{store?.datasetName ?? 'Veri Seti'}</CardTitle>
                    <CardDescription>{store?.rowCount ?? 0} satır × {store?.headers?.length ?? 0} sütun</CardDescription>
                  </div>
                </div>
                <Badge variant="secondary" className="font-mono text-xs">
                  {store?.columns?.filter?.((c: any) => c?.type === 'numeric')?.length ?? 0} sayısal, {store?.columns?.filter?.((c: any) => c?.type === 'categorical')?.length ?? 0} kategorik
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {store?.headers?.map?.((h: string, i: number) => (
                        <TableHead key={i} className="text-xs font-mono whitespace-nowrap">{h}</TableHead>
                      )) ?? []}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {store?.previewRows?.slice?.(0, 5)?.map?.((row: any, i: number) => (
                      <TableRow key={i}>
                        {row?.map?.((cell: any, j: number) => (
                          <TableCell key={j} className="text-xs font-mono py-2">
                            {cell === null ? <span className="text-destructive">NaN</span> : String(cell ?? '')}
                          </TableCell>
                        )) ?? []}
                      </TableRow>
                    )) ?? []}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Column Selection */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Feature Selection */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  Özellik Sütunları
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-xs">
                        <p>Modelin öğrenmesi için kullanılacak giriş değişkenlerini seçin. Sayısal sütunlar önerilir.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {store?.columns?.filter?.((c: any) => c?.name !== store?.targetColumn)?.map?.((col: any) => (
                  <button
                    key={col?.name}
                    onClick={() => toggleFeature(col?.name ?? '')}
                    className={cn(
                      'w-full flex items-center justify-between p-3 rounded-lg border transition-all text-left',
                      store?.selectedFeatures?.includes?.(col?.name ?? '')
                        ? 'border-primary/50 bg-primary/5'
                        : 'border-border hover:border-primary/30 hover:bg-muted/50'
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        'h-5 w-5 rounded flex items-center justify-center text-xs border',
                        store?.selectedFeatures?.includes?.(col?.name ?? '')
                          ? 'bg-primary border-primary text-primary-foreground'
                          : 'border-border'
                      )}>
                        {store?.selectedFeatures?.includes?.(col?.name ?? '') && <Check className="h-3 w-3" />}
                      </div>
                      <span className="text-sm font-medium">{col?.name ?? ''}</span>
                    </div>
                    <Badge variant="outline" className="text-xs font-mono">
                      {col?.type === 'numeric' ? 'Sayısal' : 'Kategorik'}
                    </Badge>
                  </button>
                )) ?? []}
              </CardContent>
            </Card>

            {/* Target & Normalization */}
            <div className="space-y-6">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    Hedef Sütun
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p>Modelin tahmin etmesini istediğiniz sınıf etiketi sütununu seçin.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {store?.columns?.map?.((col: any) => (
                    <button
                      key={col?.name}
                      onClick={() => {
                        store?.setTarget?.(col?.name ?? '');
                        store?.setFeatures?.(store?.selectedFeatures?.filter?.((f: string) => f !== col?.name) ?? []);
                      }}
                      className={cn(
                        'w-full flex items-center justify-between p-3 rounded-lg border transition-all text-left',
                        store?.targetColumn === col?.name
                          ? 'border-cyan-500/50 bg-cyan-500/5'
                          : 'border-border hover:border-cyan-500/30 hover:bg-muted/50'
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          'h-5 w-5 rounded-full flex items-center justify-center border',
                          store?.targetColumn === col?.name
                            ? 'bg-cyan-500 border-cyan-500'
                            : 'border-border'
                        )}>
                          {store?.targetColumn === col?.name && <div className="h-2 w-2 rounded-full bg-white" />}
                        </div>
                        <span className="text-sm font-medium">{col?.name ?? ''}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {col?.uniqueValues ? `${col?.uniqueValues?.length ?? 0} sınıf` : `Ø: ${(col?.mean ?? 0)?.toFixed?.(2)}`}
                      </span>
                    </button>
                  )) ?? []}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    Normalizasyon
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs">
                          <p>Verilerin ölçeklendirilme yöntemi. Standard Scaling genellikle önerilir.</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {[
                    { id: 'standard', name: 'Standard Scaling (Z-Score)', desc: 'Ortalama=0, Std=1 olacak şekilde ölçekler' },
                    { id: 'minmax', name: 'Min-Max Scaling', desc: 'Değerleri [0,1] aralığına ölçekler' },
                  ].map((m: any) => (
                    <button
                      key={m?.id}
                      onClick={() => store?.setNormalization?.(m?.id ?? 'standard')}
                      className={cn(
                        'w-full p-3 rounded-lg border transition-all text-left',
                        store?.normalizationMethod === m?.id
                          ? 'border-primary/50 bg-primary/5'
                          : 'border-border hover:bg-muted/50'
                      )}
                    >
                      <p className="text-sm font-medium">{m?.name ?? ''}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{m?.desc ?? ''}</p>
                    </button>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Next Button */}
          <div className="flex justify-end">
            <Button
              onClick={handleNext}
              disabled={(store?.selectedFeatures?.length ?? 0) === 0 || !store?.targetColumn}
              className="gap-2"
            >
              Devam Et
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
