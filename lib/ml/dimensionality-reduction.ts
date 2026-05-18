// PCA and LDA implementations in TypeScript

export interface ReductionResult {
  transformed: number[][];
  explainedVariance: number[];
  components: number[][];
}

// Compute covariance matrix
function covarianceMatrix(data: number[][]): number[][] {
  const n = data?.length ?? 0;
  const p = data?.[0]?.length ?? 0;
  if (n === 0 || p === 0) return [];
  
  // Center the data
  const means: number[] = [];
  for (let j = 0; j < p; j++) {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += data?.[i]?.[j] ?? 0;
    means.push(sum / n);
  }
  
  const cov: number[][] = [];
  for (let i = 0; i < p; i++) {
    cov[i] = [];
    for (let j = 0; j < p; j++) {
      let sum = 0;
      for (let k = 0; k < n; k++) {
        sum += ((data?.[k]?.[i] ?? 0) - (means?.[i] ?? 0)) * ((data?.[k]?.[j] ?? 0) - (means?.[j] ?? 0));
      }
      cov[i][j] = sum / (n - 1 || 1);
    }
  }
  return cov;
}

// Simple power iteration for eigenvalue decomposition (sufficient for small matrices)
function powerIteration(matrix: number[][], numComponents: number): { eigenvalues: number[]; eigenvectors: number[][] } {
  const n = matrix?.length ?? 0;
  const eigenvalues: number[] = [];
  const eigenvectors: number[][] = [];
  const A = matrix?.map?.((row: number[]) => [...(row ?? [])]) ?? [];
  
  for (let comp = 0; comp < Math.min(numComponents, n); comp++) {
    let vec = Array(n).fill(0)?.map?.(() => Math.random()) ?? [];
    let eigenvalue = 0;
    
    for (let iter = 0; iter < 200; iter++) {
      // Matrix-vector multiplication
      const newVec: number[] = [];
      for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < n; j++) {
          sum += (A?.[i]?.[j] ?? 0) * (vec?.[j] ?? 0);
        }
        newVec.push(sum);
      }
      
      // Normalize
      const norm = Math.sqrt(newVec?.reduce?.((s: number, v: number) => s + v * v, 0) ?? 0) || 1;
      for (let i = 0; i < n; i++) {
        newVec[i] = (newVec?.[i] ?? 0) / norm;
      }
      
      eigenvalue = norm;
      vec = newVec;
    }
    
    eigenvalues.push(eigenvalue);
    eigenvectors.push(vec);
    
    // Deflate matrix
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        A[i][j] = (A?.[i]?.[j] ?? 0) - eigenvalue * (vec?.[i] ?? 0) * (vec?.[j] ?? 0);
      }
    }
  }
  
  return { eigenvalues, eigenvectors };
}

// PCA
export function pca(data: number[][], numComponents: number): ReductionResult {
  const n = data?.length ?? 0;
  const p = data?.[0]?.length ?? 0;
  if (n === 0 || p === 0) return { transformed: [], explainedVariance: [], components: [] };
  
  numComponents = Math.min(numComponents, p, n);
  
  // Center data
  const means: number[] = [];
  for (let j = 0; j < p; j++) {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += data?.[i]?.[j] ?? 0;
    means.push(sum / n);
  }
  const centered = data?.map?.((row: number[]) =>
    row?.map?.((v: number, j: number) => (v ?? 0) - (means?.[j] ?? 0)) ?? []
  ) ?? [];
  
  const cov = covarianceMatrix(data);
  const { eigenvalues, eigenvectors } = powerIteration(cov, numComponents);
  
  // Project data
  const transformed = centered?.map?.((row: number[]) => {
    const projected: number[] = [];
    for (let c = 0; c < numComponents; c++) {
      let sum = 0;
      for (let j = 0; j < p; j++) {
        sum += (row?.[j] ?? 0) * (eigenvectors?.[c]?.[j] ?? 0);
      }
      projected.push(sum);
    }
    return projected;
  }) ?? [];
  
  const totalVariance = eigenvalues?.reduce?.((s: number, v: number) => s + v, 0) ?? 1;
  const explainedVariance = eigenvalues?.map?.((v: number) => (v / (totalVariance || 1)) * 100) ?? [];
  
  return { transformed, explainedVariance, components: eigenvectors };
}

