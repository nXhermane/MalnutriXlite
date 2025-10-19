// Désactiver les mocks React Native pour les tests React
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  RN.Platform.OS = 'android';
  return RN;
});

// Désactiver le setup React Native pour les tests React
// import 'react-native-gesture-handler/jestSetup';

// Mock pour expo-sqlite
jest.mock('expo-sqlite', () => ({
  openDatabaseSync: jest.fn(() => ({
    execAsync: jest.fn(),
    runAsync: jest.fn(),
    getAllAsync: jest.fn(),
    getFirstAsync: jest.fn(),
    closeAsync: jest.fn(),
  })),
  SQLiteDatabase: jest.fn(),
}));

// Mock pour @react-native-firebase
jest.mock('@react-native-firebase/auth', () => ({
  __esModule: true,
  default: () => ({
    currentUser: { uid: 'test-user-id' },
  }),
}));

jest.mock('@react-native-firebase/firestore', () => ({
  __esModule: true,
  default: () => ({
    collection: jest.fn(() => ({
      doc: jest.fn(() => ({
        get: jest.fn(() => Promise.resolve({ exists: true, data: () => ({}) })),
        set: jest.fn(() => Promise.resolve()),
        update: jest.fn(() => Promise.resolve()),
        delete: jest.fn(() => Promise.resolve()),
      })),
    })),
    batch: jest.fn(() => ({
      commit: jest.fn(() => Promise.resolve()),
    })),
  }),
}));

// Mock pour drizzle-orm
jest.mock('drizzle-orm/expo-sqlite', () => ({
  drizzle: jest.fn(() => ({
    select: jest.fn(() => ({
      from: jest.fn(() => ({
        where: jest.fn(() => ({
          get: jest.fn(() => Promise.resolve(null)),
          all: jest.fn(() => Promise.resolve([])),
        })),
      })),
    })),
    insert: jest.fn(() => ({
      values: jest.fn(() => ({
        run: jest.fn(() => Promise.resolve()),
      })),
    })),
    update: jest.fn(() => ({
      set: jest.fn(() => ({
        where: jest.fn(() => ({
          run: jest.fn(() => Promise.resolve()),
        })),
      })),
    })),
    delete: jest.fn(() => ({
      where: jest.fn(() => ({
        run: jest.fn(() => Promise.resolve()),
      })),
    })),
  })),
  ExpoSQLiteDatabase: jest.fn(),
}));

// Mock pour drizzle-orm (eq function)
jest.mock('drizzle-orm', () => ({
  eq: jest.fn((a, b) => ({ a, b })),
}));

// Configuration globale pour les tests
global.console = {
  ...console,
  // Supprimer les logs en mode test
  log: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};
