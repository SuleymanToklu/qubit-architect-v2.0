export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server';
import { parseCSV, handleMissingData } from '@/lib/ml/preprocessing';

export async function POST(request: NextRequest) {
  try {
    const body = await request?.json?.();
    const { csvContent, action, strategy } = body ?? {};

    if (!csvContent) {
      return NextResponse.json({ error: 'csvContent gerekli' }, { status: 400 });
    }

    const parsed = parseCSV(csvContent);

    if (action === 'analyze_missing') {
      const missingStats = parsed?.columns?.map?.((col: any) => ({
        name: col?.name ?? '',
        type: col?.type ?? 'numeric',
        missingCount: col?.missingCount ?? 0,
        missingPercent: ((col?.missingCount ?? 0) / (parsed?.rowCount ?? 1) * 100)?.toFixed?.(1) ?? '0',
        mean: col?.mean,
        median: col?.median,
        mode: col?.mode,
      })) ?? [];

      return NextResponse.json({ missingStats, totalRows: parsed?.rowCount ?? 0 });
    }

    if (action === 'handle_missing') {
      const processedRows = handleMissingData(parsed?.rows ?? [], parsed?.columns ?? [], strategy ?? 'mean');
      return NextResponse.json({
        success: true,
        originalRows: parsed?.rowCount ?? 0,
        processedRows: processedRows?.length ?? 0,
      });
    }

    if (action === 'preview') {
      return NextResponse.json({
        headers: parsed?.headers ?? [],
        rows: parsed?.rows?.slice?.(0, 20) ?? [],
        columns: parsed?.columns ?? [],
        rowCount: parsed?.rowCount ?? 0,
      });
    }

    return NextResponse.json({ error: 'Geçersiz action' }, { status: 400 });
  } catch (error: any) {
    console.error('Preprocess error:', error);
    return NextResponse.json({ error: error?.message ?? 'Preprocessing başarısız' }, { status: 500 });
  }
}
