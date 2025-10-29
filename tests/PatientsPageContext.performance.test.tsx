import React from 'react';
import { renderHook, act } from '@testing-library/react';
import {
  PatientsPageProvider,
  usePatientsPage,
} from '../components/pages/next_patient/PatientsPageContext';
import { PatientDto } from '../core/patient/application/dtos/PatientDto';
import { PatientFilterByDateRangeTag } from '../src/constants/ui/PatientFilterData';

// Mock Fuse.js pour les tests de performance
jest.mock('fuse.js', () => {
  return jest.fn().mockImplementation((data: any[], options: any) => ({
    search: jest.fn((query: string) => {
      // Simulation de recherche Fuse.js
      return data
        .filter((item, index) => {
          const nameMatch = item.name
            .toLowerCase()
            .includes(query.toLowerCase());
          const emailMatch = item.contact?.email
            ?.toLowerCase()
            .includes(query.toLowerCase());
          const telMatch = item.contact?.tel?.includes(query);
          return nameMatch || emailMatch || telMatch;
        })
        .map((item, index) => ({ item, score: 0.1 + index * 0.01 }));
    }),
  }));
});

// Générateur de données de test
const generateMockPatients = (count: number): PatientDto[] => {
  const patients: PatientDto[] = [];
  const names = [
    'Alice Dupont',
    'Bob Martin',
    'Charlie Durand',
    'Diana Leroy',
    'Eve Moreau',
    'Frank Petit',
    'Grace Roux',
    'Henry Simon',
    'Iris Michel',
    'Jack Lefebvre',
  ];
  const emails = [
    'alice@example.com',
    'bob@example.com',
    'charlie@example.com',
    'diana@example.com',
    'eve@example.com',
    'frank@example.com',
    'grace@example.com',
    'henry@example.com',
    'iris@example.com',
    'jack@example.com',
  ];
  const tels = [
    '0123456789',
    '0234567890',
    '0345678901',
    '0456789012',
    '0567890123',
    '0678901234',
    '0789012345',
    '0890123456',
    '0901234567',
    '0012345678',
  ];

  for (let i = 0; i < count; i++) {
    const baseIndex = i % 10;
    const registrationDate = new Date(2024, Math.floor(i / 100), (i % 28) + 1)
      .toISOString()
      .split('T')[0];

    patients.push({
      id: `patient-${i + 1}`,
      name: `${names[baseIndex]} ${i + 1}`,
      gender: i % 2 === 0 ? 'M' : 'F',
      birthday: new Date(2010 - (i % 10), i % 12, (i % 28) + 1)
        .toISOString()
        .split('T')[0],
      contact: {
        email: `${emails[baseIndex].split('@')[0]}${i + 1}@example.com`,
        tel: tels[baseIndex],
      },
      address: {
        street: `Rue ${i + 1}`,
        city: `Ville ${i % 20}`,
        postalCode: `7500${(i % 10).toString().padStart(2, '0')}`,
        country: 'France',
      },
      registrationDate,
      parents: {
        mother: i % 3 === 0 ? `Mère ${i}` : undefined,
        father: i % 4 === 0 ? `Père ${i}` : undefined,
      },
      updatedAt: new Date().toISOString(),
      createdAt: registrationDate,
    });
  }

  return patients;
};

// Wrapper pour les tests
const wrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(PatientsPageProvider, null, children);

// Utilitaires de performance
const measurePerformance = async (
  fn: () => void | Promise<void>
): Promise<number> => {
  const start = performance.now();
  await fn();
  const end = performance.now();
  return end - start;
};

const runMultipleTimes = async (
  fn: () => void | Promise<void>,
  times: number
): Promise<number[]> => {
  const results: number[] = [];
  for (let i = 0; i < times; i++) {
    results.push(await measurePerformance(fn));
  }
  return results;
};

