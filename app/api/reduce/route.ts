export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server';
import { parseCSV, handleMissingData, normalizeData, extractNumericMatrix, labelEncode } from '@/lib/ml/preprocessing';
import { pca, lda } from '@/lib/ml/dimensionality-reduction';

export async function POST(request: NextRequest) {
  try {
    const body = await request?.json?.();
    const {
      csvContent,
      featureColumns,
      targetColumn,
      normalizationMethod,
      missingStrategy,
      method,
      numComponents,
    } = body ?? {};

    if (!csvContent) {
      return NextResponse.json({ error: 'csvContent gerekli' }, { status: 400 });
    }

    const parsed = parseCSV(csvContent);
    const processedRows = handleMissingData(parsed?.rows ?? [], parsed?.columns ?? [], missingStrategy ?? 'mean');

    const featureCols: string[] = featureColumns ?? [];
    const featureIndices = featureCols
      ?.map?.((name: string) => parsed?.headers?.indexOf?.(name) ?? -1)
      ?.filter?.((i: number) => i >= 0) ?? [];
    const targetIdx = parsed?.headers?.indexOf?.(targetColumn ?? '') ?? -1;

    if ((featureIndices?.length ?? 0) === 0) {
      return NextResponse.json({ error: 'Özellik sütunları seçilmedi' }, { status: 400 });
    }

    let numericData = extractNumericMatrix(processedRows, featureIndices);
    const { normalized } = normalizeData(numericData, normalizationMethod ?? 'standard');
    numericData = normalized;

    const nComp = Math.min(numComponents ?? 2, featureIndices?.length ?? 2);

    let result;
    if (method === 'lda' && targetIdx >= 0) {
      const { labels } = labelEncode(processedRows, targetIdx);
      result = lda(numericData, labels, nComp);
    } else {
      result = pca(numericData, nComp);
    }

    let colorLabels: number[] = [];
    if (targetIdx >= 0) {
      const { labels } = labelEncode(processedRows, targetIdx);
      colorLabels = labels;
    }

    return NextResponse.json({
      transformed: result?.transformed?.slice?.(0, 500) ?? [],
      explainedVariance: result?.explainedVariance ?? [],
      labels: colorLabels?.slice?.(0, 500) ?? [],
      numComponents: nComp,
    });
  } catch (error: any) {
    console.error('Reduction error:', error);
    return NextResponse.json({ error: error?.message ?? 'Boyut indirgeme başarısız' }, { status: 500 });
  }
}
