import { Complex, ComplexMatrix } from './complex';

// Single qubit gates
export const I_GATE: ComplexMatrix = [
  [Complex.one(), Complex.zero()],
  [Complex.zero(), Complex.one()],
];

export const X_GATE: ComplexMatrix = [
  [Complex.zero(), Complex.one()],
  [Complex.one(), Complex.zero()],
];

export const Y_GATE: ComplexMatrix = [
  [Complex.zero(), new Complex(0, -1)],
  [new Complex(0, 1), Complex.zero()],
];

export const Z_GATE: ComplexMatrix = [
  [Complex.one(), Complex.zero()],
  [Complex.zero(), new Complex(-1, 0)],
];

export const H_GATE: ComplexMatrix = [
  [new Complex(1/Math.SQRT2, 0), new Complex(1/Math.SQRT2, 0)],
  [new Complex(1/Math.SQRT2, 0), new Complex(-1/Math.SQRT2, 0)],
];

export function RX(theta: number): ComplexMatrix {
  const c = Math.cos(theta / 2);
  const s = Math.sin(theta / 2);
  return [
    [new Complex(c, 0), new Complex(0, -s)],
    [new Complex(0, -s), new Complex(c, 0)],
  ];
}

export function RY(theta: number): ComplexMatrix {
  const c = Math.cos(theta / 2);
  const s = Math.sin(theta / 2);
  return [
    [new Complex(c, 0), new Complex(-s, 0)],
    [new Complex(s, 0), new Complex(c, 0)],
  ];
}

export function RZ(theta: number): ComplexMatrix {
  return [
    [Complex.fromPolar(1, -theta / 2), Complex.zero()],
    [Complex.zero(), Complex.fromPolar(1, theta / 2)],
  ];
}

// CNOT gate (4x4)
export const CNOT_GATE: ComplexMatrix = [
  [Complex.one(), Complex.zero(), Complex.zero(), Complex.zero()],
  [Complex.zero(), Complex.one(), Complex.zero(), Complex.zero()],
  [Complex.zero(), Complex.zero(), Complex.zero(), Complex.one()],
  [Complex.zero(), Complex.zero(), Complex.one(), Complex.zero()],
];

// CZ gate (4x4)
export const CZ_GATE: ComplexMatrix = [
  [Complex.one(), Complex.zero(), Complex.zero(), Complex.zero()],
  [Complex.zero(), Complex.one(), Complex.zero(), Complex.zero()],
  [Complex.zero(), Complex.zero(), Complex.one(), Complex.zero()],
  [Complex.zero(), Complex.zero(), Complex.zero(), new Complex(-1, 0)],
];

export type GateType = 'H' | 'X' | 'Y' | 'Z' | 'RX' | 'RY' | 'RZ' | 'CNOT' | 'CZ' | 'I';

export interface GateOperation {
  gate: GateType;
  qubits: number[];
  params?: number[];
  label?: string;
}
