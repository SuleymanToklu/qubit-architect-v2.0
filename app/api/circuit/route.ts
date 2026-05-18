export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server';
import { CIRCUIT_TEMPLATES } from '@/lib/quantum/circuits';
import { simulateCircuit } from '@/lib/quantum/simulator';

export async function POST(request: NextRequest) {
  try {
    const body = await request?.json?.();
    const { templateId, numQubits, numLayers, action } = body ?? {};

    if (action === 'list_templates') {
      const templates = CIRCUIT_TEMPLATES?.map?.((t: any) => ({
        id: t?.id ?? '',
        name: t?.name ?? '',
        description: t?.description ?? '',
      })) ?? [];
      return NextResponse.json({ templates });
    }

    if (action === 'preview') {
      const template = CIRCUIT_TEMPLATES?.find?.((t: any) => t?.id === templateId) ?? CIRCUIT_TEMPLATES?.[0];
      const nq = Math.min(numQubits ?? 2, 5);
      const nl = Math.min(numLayers ?? 1, 3);

      const sampleData = Array(nq).fill(0).map((_: any, i: number) => (i + 1) * 0.5);
      const operations = template?.buildCircuit?.(nq, nl, sampleData) ?? [];

      const result = simulateCircuit(nq, operations);
      const circuitDiagram = buildCircuitDiagram(operations, nq);

      return NextResponse.json({
        operations: operations?.map?.((op: any) => ({
          gate: op?.gate ?? '',
          qubits: op?.qubits ?? [],
          label: op?.label ?? op?.gate ?? '',
        })) ?? [],
        diagram: circuitDiagram,
        simulation: {
          probabilities: result?.probabilities ?? [],
          measurements: result?.measurements ?? {},
        },
        numQubits: nq,
        numLayers: nl,
      });
    }

    if (action === 'save') {
      // Stateless: config is kept in the Zustand store, no DB needed
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Geçersiz action' }, { status: 400 });
  } catch (error: any) {
    console.error('Circuit error:', error);
    return NextResponse.json({ error: error?.message ?? 'Devre işlemi başarısız' }, { status: 500 });
  }
}

function buildCircuitDiagram(operations: any[], numQubits: number): any {
  const layers: any[][] = [];
  let currentLayer: any[] = [];
  const usedQubits = new Set<number>();

  for (const op of (operations ?? [])) {
    const qubits = op?.qubits ?? [];
    const hasConflict = qubits?.some?.((q: number) => usedQubits?.has?.(q));

    if (hasConflict) {
      layers.push(currentLayer);
      currentLayer = [];
      usedQubits.clear();
    }

    currentLayer.push({
      gate: op?.gate ?? '',
      qubits: qubits,
      label: op?.label ?? op?.gate ?? '',
    });
    qubits?.forEach?.((q: number) => usedQubits?.add?.(q));
  }

  if ((currentLayer?.length ?? 0) > 0) {
    layers.push(currentLayer);
  }

  return { layers, numQubits };
}
