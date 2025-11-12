import {
  InitializationProgress,
  PediatricSoftwareDataManager,
  usePediatricApp,
} from '@/adapter';
import { CORE_CONFIG } from '@config/core';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  allowedExtensions,
  IZipProcessorObserver,
} from '@services/ZipProcessor';
import ZipProcessor from '@services/ZipProcessor/ZipProcessor';
import * as FileSystem from 'expo-file-system/legacy';
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useDownloadManager } from '../services/DownloadManager';

const INIT_STATUS_KEY = 'app_initialization_status';
const INIT_PROGRESS_KEY = 'app_initialization_progress';
const INIT_PHASE_KEY = 'app_initialization_phase';

export type InitializationPhase =
  | 'idle'
  | 'downloading'
  | 'extracting'
  | 'processing'
  | 'building'
  | 'completed'
  | 'error';

export type InitializationState =
  | 'idle'
  | 'in_process'
  | 'paused'
  | 'completed'
  | 'error';

export interface InitializationProgressData {
  phase: InitializationPhase;
  state: InitializationState;
  overallProgress: number; // 0-100
  phaseProgress: number; // 0-100 within current phase
  currentStage: string;
  statusMessage: string;
  completedStages: string[];
  totalStages: string[];
  estimatedTimeRemaining?: number;
  downloadSpeed?: number;
  error?: string;
}

export interface InitializationStateData {
  completedStages: string[];
  failedStages: { stage: string; error: string; retryCount: number }[];
  currentStage?: string;
  isPaused: boolean;
  canRetry: boolean;
}

export interface InitializationContextType {
  // Current state
  progress: InitializationProgressData;
  initializationState: InitializationStateData;
  isInitialized: boolean;
  isLoading: boolean;

  // Actions
  initializeApp: () => Promise<void>;
  initializeWithState: (savedState?: InitializationStateData) => Promise<void>;
  retryFailedStages: () => Promise<void>;
  pauseInitialization: () => Promise<void>;
  resumeInitialization: () => Promise<void>;
  cancelInitialization: () => Promise<void>;
  resetInitialization: () => Promise<void>;

  // State management
  saveState: () => InitializationStateData;
  canRetry: () => boolean;

  // Observers
  addProgressObserver: (
    observer: (progress: InitializationProgressData) => void
  ) => () => void;
  removeProgressObserver: (
    observer: (progress: InitializationProgressData) => void
  ) => void;
  addStateObserver: (
    observer: (state: InitializationStateData) => void
  ) => () => void;
  removeStateObserver: (
    observer: (state: InitializationStateData) => void
  ) => void;
}

export const InitializationContext = createContext<InitializationContextType>(
  {} as InitializationContextType
);

export interface InitializationProviderProps {
  children: ReactNode;
}

