import { GateOperation } from './gates';

export interface CircuitTemplate {
  id: string;
  name: string;
  description: string;
  buildCircuit: (numQubits: number, numLayers: number, dataPoint?: number[]) => GateOperation[];
}

// Template 1: Basic Z-Rotation Feature Map
function buildZRotation(numQubits: number, numLayers: number, dataPoint?: number[]): GateOperation[] {
  const ops: GateOperation[] = [];
  const data = dataPoint ?? [];
  
  for (let layer = 0; layer < numLayers; layer++) {
    // Hadamard layer
    for (let q = 0; q < numQubits; q++) {
      ops.push({ gate: 'H', qubits: [q], label: 'H' });
    }
    // RZ encoding
    for (let q = 0; q < numQubits; q++) {
      const angle = data?.[q % (data?.length ?? 1)] ?? 0;
      ops.push({ gate: 'RZ', qubits: [q], params: [angle * Math.PI], label: `RZ(${(angle * Math.PI).toFixed(2)})` });
    }
  }
  return ops;
}

// Template 2: ZZ-Entanglement Feature Map
function buildZZEntanglement(numQubits: number, numLayers: number, dataPoint?: number[]): GateOperation[] {
  const ops: GateOperation[] = [];
  const data = dataPoint ?? [];
  
  for (let layer = 0; layer < numLayers; layer++) {
    // Hadamard layer
    for (let q = 0; q < numQubits; q++) {
      ops.push({ gate: 'H', qubits: [q], label: 'H' });
    }
    // RZ encoding
    for (let q = 0; q < numQubits; q++) {
      const angle = data?.[q % (data?.length ?? 1)] ?? 0;
      ops.push({ gate: 'RZ', qubits: [q], params: [angle * Math.PI], label: `RZ` });
    }
    // CNOT entanglement (linear)
    for (let q = 0; q < numQubits - 1; q++) {
      ops.push({ gate: 'CNOT', qubits: [q, q + 1], label: 'CNOT' });
    }
    // RZ interaction terms
    for (let q = 0; q < numQubits - 1; q++) {
      const a1 = data?.[q % (data?.length ?? 1)] ?? 0;
      const a2 = data?.[(q + 1) % (data?.length ?? 1)] ?? 0;
      ops.push({ gate: 'RZ', qubits: [q + 1], params: [(Math.PI - a1) * (Math.PI - a2)], label: `RZ` });
    }
    // Undo CNOTs
    for (let q = numQubits - 2; q >= 0; q--) {
      ops.push({ gate: 'CNOT', qubits: [q, q + 1], label: 'CNOT' });
    }
  }
  return ops;
}

// Template 3: Pauli Feature Map
function buildPauliFeatureMap(numQubits: number, numLayers: number, dataPoint?: number[]): GateOperation[] {
  const ops: GateOperation[] = [];
  const data = dataPoint ?? [];
  
  for (let layer = 0; layer < numLayers; layer++) {
    // Hadamard layer
    for (let q = 0; q < numQubits; q++) {
      ops.push({ gate: 'H', qubits: [q], label: 'H' });
    }
    // RX + RY + RZ encoding (Pauli gates)
    for (let q = 0; q < numQubits; q++) {
      const angle = data?.[q % (data?.length ?? 1)] ?? 0;
      ops.push({ gate: 'RX', qubits: [q], params: [angle * Math.PI], label: `RX` });
      ops.push({ gate: 'RY', qubits: [q], params: [angle * Math.PI * 0.5], label: `RY` });
    }
    // Entanglement
    for (let q = 0; q < numQubits - 1; q++) {
      ops.push({ gate: 'CNOT', qubits: [q, q + 1], label: 'CNOT' });
    }
    // Additional rotation
    for (let q = 0; q < numQubits; q++) {
      const angle = data?.[q % (data?.length ?? 1)] ?? 0;
      ops.push({ gate: 'RZ', qubits: [q], params: [angle * Math.PI * 0.7], label: `RZ` });
    }
  }
  return ops;
}

export const CIRCUIT_TEMPLATES: CircuitTemplate[] = [
  {
    id: 'z_rotation',
    name: 'Basic Z-Rotation',
    description: 'Hadamard + RZ encoding. En basit feature map, veri noktalarını Z-rotasyon açılarına dönüştürür.',
    buildCircuit: buildZRotation,
  },
  {
    id: 'zz_entanglement',
    name: 'ZZ-Entanglement',
    description: 'Qubitler arası dolanıklık (entanglement) ile zenginleştirilmiş feature map. Daha karmaşık veri yapılarını yakalayabilir.',
    buildCircuit: buildZZEntanglement,
  },
  {
    id: 'pauli_feature_map',
    name: 'Pauli Feature Map',
    description: 'Tüm Pauli kapılarını (X, Y, Z) kullanan kapsamlı feature map. En yüksek ifade gücüne sahip şablon.',
    buildCircuit: buildPauliFeatureMap,
  },
];

// Variational (ansatz) circuit for QNN
export function buildVariationalCircuit(numQubits: number, numLayers: number, params: number[]): GateOperation[] {
  const ops: GateOperation[] = [];
  let pIdx = 0;
  
  for (let layer = 0; layer < numLayers; layer++) {
    // RY + RZ for each qubit
    for (let q = 0; q < numQubits; q++) {
      ops.push({ gate: 'RY', qubits: [q], params: [params?.[pIdx] ?? 0], label: `RY(θ${pIdx})` });
      pIdx++;
      ops.push({ gate: 'RZ', qubits: [q], params: [params?.[pIdx] ?? 0], label: `RZ(θ${pIdx})` });
      pIdx++;
    }
    // CNOT entanglement
    for (let q = 0; q < numQubits - 1; q++) {
      ops.push({ gate: 'CNOT', qubits: [q, q + 1], label: 'CNOT' });
    }
    if (numQubits > 2) {
      ops.push({ gate: 'CNOT', qubits: [numQubits - 1, 0], label: 'CNOT' });
    }
  }
  return ops;
}

export function getVariationalParamCount(numQubits: number, numLayers: number): number {
  return numQubits * numLayers * 2;
}
