import { Complex, ComplexMatrix, identity, tensorProduct, applyMatrixToState } from './complex';
import { GateOperation, H_GATE, X_GATE, Y_GATE, Z_GATE, RX, RY, RZ, CNOT_GATE, CZ_GATE, I_GATE } from './gates';

export interface SimulationResult {
  statevector: { re: number; im: number; prob: number }[];
  measurements: Record<string, number>;
  probabilities: number[];
}

function getGateMatrix(op: GateOperation): ComplexMatrix {
  const params = op?.params ?? [];
  switch (op?.gate) {
    case 'H': return H_GATE;
    case 'X': return X_GATE;
    case 'Y': return Y_GATE;
    case 'Z': return Z_GATE;
    case 'RX': return RX(params?.[0] ?? 0);
    case 'RY': return RY(params?.[0] ?? 0);
    case 'RZ': return RZ(params?.[0] ?? 0);
    case 'I': return I_GATE;
    default: return I_GATE;
  }
}

function buildFullGate(op: GateOperation, numQubits: number): ComplexMatrix {
  if (op?.gate === 'CNOT' || op?.gate === 'CZ') {
    return buildTwoQubitGate(op, numQubits);
  }
  
  const targetQubit = op?.qubits?.[0] ?? 0;
  const gate = getGateMatrix(op);
  let result = targetQubit === 0 ? gate : identity(2);
  
  for (let i = 1; i < numQubits; i++) {
    if (i === targetQubit) {
      result = tensorProduct(result, gate);
    } else {
      result = tensorProduct(result, identity(2));
    }
  }
  return result;
}

function buildTwoQubitGate(op: GateOperation, numQubits: number): ComplexMatrix {
  const control = op?.qubits?.[0] ?? 0;
  const target = op?.qubits?.[1] ?? 1;
  const dim = Math.pow(2, numQubits);
  const result: ComplexMatrix = [];
  
  for (let i = 0; i < dim; i++) {
    result[i] = [];
    for (let j = 0; j < dim; j++) {
      result[i][j] = Complex.zero();
    }
  }
  
  const baseGate = op?.gate === 'CZ' ? CZ_GATE : CNOT_GATE;
  
  for (let i = 0; i < dim; i++) {
    for (let j = 0; j < dim; j++) {
      const iBits = [];
      const jBits = [];
      for (let q = 0; q < numQubits; q++) {
        iBits.push((i >> (numQubits - 1 - q)) & 1);
        jBits.push((j >> (numQubits - 1 - q)) & 1);
      }
      
      // Check if all non-control/target qubits match
      let allMatch = true;
      for (let q = 0; q < numQubits; q++) {
        if (q !== control && q !== target && iBits[q] !== jBits[q]) {
          allMatch = false;
          break;
        }
      }
      
      if (allMatch) {
        const ci = iBits[control] ?? 0;
        const ti = iBits[target] ?? 0;
        const cj = jBits[control] ?? 0;
        const tj = jBits[target] ?? 0;
        const gi = ci * 2 + ti;
        const gj = cj * 2 + tj;
        result[i][j] = baseGate?.[gi]?.[gj] ?? Complex.zero();
      }
    }
  }
  return result;
}

export function simulateCircuit(numQubits: number, operations: GateOperation[], shots: number = 1024): SimulationResult {
  const dim = Math.pow(2, numQubits);
  
  // Initialize |0...0> state
  let state: Complex[] = [];
  for (let i = 0; i < dim; i++) {
    state[i] = i === 0 ? Complex.one() : Complex.zero();
  }
  
  // Apply each gate
  for (const op of (operations ?? [])) {
    const fullGate = buildFullGate(op, numQubits);
    state = applyMatrixToState(fullGate, state);
  }
  
  // Calculate probabilities
  const probabilities = state?.map?.((c: Complex) => c?.magnitudeSquared?.() ?? 0) ?? [];
  
  // Simulate measurements
  const measurements: Record<string, number> = {};
  for (let s = 0; s < shots; s++) {
    const r = Math.random();
    let cumProb = 0;
    for (let i = 0; i < dim; i++) {
      cumProb += probabilities?.[i] ?? 0;
      if (r < cumProb) {
        const bitString = i.toString(2).padStart(numQubits, '0');
        measurements[bitString] = (measurements[bitString] ?? 0) + 1;
        break;
      }
    }
  }
  
  const statevector = state?.map?.((c: Complex, idx: number) => ({
    re: c?.re ?? 0,
    im: c?.im ?? 0,
    prob: probabilities?.[idx] ?? 0,
  })) ?? [];
  
  return { statevector, measurements, probabilities };
}

// Compute inner product <psi|phi>
export function innerProduct(psi: Complex[], phi: Complex[]): Complex {
  let result = Complex.zero();
  const len = Math.min(psi?.length ?? 0, phi?.length ?? 0);
  for (let i = 0; i < len; i++) {
    result = result.add((psi?.[i] ?? Complex.zero()).conjugate().mul(phi?.[i] ?? Complex.zero()));
  }
  return result;
}