export const InitializationProvider: React.FC<InitializationProviderProps> = ({
  children,
}) => {
  const { evaluationServices, nutritionCareServices, unitService } =
    usePediatricApp();
  const downloadManager = useDownloadManager({enableNotification: false});

  // State management
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [progressData, setProgressData] = useState<InitializationProgressData>({
    phase: 'idle',
    state: 'idle',
    overallProgress: 0,
    phaseProgress: 0,
    currentStage: '',
    statusMessage: '',
    completedStages: [],
    totalStages: [],
  });

  // Initialization state for granular error handling
  const [initializationState, setInitializationState] =
    useState<InitializationStateData>({
      completedStages: [],
      failedStages: [],
      isPaused: false,
      canRetry: false,
    });

  // Progress observers
  const [progressObservers] = useState<
    Set<(progress: InitializationProgressData) => void>
  >(new Set());

  // State observers
  const [stateObservers] = useState<
    Set<(state: InitializationStateData) => void>
  >(new Set());

  // Persistent state management
  useEffect(() => {
    const loadPersistedState = async () => {
      try {
        const [initStatus, savedProgress, savedPhase] = await Promise.all([
          AsyncStorage.getItem(INIT_STATUS_KEY),
          AsyncStorage.getItem(INIT_PROGRESS_KEY),
          AsyncStorage.getItem(INIT_PHASE_KEY),
        ]);

        setIsInitialized(initStatus === 'completed');

        if (savedProgress) {
          const parsedProgress = JSON.parse(savedProgress);
          setProgressData(parsedProgress);
        }

        if (savedPhase && savedPhase !== 'completed' && savedPhase !== 'idle') {
          // Resume from previous state if not completed
          setProgressData(prev => ({
            ...prev,
            state: 'paused',
            phase: savedPhase as InitializationPhase,
          }));
        }
      } catch (error) {
        console.error('Error loading persisted initialization state:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPersistedState();
  }, []);

  // Save progress to persistent storage
  const saveProgress = async (progress: InitializationProgressData) => {
    try {
      await Promise.all([
        AsyncStorage.setItem(INIT_PROGRESS_KEY, JSON.stringify(progress)),
        AsyncStorage.setItem(INIT_PHASE_KEY, progress.phase),
      ]);
    } catch (error) {
      console.error('Error saving initialization progress:', error);
    }
  };

  // Calculate overall progress based on current phase and phase progress
  const calculateOverallProgress = (
    phase: InitializationPhase,
    phaseProgress: number
  ): number => {
    const phaseWeights: Record<string, number> = {
      downloading: 0.25, // 25% of total
      extracting: 0.25, // 25% of total (25-50%)
      processing: 0.25, // 25% of total (50-75%)
      building: 0.25, // 25% of total (75-100%)
    };

    const phaseOffsets: Record<string, number> = {
      downloading: 0, // 0-25%
      extracting: 0.25, // 25-50%
      processing: 0.5, // 50-75%
      building: 0.75, // 75-100%
    };

    const weight = phaseWeights[phase] || 0;
    const offset = phaseOffsets[phase] || 0;

    return Math.round(offset * 100 + (phaseProgress / 100) * weight * 100);
  };

  // Update progress and notify observers
  const updateProgress = (updates: Partial<InitializationProgressData>) => {
    setProgressData(prev => {
      const newProgress = { ...prev, ...updates };

      // Auto-calculate overallProgress if phaseProgress is updated
      if (updates.phaseProgress !== undefined || updates.phase !== undefined) {
        const currentPhase = updates.phase || prev.phase;
        const currentPhaseProgress =
          updates.phaseProgress !== undefined
            ? updates.phaseProgress
            : prev.phaseProgress;
        newProgress.overallProgress = calculateOverallProgress(
          currentPhase,
          currentPhaseProgress
        );
      }

      saveProgress(newProgress);

      // Notify observers
      progressObservers.forEach(observer => {
        try {
          observer(newProgress);
        } catch (error) {
          console.error('Error in progress observer:', error);
        }
      });

      return newProgress;
    });
  };

  // Observer management
  const addProgressObserver = (
    observer: (progress: InitializationProgressData) => void
  ) => {
    progressObservers.add(observer);
    return () => progressObservers.delete(observer);
  };

  const removeProgressObserver = (
    observer: (progress: InitializationProgressData) => void
  ) => {
    progressObservers.delete(observer);
  };

  const addStateObserver = (
    observer: (state: InitializationStateData) => void
  ) => {
    stateObservers.add(observer);
    return () => stateObservers.delete(observer);
  };

  const removeStateObserver = (
    observer: (state: InitializationStateData) => void
  ) => {
    stateObservers.delete(observer);
  };

  // Update initialization state
  const updateInitializationState = (
    updates: Partial<InitializationStateData>
  ) => {
    setInitializationState(prev => {
      const newState = { ...prev, ...updates };

      // Notify state observers
      stateObservers.forEach(observer => {
        try {
          observer(newState);
        } catch (error) {
          console.error('Error in state observer:', error);
        }
      });

      return newState;
    });
  };

  // Initialize with saved state
  const initializeWithState = async (
    savedState?: InitializationStateData
  ): Promise<void> => {
    if (savedState) {
      setInitializationState(savedState);
    }

    // Use the new PediatricSoftwareDataManager with state management
    const pediatricDataManager = new PediatricSoftwareDataManager({
      anthropometricService: evaluationServices.anthropometricMeasure,
      appetiteTestRefService: nutritionCareServices.appetiteTest,
      biochemicalRefService: evaluationServices.biochemicalReference,
      clinicalRefService: evaluationServices.clinicalSign,
      complicationService: nutritionCareServices.complication,
      diagnosticRuleService: evaluationServices.diagnosticRule,
      growthChartService: evaluationServices.growthChart,
      growthTableService: evaluationServices.growthTable,
      indicatorService: evaluationServices.indicator,
      medicineService: nutritionCareServices.medicine,
      milkService: nutritionCareServices.milk,
      nutritionalRiskService: evaluationServices.nutritionalRisk,
      orientationService: nutritionCareServices.orientation,
      unitService: unitService,
      dataFieldService: evaluationServices.dataFields,
      evaluationAppetiteTest: evaluationServices.appetiteTest,
      nextClinicalRefService: evaluationServices.nextClinicalRefs,
      nextNutritionalRiskRefService:
        evaluationServices.nextNutritionalRiskFactors,
      carePhaseReferenceService: nutritionCareServices.carePhaseReference,
      nextMedicineService: nutritionCareServices.nextMedicine,
      nextMilkService: nutritionCareServices.nextMilk,
      nextNutritionalProductService:
        nutritionCareServices.nextNutritionalProduct,
      nextOrientationService: nutritionCareServices.nextOrientation,
      nextDiagnosticRuleService: evaluationServices.nextDiagnosticRule,
    });

    // Add observers for state management
    pediatricDataManager.addObserver({
      onProgress: (p: InitializationProgress) => {
        const phaseProgress = (p.completed / p.total) * 100;
        updateProgress({
          phaseProgress,
          currentStage: p.stage,
          statusMessage: p.message,
        });
      },
      onError: e => {
        updateInitializationState({
          failedStages: [
            ...initializationState.failedStages,
            {
              stage: e.stage,
              error: e.error,
              retryCount: 0,
            },
          ],
          canRetry: true,
        });
        updateProgress({
          state: 'error',
          error: `${e.stage}: ${e.error}`,
          statusMessage: 'An error occurred during initialization',
        });
      },
      onComplete: () => {
        updateInitializationState({
          canRetry: false,
          isPaused: false,
        });
        updateProgress({
          phase: 'completed',
          state: 'completed',
          overallProgress: 100,
          phaseProgress: 100,
          currentStage: 'completed',
          statusMessage: 'Initialization completed successfully!',
        });
        setIsInitialized(true);
      },
      onStateChange: state => {
        updateInitializationState(state);
      },
    });

    try {
      // Télécharger et préparer les données
      const zipFilename = `pediatric_data_${Date.now()}.zip`;
      const zipPath = `${FileSystem.cacheDirectory}${zipFilename}`;

      await downloadManager.download(
        {
          url: CORE_CONFIG.pediatricDataZipUrl,
          filename: zipFilename,
          destination: zipPath,
        },
        []
      );

      const processor = new ZipProcessor(allowedExtensions, {
        onProgress: event => {
          const stepProgress = event.progress
            ? Math.round(event.progress * 100)
            : 0;
          updateProgress({
            currentStage: event.type,
            statusMessage: event.message || '',
          });
        },
      });

      const zipFileData = await processor.processLocalFile(zipPath);
      const preparedData = pediatricDataManager.prepareData(zipFileData);

      // Initialize with state management
      if (savedState) {
        await pediatricDataManager.initializeWithState(preparedData, {
          completedStages: savedState.completedStages,
          failedStages: savedState.failedStages.map(f => ({
            stage: f.stage,
            error: f.error,
            retryCount: f.retryCount,
          })),
          isPaused: savedState.isPaused,
          canRetry: savedState.canRetry,
        });
      } else {
        await pediatricDataManager.initialize(preparedData);
      }
    } catch (error) {
      updateInitializationState({ canRetry: true });
      throw error;
    }
  };

  // Retry failed stages
  const retryFailedStages = async (): Promise<void> => {
    if (
      !initializationState.canRetry ||
      initializationState.failedStages.length === 0
    ) {
      throw new Error('No failed stages to retry');
    }

    const pediatricDataManager = new PediatricSoftwareDataManager({
      anthropometricService: evaluationServices.anthropometricMeasure,
      appetiteTestRefService: nutritionCareServices.appetiteTest,
      biochemicalRefService: evaluationServices.biochemicalReference,
      clinicalRefService: evaluationServices.clinicalSign,
      complicationService: nutritionCareServices.complication,
      diagnosticRuleService: evaluationServices.diagnosticRule,
      growthChartService: evaluationServices.growthChart,
      growthTableService: evaluationServices.growthTable,
      indicatorService: evaluationServices.indicator,
      medicineService: nutritionCareServices.medicine,
      milkService: nutritionCareServices.milk,
      nutritionalRiskService: evaluationServices.nutritionalRisk,
      orientationService: nutritionCareServices.orientation,
      unitService: unitService,
      dataFieldService: evaluationServices.dataFields,
      evaluationAppetiteTest: evaluationServices.appetiteTest,
      nextClinicalRefService: evaluationServices.nextClinicalRefs,
      nextNutritionalRiskRefService:
        evaluationServices.nextNutritionalRiskFactors,
      carePhaseReferenceService: nutritionCareServices.carePhaseReference,
      nextMedicineService: nutritionCareServices.nextMedicine,
      nextMilkService: nutritionCareServices.nextMilk,
      nextNutritionalProductService:
        nutritionCareServices.nextNutritionalProduct,
      nextOrientationService: nutritionCareServices.nextOrientation,
      nextDiagnosticRuleService: evaluationServices.nextDiagnosticRule,
    });

    pediatricDataManager.addObserver({
      onProgress: (p: InitializationProgress) => {
        const phaseProgress = (p.completed / p.total) * 100;
        updateProgress({
          phaseProgress,
          currentStage: p.stage,
          statusMessage: p.message,
        });
      },
      onError: e => {
        updateInitializationState({
          failedStages: [
            ...initializationState.failedStages,
            {
              stage: e.stage,
              error: e.error,
              retryCount: 0,
            },
          ],
        });
      },
      onComplete: () => {
        updateInitializationState({
          canRetry: false,
          isPaused: false,
        });
        updateProgress({
          phase: 'completed',
          state: 'completed',
          overallProgress: 100,
          phaseProgress: 100,
          currentStage: 'completed',
          statusMessage: 'Retry completed successfully!',
        });
        setIsInitialized(true);
      },
    });

    try {
      // Télécharger et préparer les données
      const zipFilename = `pediatric_data_${Date.now()}.zip`;
      const zipPath = `${FileSystem.cacheDirectory}${zipFilename}`;

      await downloadManager.download(
        {
          url: CORE_CONFIG.pediatricDataZipUrl,
          filename: zipFilename,
          destination: zipPath,
        },
        []
      );

      const processor = new ZipProcessor(allowedExtensions, {
        onProgress: event => {
          updateProgress({
            currentStage: event.type,
            statusMessage: event.message || '',
          });
        },
      });

      const zipFileData = await processor.processLocalFile(zipPath);
      const preparedData = pediatricDataManager.prepareData(zipFileData);

      await pediatricDataManager.retryFailedStages(preparedData);
    } catch (error) {
      updateInitializationState({ canRetry: true });
      throw error;
    }
  };

  // Save current state
  const saveState = (): InitializationStateData => {
    return { ...initializationState };
  };

  // Check if retry is possible
  const canRetry = (): boolean => {
    return initializationState.canRetry;
  };

  // Initialization logic
  const initializeApp = async (): Promise<void> => {
    if (progressData.state === 'in_process') {
      throw new Error('Initialization already in progress');
    }

    updateProgress({
      phase: 'idle',
      state: 'in_process',
      overallProgress: 0,
      phaseProgress: 0,
      currentStage: 'Starting initialization...',
      statusMessage: 'Preparing initialization',
      completedStages: [],
      totalStages: ['download', 'extract', 'process', 'build'],
      error: undefined,
    });

    try {
      // Phase 1: Téléchargement séparé
      updateProgress({
        phase: 'downloading',
        phaseProgress: 0, // Chaque phase commence à 0%
        overallProgress: 0,
        currentStage: 'download',
        statusMessage: 'Téléchargement du fichier de données...',
      });

      // downloadManager is already obtained from useDownloadManager hook
      const zipFilename = `pediatric_data_${Date.now()}.zip`;
      const zipPath = `${FileSystem.cacheDirectory}${zipFilename}`;

      console.log('[Initialization] Starting download:', {
        url: CORE_CONFIG.pediatricDataZipUrl,
        filename: zipFilename,
        destination: zipPath,
      });

      // Télécharger le fichier ZIP
      await downloadManager.download(
        {
          url: CORE_CONFIG.pediatricDataZipUrl,
          filename: zipFilename,
          destination: zipPath,
        },
        []
      );

      updateProgress({
        phaseProgress: 100, // Téléchargement terminé (100% de cette phase)
        currentStage: 'download',
        statusMessage: 'Téléchargement terminé',
      });

      // Phase 2: Extraction et traitement
      updateProgress({
        phase: 'extracting',
        phaseProgress: 0, // Nouvelle phase commence à 0%
        currentStage: 'extract',
        statusMessage: 'Extraction des données...',
      });

      // Créer un observer pour l'extraction
      const observer: IZipProcessorObserver = {
        onProgress(event) {
          const stepProgress = event.progress
            ? Math.round(event.progress * 100)
            : 0;

          // Progression cumulative dans la phase extracting
          let phaseProgress = 0;

          if (event.type === 'extract') {
            // Extraction : 0-50% de la phase
            phaseProgress = Math.round(stepProgress * 0.5);
          } else if (event.type === 'read') {
            // Lecture : 50-100% de la phase (après extraction)
            phaseProgress = 50 + Math.round(stepProgress * 0.5);
          }

          updateProgress({
            phaseProgress, // Progression cumulative dans la phase
            currentStage: event.type,
            statusMessage: event.message || '',
          });

          console.log(
            `[Zip:${event.type}] ${event.message} (${stepProgress}% step, ${phaseProgress}% phase)`
          );
        },
      };

      // Traiter le fichier ZIP déjà téléchargé
      const processor = new ZipProcessor(allowedExtensions, observer);
      const zipFileData = await processor.processLocalFile(zipPath);

      // Phase 3: Processing (commence après extraction/lecture)
      updateProgress({
        phase: 'processing',
        phaseProgress: 0, // Nouvelle phase commence à 0%
        currentStage: 'process',
        statusMessage: 'Traitement des données médicales...',
        completedStages: ['download', 'extract'],
      });

      const pediatricDataManager = new PediatricSoftwareDataManager({
        anthropometricService: evaluationServices.anthropometricMeasure,
        appetiteTestRefService: nutritionCareServices.appetiteTest,
        biochemicalRefService: evaluationServices.biochemicalReference,
        clinicalRefService: evaluationServices.clinicalSign,
        complicationService: nutritionCareServices.complication,
        diagnosticRuleService: evaluationServices.diagnosticRule,
        growthChartService: evaluationServices.growthChart,
        growthTableService: evaluationServices.growthTable,
        indicatorService: evaluationServices.indicator,
        medicineService: nutritionCareServices.medicine,
        milkService: nutritionCareServices.milk,
        nutritionalRiskService: evaluationServices.nutritionalRisk,
        orientationService: nutritionCareServices.orientation,
        unitService: unitService,
        dataFieldService: evaluationServices.dataFields,
        evaluationAppetiteTest: evaluationServices.appetiteTest,
        nextClinicalRefService: evaluationServices.nextClinicalRefs,
        nextNutritionalRiskRefService:
          evaluationServices.nextNutritionalRiskFactors,
        carePhaseReferenceService: nutritionCareServices.carePhaseReference,
        nextMedicineService: nutritionCareServices.nextMedicine,
        nextMilkService: nutritionCareServices.nextMilk,
        nextNutritionalProductService:
          nutritionCareServices.nextNutritionalProduct,
        nextOrientationService: nutritionCareServices.nextOrientation,
        nextDiagnosticRuleService: evaluationServices.nextDiagnosticRule,
      });

      // Stocker les étapes complétées dans une variable locale
      const completedStagesRef = { current: ['download', 'extract'] };

      pediatricDataManager.addObserver({
        onProgress: (p: InitializationProgress) => {
          const phaseProgress = (p.completed / p.total) * 100;

          // overallProgress calculé automatiquement par le système
          updateProgress({
            phaseProgress, // 0-100% pour cette phase
            currentStage: p.stage,
            statusMessage: p.message,
          });

          // Ajouter l'étape aux complétées si pas déjà présente
          if (!completedStagesRef.current.includes(p.stage)) {
            completedStagesRef.current.push(p.stage);
            updateProgress({
              completedStages: [...completedStagesRef.current],
            });
          }
        },
        onError: e => {
          updateProgress({
            state: 'error',
            error: `${e.stage}: ${e.error}`,
            statusMessage: 'An error occurred during initialization',
          });
        },
        onComplete: async () => {
          // Phase 4: Building (finalisation)
          updateProgress({
            phase: 'building',
            phaseProgress: 100, // Finalisation terminée
            currentStage: 'build',
            statusMessage: "Finalisation de l'initialisation...",
            completedStages: [...completedStagesRef.current, 'process'],
          });
        },
      });

      const preparedData = pediatricDataManager.prepareData(zipFileData);
      await pediatricDataManager.initialize(preparedData);

      // Phase 4: Complete
      await AsyncStorage.setItem(INIT_STATUS_KEY, 'completed');
      setIsInitialized(true);

      updateProgress({
        phase: 'completed',
        state: 'completed',
        overallProgress: 100,
        phaseProgress: 100,
        currentStage: 'completed',
        statusMessage: 'Initialization completed successfully!',
        completedStages: [...completedStagesRef.current, 'process', 'build'],
      });
    } catch (err) {
      const error = err as Error;
      updateProgress({
        state: 'error',
        phase: 'error',
        error: `Initialization error: ${error.message}`,
        statusMessage: 'An error occurred',
      });
      throw error;
    }
  };

  // Pause initialization
  const pauseInitialization = async (): Promise<void> => {
    if (progressData.state !== 'in_process') {
      return;
    }

    // Cancel any active downloads
    await downloadManager.cancelAllDownloads();

    updateProgress({
      state: 'paused',
      statusMessage: 'Initialization paused',
    });
  };

  // Resume initialization
  const resumeInitialization = async (): Promise<void> => {
    if (progressData.state !== 'paused') {
      return;
    }

    // For now, restart initialization (could be improved to resume from exact point)
    await initializeApp();
  };

  // Cancel initialization
  const cancelInitialization = async (): Promise<void> => {
    await downloadManager.cancelAllDownloads();

    updateProgress({
      state: 'idle',
      phase: 'idle',
      overallProgress: 0,
      phaseProgress: 0,
      currentStage: '',
      statusMessage: 'Initialization cancelled',
      error: undefined,
    });
  };

  // Reset initialization
  const resetInitialization = async (): Promise<void> => {
    await Promise.all([
      AsyncStorage.removeItem(INIT_STATUS_KEY),
      AsyncStorage.removeItem(INIT_PROGRESS_KEY),
      AsyncStorage.removeItem(INIT_PHASE_KEY),
    ]);

    setIsInitialized(false);
    updateProgress({
      phase: 'idle',
      state: 'idle',
      overallProgress: 0,
      phaseProgress: 0,
      currentStage: '',
      statusMessage: '',
      completedStages: [],
      totalStages: [],
      error: undefined,
    });
  };

  const contextValue: InitializationContextType = {
    progress: progressData,
    initializationState,
    isInitialized,
    isLoading,
    initializeApp,
    initializeWithState,
    retryFailedStages,
    pauseInitialization,
    resumeInitialization,
    cancelInitialization,
    resetInitialization,
    saveState,
    canRetry,
    addProgressObserver,
    removeProgressObserver,
    addStateObserver,
    removeStateObserver,
  };

  return (
    <InitializationContext.Provider value={contextValue}>
      {children}
    </InitializationContext.Provider>
  );
};

export function useInitialization() {
  const context = useContext(InitializationContext);

  // Vérification que le hook est utilisé dans le bon contexte
  if (context === undefined) {
    throw new Error(
      "useInitialization doit être utilisé à l'intérieur d'un InitializationProvider. " +
        'Assurez-vous que votre composant est englobé par <InitializationProvider>.'
    );
  }

  return context;
}
