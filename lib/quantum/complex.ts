// Complex number arithmetic for quantum simulation
export class Complex {
  constructor(public re: number, public im: number) {}

  static zero() { return new Complex(0, 0); }
  static one() { return new Complex(1, 0); }
  static fromPolar(r: number, theta: number) {
    return new Complex(r * Math.cos(theta), r * Math.sin(theta));
  }

  add(other: Complex): Complex {
    return new Complex(this.re + other.re, this.im + other.im);
  }

  sub(other: Complex): Complex {
    return new Complex(this.re - other.re, this.im - other.im);
  }

  mul(other: Complex): Complex {
    return new Complex(
      this.re * other.re - this.im * other.im,
      this.re * other.im + this.im * other.re
    );
  }

  scale(s: number): Complex {
    return new Complex(this.re * s, this.im * s);
  }

  conjugate(): Complex {
    return new Complex(this.re, -this.im);
  }

  magnitude(): number {
    return Math.sqrt(this.re * this.re + this.im * this.im);
  }

  magnitudeSquared(): number {
    return this.re * this.re + this.im * this.im;
  }
}

// Matrix operations for quantum gates
export type ComplexMatrix = Complex[][];

export function matMul(a: ComplexMatrix, b: ComplexMatrix): ComplexMatrix {
  const rows = a?.length ?? 0;
  const cols = b?.[0]?.length ?? 0;
  const inner = b?.length ?? 0;
  const result: ComplexMatrix = [];
  for (let i = 0; i < rows; i++) {
    result[i] = [];
    for (let j = 0; j < cols; j++) {
      let sum = Complex.zero();
      for (let k = 0; k < inner; k++) {
        sum = sum.add((a?.[i]?.[k] ?? Complex.zero()).mul(b?.[k]?.[j] ?? Complex.zero()));
      }
      result[i][j] = sum;
    }
  }
  return result;
}

export function tensorProduct(a: ComplexMatrix, b: ComplexMatrix): ComplexMatrix {
  const aRows = a?.length ?? 0;
  const aCols = a?.[0]?.length ?? 0;
  const bRows = b?.length ?? 0;
  const bCols = b?.[0]?.length ?? 0;
  const result: ComplexMatrix = [];
  for (let i = 0; i < aRows * bRows; i++) {
    result[i] = [];
    for (let j = 0; j < aCols * bCols; j++) {
      const ai = Math.floor(i / bRows);
      const bi = i % bRows;
      const aj = Math.floor(j / bCols);
      const bj = j % bCols;
      result[i][j] = (a?.[ai]?.[aj] ?? Complex.zero()).mul(b?.[bi]?.[bj] ?? Complex.zero());
    }
  }
  return result;
}

export function identity(n: number): ComplexMatrix {
  const result: ComplexMatrix = [];
  for (let i = 0; i < n; i++) {
    result[i] = [];
    for (let j = 0; j < n; j++) {
      result[i][j] = i === j ? Complex.one() : Complex.zero();
    }
  }
  return result;
}

export function applyMatrixToState(matrix: ComplexMatrix, state: Complex[]): Complex[] {
  const n = state?.length ?? 0;
  const result: Complex[] = [];
  for (let i = 0; i < n; i++) {
    let sum = Complex.zero();
    for (let j = 0; j < n; j++) {
      sum = sum.add((matrix?.[i]?.[j] ?? Complex.zero()).mul(state?.[j] ?? Complex.zero()));
    }
    result[i] = sum;
  }
  return result;
}
