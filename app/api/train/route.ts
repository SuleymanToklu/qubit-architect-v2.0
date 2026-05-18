export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from 'next/server';
import { trainQNN, trainQuantumSVM, trainClassicalSVM, trainQKNN, trainPegasosSVM, trainLogisticRegression, trainTestSplit } from '@/lib/ml/models';

export async function POST(request: NextRequest) {
  try {
    const body = await request?.json?.();
    const {
      processedData,
      labels,
      classes: inputClasses,
      circuitTemplate,
      numQubits,
      numLayers,
      models,
      modelConfigs,
    } = body ?? {};

    if (!processedData || !labels || (processedData?.length ?? 0) === 0) {
      return NextResponse.json({ error: 'processedData ve labels gerekli' }, { status: 400 });
    }

    const { trainX, trainY, testX, testY } = trainTestSplit(processedData, labels, 0.2);
    const results: any[] = [];
    const selectedModels: string[] = models ?? ['qnn'];

    for (const modelType of selectedModels) {
      const config = modelConfigs?.[modelType] ?? {};
      let result;

      if (modelType === 'qnn') {
        result = trainQNN(trainX, trainY, testX, testY, {
          numQubits: numQubits ?? 2,
          numLayers: numLayers ?? 1,
          circuitTemplate: circuitTemplate ?? 'z_rotation',
          learningRate: config?.learningRate ?? 0.1,
          epochs: config?.epochs ?? 20,
        });
      } else if (modelType === 'qsvm') {
        result = trainQuantumSVM(trainX, trainY, testX, testY, {
          numQubits: numQubits ?? 2,
          numLayers: numLayers ?? 1,
          circuitTemplate: circuitTemplate ?? 'z_rotation',
          C: config?.C ?? 1.0,
        });
      } else if (modelType === 'csvm') {
        result = trainClassicalSVM(trainX, trainY, testX, testY, {
          C: config?.C ?? 1.0,
          kernel: config?.kernel ?? 'rbf',
          gamma: config?.gamma ?? 0.5,
        });
      } else if (modelType === 'qknn') {
        result = trainQKNN(trainX, trainY, testX, testY, {
          numQubits: numQubits ?? 2,
          numLayers: numLayers ?? 1,
          circuitTemplate: circuitTemplate ?? 'z_rotation',
          k: config?.k ?? 5,
        });
      } else if (modelType === 'pegasos') {
        result = trainPegasosSVM(trainX, trainY, testX, testY, {
          lambda: config?.lambda ?? 0.01,
          maxIterations: config?.maxIterations ?? 1000,
        });
      } else if (modelType === 'logreg') {
        result = trainLogisticRegression(trainX, trainY, testX, testY, {
          learningRate: config?.learningRate ?? 0.1,
          epochs: config?.epochs ?? 50,
          l2: config?.l2 ?? 0.01,
        });
      }

      if (result) {
        results.push({ modelType, ...result });
      }
    }

    return NextResponse.json({ results, classes: inputClasses ?? [] });
  } catch (error: any) {
    console.error('Training error:', error);
    return NextResponse.json({ error: error?.message ?? 'Eğitim başarısız' }, { status: 500 });
  }
}
