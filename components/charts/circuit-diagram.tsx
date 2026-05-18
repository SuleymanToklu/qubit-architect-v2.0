'use client';

import { cn } from '@/lib/utils';

const GATE_COLORS: Record<string, string> = {
  H: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  X: 'bg-red-500/20 text-red-400 border-red-500/30',
  Y: 'bg-green-500/20 text-green-400 border-green-500/30',
  Z: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  RX: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  RY: 'bg-teal-500/20 text-teal-400 border-teal-500/30',
  RZ: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  CNOT: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  CZ: 'bg-pink-500/20 text-pink-400 border-pink-500/30',
};

interface CircuitDiagramProps {
  diagram: any;
  numQubits: number;
}

export default function CircuitDiagram({ diagram, numQubits }: CircuitDiagramProps) {
  const layers = diagram?.layers ?? [];
  const nq = numQubits ?? diagram?.numQubits ?? 2;

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[400px]">
        {/* Qubit labels */}
        <div className="flex">
          <div className="w-16 flex-shrink-0" />
          {layers?.map?.((_: any, lIdx: number) => (
            <div key={lIdx} className="flex-1 text-center text-[10px] text-muted-foreground font-mono">
              t{lIdx}
            </div>
          )) ?? []}
        </div>

        {/* Qubit wires */}
        {Array.from({ length: nq })?.map?.((_: any, q: number) => (
          <div key={q} className="flex items-center h-12 relative">
            <div className="w-16 flex-shrink-0 text-xs font-mono text-muted-foreground pr-2 text-right">
              q{q}
            </div>
            <div className="flex-1 relative flex items-center">
              {/* Wire line */}
              <div className="absolute inset-x-0 h-px bg-border" />
              {/* Gates */}
              <div className="relative flex w-full">
                {layers?.map?.((layer: any[], lIdx: number) => {
                  const gateOnQubit = layer?.find?.((g: any) => g?.qubits?.includes?.(q));
                  if (!gateOnQubit) {
                    return <div key={lIdx} className="flex-1" />;
                  }
                  const isControl = gateOnQubit?.qubits?.[0] === q && (gateOnQubit?.gate === 'CNOT' || gateOnQubit?.gate === 'CZ');
                  const isTarget = gateOnQubit?.qubits?.[1] === q && (gateOnQubit?.gate === 'CNOT' || gateOnQubit?.gate === 'CZ');

                  return (
                    <div key={lIdx} className="flex-1 flex items-center justify-center relative">
                      {isControl ? (
                        <div className="h-3 w-3 rounded-full bg-cyan-500" />
                      ) : isTarget ? (
                        <div className="h-6 w-6 rounded-full border-2 border-cyan-500 flex items-center justify-center">
                          <span className="text-[8px] text-cyan-500 font-bold">+</span>
                        </div>
                      ) : (
                        <div className={cn(
                          'px-2 py-1 rounded border text-[10px] font-mono font-bold z-10',
                          GATE_COLORS?.[gateOnQubit?.gate ?? ''] ?? 'bg-muted text-muted-foreground border-border'
                        )}>
                          {gateOnQubit?.gate ?? ''}
                        </div>
                      )}
                    </div>
                  );
                }) ?? []}
              </div>
            </div>
          </div>
        )) ?? []}
      </div>
    </div>
  );
}