// LDA (Linear Discriminant Analysis)
export function lda(data: number[][], labels: number[], numComponents: number): ReductionResult {
  const n = data?.length ?? 0;
  const p = data?.[0]?.length ?? 0;
  const classes = [...new Set(labels ?? [])]?.sort?.() ?? [];
  const numClasses = classes?.length ?? 0;
  numComponents = Math.min(numComponents, numClasses - 1 || 1, p);
  
  if (n === 0 || p === 0) return { transformed: [], explainedVariance: [], components: [] };
  
  // Overall mean
  const overallMean: number[] = [];
  for (let j = 0; j < p; j++) {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += data?.[i]?.[j] ?? 0;
    overallMean.push(sum / n);
  }
  
  // Class means and scatter matrices
  const classMeans: Record<number, number[]> = {};
  const classData: Record<number, number[][]> = {};
  
  for (const c of classes) {
    const indices = [];
    for (let i = 0; i < n; i++) {
      if ((labels?.[i] ?? -1) === c) indices.push(i);
    }
    const cData = indices?.map?.((i: number) => data?.[i] ?? []) ?? [];
    classData[c] = cData;
    const mean: number[] = [];
    for (let j = 0; j < p; j++) {
      let sum = 0;
      for (const row of cData) sum += row?.[j] ?? 0;
      mean.push(sum / (cData?.length ?? 1));
    }
    classMeans[c] = mean;
  }
  
  // Between-class scatter
  const Sb: number[][] = [];
  for (let i = 0; i < p; i++) {
    Sb[i] = Array(p).fill(0);
  }
  for (const c of classes) {
    const nc = classData?.[c]?.length ?? 0;
    const diff = (classMeans?.[c] ?? [])?.map?.((m: number, j: number) => m - (overallMean?.[j] ?? 0)) ?? [];
    for (let i = 0; i < p; i++) {
      for (let j = 0; j < p; j++) {
        Sb[i][j] = (Sb?.[i]?.[j] ?? 0) + nc * (diff?.[i] ?? 0) * (diff?.[j] ?? 0);
      }
    }
  }
  
  // Within-class scatter
  const Sw: number[][] = [];
  for (let i = 0; i < p; i++) {
    Sw[i] = Array(p).fill(0);
  }
  for (const c of classes) {
    const mean = classMeans?.[c] ?? [];
    for (const row of (classData?.[c] ?? [])) {
      for (let i = 0; i < p; i++) {
        for (let j = 0; j < p; j++) {
          Sw[i][j] = (Sw?.[i]?.[j] ?? 0) + ((row?.[i] ?? 0) - (mean?.[i] ?? 0)) * ((row?.[j] ?? 0) - (mean?.[j] ?? 0));
        }
      }
    }
  }
  
  // Sw^-1 * Sb (simplified: add regularization to Sw, then solve)
  const reg = 1e-6;
  for (let i = 0; i < p; i++) {
    Sw[i][i] = (Sw?.[i]?.[i] ?? 0) + reg;
  }
  
  // Simple inverse via Gauss-Jordan for small matrices
  const SwInv = invertMatrix(Sw);
  const M = matMulReal(SwInv, Sb);
  
  const { eigenvalues, eigenvectors } = powerIteration(M, numComponents);
  
  const transformed = data?.map?.((row: number[]) => {
    const projected: number[] = [];
    for (let c = 0; c < numComponents; c++) {
      let sum = 0;
      for (let j = 0; j < p; j++) {
        sum += ((row?.[j] ?? 0) - (overallMean?.[j] ?? 0)) * (eigenvectors?.[c]?.[j] ?? 0);
      }
      projected.push(sum);
    }
    return projected;
  }) ?? [];
  
  const totalVariance = eigenvalues?.reduce?.((s: number, v: number) => s + Math.abs(v), 0) ?? 1;
  const explainedVariance = eigenvalues?.map?.((v: number) => (Math.abs(v) / (totalVariance || 1)) * 100) ?? [];
  
  return { transformed, explainedVariance, components: eigenvectors };
}

function invertMatrix(matrix: number[][]): number[][] {
  const n = matrix?.length ?? 0;
  const aug: number[][] = [];
  for (let i = 0; i < n; i++) {
    aug[i] = [...(matrix?.[i] ?? []), ...Array(n).fill(0)];
    aug[i][n + i] = 1;
  }
  
  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(aug?.[k]?.[i] ?? 0) > Math.abs(aug?.[maxRow]?.[i] ?? 0)) maxRow = k;
    }
    [aug[i], aug[maxRow]] = [aug[maxRow], aug[i]];
    
    const pivot = aug?.[i]?.[i] ?? 1;
    if (Math.abs(pivot) < 1e-12) continue;
    for (let j = 0; j < 2 * n; j++) aug[i][j] = (aug?.[i]?.[j] ?? 0) / pivot;
    
    for (let k = 0; k < n; k++) {
      if (k === i) continue;
      const factor = aug?.[k]?.[i] ?? 0;
      for (let j = 0; j < 2 * n; j++) {
        aug[k][j] = (aug?.[k]?.[j] ?? 0) - factor * (aug?.[i]?.[j] ?? 0);
      }
    }
  }
  
  return aug?.map?.((row: number[]) => row?.slice?.(n) ?? []) ?? [];
}

function matMulReal(a: number[][], b: number[][]): number[][] {
  const n = a?.length ?? 0;
  const m = b?.[0]?.length ?? 0;
  const p = b?.length ?? 0;
  const result: number[][] = [];
  for (let i = 0; i < n; i++) {
    result[i] = [];
    for (let j = 0; j < m; j++) {
      let sum = 0;
      for (let k = 0; k < p; k++) {
        sum += (a?.[i]?.[k] ?? 0) * (b?.[k]?.[j] ?? 0);
      }
      result[i][j] = sum;
    }
  }
  return result;
}
