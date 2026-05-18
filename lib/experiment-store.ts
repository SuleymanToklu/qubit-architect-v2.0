// Zustand store for experiment wizard state
import { create } from 'zustand';

export interface ExperimentState {
  // Current state
  experimentId: string | null;
  datasetId: string | null;
  currentStep: number;
  csvContent: string;
  
  // Step 1: Data
  datasetName: string;
  headers: string[];
  previewRows: any[][];
  columns: any[];
  rowCount: number;
  selectedFeatures: string[];
  targetColumn: string;
  normalizationMethod: string;
  
  // Step 2: Missing data
  missingStats: any[];
  missingStrategy: string;
  missingProcessed: boolean;
  
  // Step 3: Reduction
  reductionMethod: string;
  numComponents: number;
  reductionResult: any;
  
  // Step 4: Circuit
  circuitTemplate: string;
  numQubits: number;
  numLayers: number;
  circuitPreview: any;
  
  // Step 5: Training
  selectedModels: string[];
  modelConfigs: Record<string, any>;
  trainingStatus: string;
  
  // Step 6: Results
  results: any[];
  classes: string[];
  
  // Loading
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setStep: (step: number) => void;
  setExperimentId: (id: string) => void;
  setDatasetId: (id: string) => void;
  setDatasetInfo: (info: any) => void;
  setFeatures: (features: string[]) => void;
  setTarget: (target: string) => void;
  setNormalization: (method: string) => void;
  setMissingStats: (stats: any[]) => void;
  setMissingStrategy: (strategy: string) => void;
  setMissingProcessed: (processed: boolean) => void;
  setReductionMethod: (method: string) => void;
  setNumComponents: (n: number) => void;
  setReductionResult: (result: any) => void;
  setCircuitTemplate: (template: string) => void;
  setNumQubits: (n: number) => void;
  setNumLayers: (n: number) => void;
  setCircuitPreview: (preview: any) => void;
  setSelectedModels: (models: string[]) => void;
  setModelConfig: (model: string, config: any) => void;
  setTrainingStatus: (status: string) => void;
  setResults: (results: any[]) => void;
  setClasses: (classes: string[]) => void;
  setLoading: (loading: boolean) => void;
  setCsvContent: (content: string) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState = {
  experimentId: null,
  datasetId: null,
  currentStep: 1,
  csvContent: '',
  datasetName: '',
  headers: [],
  previewRows: [],
  columns: [],
  rowCount: 0,
  selectedFeatures: [],
  targetColumn: '',
  normalizationMethod: 'standard',
  missingStats: [],
  missingStrategy: 'mean',
  missingProcessed: false,
  reductionMethod: 'pca',
  numComponents: 2,
  reductionResult: null,
  circuitTemplate: 'z_rotation',
  numQubits: 2,
  numLayers: 1,
  circuitPreview: null,
  selectedModels: ['qnn', 'qsvm', 'csvm'],
  modelConfigs: {
    qnn: { learningRate: 0.1, epochs: 20 },
    qsvm: { C: 1.0 },
    qknn: { k: 5 },
    pegasos: { lambda: 0.01, maxIterations: 1000 },
    csvm: { C: 1.0, kernel: 'rbf', gamma: 0.5 },
    logreg: { learningRate: 0.1, epochs: 50, l2: 0.01 },
  },
  trainingStatus: 'idle',
  results: [],
  classes: [],
  isLoading: false,
  error: null,
};

export const useExperimentStore = create<ExperimentState>((set) => ({
  ...initialState,
  setStep: (step: number) => set({ currentStep: step }),
  setExperimentId: (id: string) => set({ experimentId: id }),
  setDatasetId: (id: string) => set({ datasetId: id }),
  setDatasetInfo: (info: any) => set({
    headers: info?.headers ?? [],
    previewRows: info?.rows ?? [],
    columns: info?.columns ?? [],
    rowCount: info?.rowCount ?? 0,
    datasetName: info?.name ?? '',
  }),
  setFeatures: (features: string[]) => set({ selectedFeatures: features }),
  setTarget: (target: string) => set({ targetColumn: target }),
  setNormalization: (method: string) => set({ normalizationMethod: method }),
  setMissingStats: (stats: any[]) => set({ missingStats: stats }),
  setMissingStrategy: (strategy: string) => set({ missingStrategy: strategy }),
  setMissingProcessed: (processed: boolean) => set({ missingProcessed: processed }),
  setReductionMethod: (method: string) => set({ reductionMethod: method }),
  setNumComponents: (n: number) => set({ numComponents: n }),
  setReductionResult: (result: any) => set({ reductionResult: result }),
  setCircuitTemplate: (template: string) => set({ circuitTemplate: template }),
  setNumQubits: (n: number) => set({ numQubits: n }),
  setNumLayers: (n: number) => set({ numLayers: n }),
  setCircuitPreview: (preview: any) => set({ circuitPreview: preview }),
  setSelectedModels: (models: string[]) => set({ selectedModels: models }),
  setModelConfig: (model: string, config: any) => set((state: ExperimentState) => ({
    modelConfigs: { ...(state?.modelConfigs ?? {}), [model]: config },
  })),
  setTrainingStatus: (status: string) => set({ trainingStatus: status }),
  setResults: (results: any[]) => set({ results }),
  setClasses: (classes: string[]) => set({ classes }),
  setCsvContent: (content: string) => set({ csvContent: content }),
  setLoading: (loading: boolean) => set({ isLoading: loading }),
  setError: (error: string | null) => set({ error }),
  reset: () => set(initialState),
}));