describe('PatientsPageContext Performance Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Filtrage Fuse.js avec gros volumes de données', () => {
    test('devrait filtrer 1000 patients en moins de 100ms', async () => {
      const { result } = renderHook(() => usePatientsPage(), { wrapper });

      const patients = generateMockPatients(1000);
      const searchText = 'Alice';

      await act(async () => {
        result.current.setPatients(patients);
      });

      const times = await runMultipleTimes(async () => {
        await act(async () => {
          result.current.setSearchText(searchText);
        });
      }, 10);

      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
      const maxTime = Math.max(...times);

      console.log(
        `Filtrage 1000 patients - Moyenne: ${avgTime.toFixed(2)}ms, Max: ${maxTime.toFixed(2)}ms`
      );

      expect(avgTime).toBeLessThan(100);
      expect(maxTime).toBeLessThan(200);
      expect(result.current.filteredCount).toBeGreaterThan(0);
    });

    test('devrait filtrer 5000 patients en moins de 500ms', async () => {
      const { result } = renderHook(() => usePatientsPage(), { wrapper });

      const patients = generateMockPatients(5000);
      const searchText = 'Bob';

      await act(async () => {
        result.current.setPatients(patients);
      });

      const times = await runMultipleTimes(async () => {
        await act(async () => {
          result.current.setSearchText(searchText);
        });
      }, 5);

      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
      const maxTime = Math.max(...times);

      console.log(
        `Filtrage 5000 patients - Moyenne: ${avgTime.toFixed(2)}ms, Max: ${maxTime.toFixed(2)}ms`
      );

      expect(avgTime).toBeLessThan(500);
      expect(maxTime).toBeLessThan(1000);
      expect(result.current.filteredCount).toBeGreaterThan(0);
    });

    test('devrait gérer la recherche vide efficacement', async () => {
      const { result } = renderHook(() => usePatientsPage(), { wrapper });

      const patients = generateMockPatients(2000);

      await act(async () => {
        result.current.setPatients(patients);
      });

      const times = await runMultipleTimes(async () => {
        await act(async () => {
          result.current.setSearchText('');
        });
      }, 10);

      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;

      console.log(
        `Recherche vide 2000 patients - Moyenne: ${avgTime.toFixed(2)}ms`
      );

      expect(avgTime).toBeLessThan(50);
      expect(result.current.filteredCount).toBe(2000);
    });
  });

  describe('Optimisation des re-renders avec useMemo', () => {
    test('devrait éviter les re-calculs inutiles des sélecteurs', async () => {
      const { result } = renderHook(() => usePatientsPage(), { wrapper });

      const patients = generateMockPatients(100);
      const mockSelector = jest.fn(() => result.current.filteredPatients);

      await act(async () => {
        result.current.setPatients(patients);
      });

      // Premier appel
      const firstResult = mockSelector();

      // Changement non affectant le filtrage
      await act(async () => {
        result.current.setLoading(true);
      });

      // Second appel - devrait retourner le même résultat
      const secondResult = mockSelector();

      expect(mockSelector).toHaveBeenCalledTimes(2);
      expect(firstResult).toBe(secondResult); // Même référence
    });

    test('devrait recalculer uniquement quand les dépendances changent', async () => {
      const { result } = renderHook(() => usePatientsPage(), { wrapper });

      const patients = generateMockPatients(50);

      await act(async () => {
        result.current.setPatients(patients);
      });

      const initialFilteredCount = result.current.filteredCount;

      // Changement de filtre
      await act(async () => {
        result.current.setFilterTag(PatientFilterByDateRangeTag.THIS_MONTH);
      });

      expect(result.current.filteredCount).not.toBe(initialFilteredCount);
    });
  });

  describe('Stabilité des sélecteurs', () => {
    test('devrait maintenir la stabilité des références avec useMemo', () => {
      const { result, rerender } = renderHook(() => usePatientsPage(), {
        wrapper,
      });

      const patients = generateMockPatients(20);

      act(() => {
        result.current.setPatients(patients);
      });

      const firstSelectors = {
        filteredPatients: result.current.filteredPatients,
        selectedPatients: result.current.selectedPatients,
        hasPatients: result.current.hasPatients,
        patientsCount: result.current.patientsCount,
        filteredCount: result.current.filteredCount,
        selectedCount: result.current.selectedCount,
      };

      // Re-render sans changement
      rerender();

      const secondSelectors = {
        filteredPatients: result.current.filteredPatients,
        selectedPatients: result.current.selectedPatients,
        hasPatients: result.current.hasPatients,
        patientsCount: result.current.patientsCount,
        filteredCount: result.current.filteredCount,
        selectedCount: result.current.selectedCount,
      };

      // Les références devraient être stables
      expect(firstSelectors.filteredPatients).toBe(
        secondSelectors.filteredPatients
      );
      expect(firstSelectors.selectedPatients).toBe(
        secondSelectors.selectedPatients
      );
      expect(firstSelectors.hasPatients).toBe(secondSelectors.hasPatients);
      expect(firstSelectors.patientsCount).toBe(secondSelectors.patientsCount);
      expect(firstSelectors.filteredCount).toBe(secondSelectors.filteredCount);
      expect(firstSelectors.selectedCount).toBe(secondSelectors.selectedCount);
    });

    test('devrait mettre à jour les sélecteurs quand les données changent', () => {
      const { result } = renderHook(() => usePatientsPage(), { wrapper });

      const patients1 = generateMockPatients(10);
      const patients2 = generateMockPatients(20);

      act(() => {
        result.current.setPatients(patients1);
      });

      const count1 = result.current.patientsCount;

      act(() => {
        result.current.setPatients(patients2);
      });

      const count2 = result.current.patientsCount;

      expect(count1).toBe(10);
      expect(count2).toBe(20);
    });
  });

  describe('Performance de la recherche floue', () => {
    test('devrait rechercher efficacement avec différents patterns', async () => {
      const { result } = renderHook(() => usePatientsPage(), { wrapper });

      const patients = generateMockPatients(1000);

      await act(async () => {
        result.current.setPatients(patients);
      });

      const searchPatterns = [
        'Alice',
        'dupont',
        '0123456789',
        'alice@example.com',
        'nonexistent',
        'A',
        '1',
      ];

      for (const pattern of searchPatterns) {
        const times = await runMultipleTimes(async () => {
          await act(async () => {
            result.current.setSearchText(pattern);
          });
        }, 3);

        const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
        console.log(
          `Recherche "${pattern}" - Moyenne: ${avgTime.toFixed(2)}ms`
        );

        expect(avgTime).toBeLessThan(150);
      }
    });

    test('devrait gérer les recherches partielles efficacement', async () => {
      const { result } = renderHook(() => usePatientsPage(), { wrapper });

      const patients = generateMockPatients(1500);

      await act(async () => {
        result.current.setPatients(patients);
      });

      // Test avec recherche partielle
      const partialSearches = ['Al', 'Du', '012', '@example'];

      for (const search of partialSearches) {
        const startTime = performance.now();

        await act(async () => {
          result.current.setSearchText(search);
        });

        const endTime = performance.now();
        const duration = endTime - startTime;

        console.log(
          `Recherche partielle "${search}" - Durée: ${duration.toFixed(2)}ms`
        );
        expect(duration).toBeLessThan(100);
        expect(result.current.filteredCount).toBeGreaterThanOrEqual(0);
      }
    });
  });

  describe('Benchmarks et métriques de performance', () => {
    test('benchmark complet du système de filtrage', async () => {
      const { result } = renderHook(() => usePatientsPage(), { wrapper });

      const benchmarkResults = {
        setup: { patients: 0, time: 0 },
        search: { operations: 0, totalTime: 0, avgTime: 0 },
        filter: { operations: 0, totalTime: 0, avgTime: 0 },
        selection: { operations: 0, totalTime: 0, avgTime: 0 },
      };

      // Setup avec 2000 patients
      const patients = generateMockPatients(2000);
      const setupTime = await measurePerformance(async () => {
        await act(async () => {
          result.current.setPatients(patients);
        });
      });

      benchmarkResults.setup = { patients: 2000, time: setupTime };

      // Benchmark recherche
      const searchTimes = await runMultipleTimes(async () => {
        await act(async () => {
          result.current.setSearchText(Math.random().toString(36).substring(7));
        });
      }, 20);

      benchmarkResults.search = {
        operations: 20,
        totalTime: searchTimes.reduce((a, b) => a + b, 0),
        avgTime: searchTimes.reduce((a, b) => a + b, 0) / searchTimes.length,
      };

      // Benchmark filtrage par date
      const filterTimes = await runMultipleTimes(async () => {
        await act(async () => {
          const tags = Object.values(PatientFilterByDateRangeTag);
          result.current.setFilterTag(
            tags[Math.floor(Math.random() * tags.length)]
          );
        });
      }, 15);

      benchmarkResults.filter = {
        operations: 15,
        totalTime: filterTimes.reduce((a, b) => a + b, 0),
        avgTime: filterTimes.reduce((a, b) => a + b, 0) / filterTimes.length,
      };

      // Benchmark sélection
      const selectionTimes = await runMultipleTimes(async () => {
        await act(async () => {
          const randomId = `patient-${Math.floor(Math.random() * 2000) + 1}`;
          result.current.togglePatientSelection(randomId);
        });
      }, 25);

      benchmarkResults.selection = {
        operations: 25,
        totalTime: selectionTimes.reduce((a, b) => a + b, 0),
        avgTime:
          selectionTimes.reduce((a, b) => a + b, 0) / selectionTimes.length,
      };

      console.log('=== BENCHMARK RESULTS ===');
      console.log(
        `Setup: ${benchmarkResults.setup.time.toFixed(2)}ms pour ${benchmarkResults.setup.patients} patients`
      );
      console.log(
        `Search: ${benchmarkResults.search.avgTime.toFixed(2)}ms/op (${benchmarkResults.search.operations} ops)`
      );
      console.log(
        `Filter: ${benchmarkResults.filter.avgTime.toFixed(2)}ms/op (${benchmarkResults.filter.operations} ops)`
      );
      console.log(
        `Selection: ${benchmarkResults.selection.avgTime.toFixed(2)}ms/op (${benchmarkResults.selection.operations} ops)`
      );

      // Assertions de performance
      expect(benchmarkResults.setup.time).toBeLessThan(100);
      expect(benchmarkResults.search.avgTime).toBeLessThan(50);
      expect(benchmarkResults.filter.avgTime).toBeLessThan(30);
      expect(benchmarkResults.selection.avgTime).toBeLessThan(20);
    });

    test('métriques de mémoire et stabilité', () => {
      const { result } = renderHook(() => usePatientsPage(), { wrapper });

      // Test de stabilité mémoire
      const patients = generateMockPatients(500);

      act(() => {
        result.current.setPatients(patients);
      });

      const initialMemory = process.memoryUsage?.() || { heapUsed: 0 };

      // Effectuer plusieurs opérations
      for (let i = 0; i < 50; i++) {
        act(() => {
          result.current.setSearchText(`test${i}`);
          result.current.setFilterTag(PatientFilterByDateRangeTag.ALL);
          result.current.togglePatientSelection(`patient-${(i % 500) + 1}`);
        });
      }

      const finalMemory = process.memoryUsage?.() || { heapUsed: 0 };
      const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;

      console.log(
        `Augmentation mémoire: ${(memoryIncrease / 1024 / 1024).toFixed(2)} MB`
      );

      // L'augmentation mémoire devrait être raisonnable
      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024); // < 50MB
    });
  });
});
