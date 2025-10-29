import { PatientSyncPortLocal } from '../../../../../adapter/patient/infra/sync/PatientSyncPortLocal';
import { PatientPersistenceDto } from '../../../../../adapter/patient/infra/dtos';

// Mock pour SQLiteDatabase
const mockSQLiteDb = {
  // Mock des méthodes nécessaires
};

// Mock pour drizzle
const mockDrizzleDb = {
  select: jest.fn(() => ({
    from: jest.fn(() => ({
      where: jest.fn(() => ({
        get: jest.fn(),
        all: jest.fn(),
      })),
      all: jest.fn(),
    })),
  })),
  insert: jest.fn(() => ({
    values: jest.fn(),
  })),
  update: jest.fn(() => ({
    set: jest.fn(() => ({
      where: jest.fn(),
    })),
  })),
  delete: jest.fn(() => ({
    where: jest.fn(),
  })),
};

// Mock des imports
jest.mock('drizzle-orm/expo-sqlite', () => ({
  drizzle: jest.fn(() => mockDrizzleDb),
}));

jest.mock('drizzle-orm', () => ({
  eq: jest.fn((a, b) => ({ a, b })),
}));

describe('PatientSyncPortLocal', () => {
  let syncPort: PatientSyncPortLocal;
  let mockPatientData: PatientPersistenceDto;

  beforeEach(() => {
    jest.clearAllMocks();

    mockPatientData = {
      id: 'patient-1',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      name: 'John Doe',
      gender: 'M',
      birthday: '2000-01-01',
      parents: { mother: 'Jane Doe', father: 'John Smith' },
      contact: { email: 'john@example.com', tel: '+1234567890' },
      address: {
        street: '123 Main St',
        city: 'Anytown',
        postalCode: '12345',
        country: 'US',
      },
      registrationDate: '2024-01-01',
    };

    syncPort = new PatientSyncPortLocal(mockSQLiteDb as any);
  });

  describe('exists', () => {
    it('should return true when patient exists', async () => {
      mockDrizzleDb
        .select()
        .from()
        .where()
        .get.mockResolvedValue(mockPatientData);

      const result = await syncPort.exists('patient-1');

      expect(result).toBe(true);
      expect(mockDrizzleDb.select).toHaveBeenCalled();
    });

    it('should return false when patient does not exist', async () => {
      mockDrizzleDb.select().from().where().get.mockResolvedValue(null);

      const result = await syncPort.exists('patient-1');

      expect(result).toBe(false);
    });
  });

  describe('getRawData', () => {
    it('should return patient data when exists', async () => {
      mockDrizzleDb
        .select()
        .from()
        .where()
        .get.mockResolvedValue(mockPatientData);

      const result = await syncPort.getRawData('patient-1');

      expect(result).toEqual(mockPatientData);
    });

    it('should return null when patient does not exist', async () => {
      mockDrizzleDb.select().from().where().get.mockResolvedValue(null);

      const result = await syncPort.getRawData('patient-1');

      expect(result).toBeNull();
    });
  });

  describe('saveRaw', () => {
    it('should save patient data', async () => {
      await syncPort.saveRaw(mockPatientData);

      expect(mockDrizzleDb.insert).toHaveBeenCalled();
    });
  });

  describe('updateRaw', () => {
    it('should update patient data', async () => {
      const updatedData = { ...mockPatientData, name: 'Jane Doe' };

      await syncPort.updateRaw('patient-1', updatedData);

      expect(mockDrizzleDb.update).toHaveBeenCalled();
    });
  });

  describe('deleteRaw', () => {
    it('should delete patient data', async () => {
      await syncPort.deleteRaw('patient-1');

      expect(mockDrizzleDb.delete).toHaveBeenCalled();
    });
  });

  describe('getAllRaw', () => {
    it('should return all patients', async () => {
      const patients = [mockPatientData];
      mockDrizzleDb.select().from().all.mockResolvedValue(patients);

      const result = await syncPort.getAllRaw();

      expect(result).toEqual(patients);
      expect(mockDrizzleDb.select().from().all).toHaveBeenCalled();
    });
  });

  describe('beginTransaction', () => {
    it('should return a SQLiteSyncTransaction', async () => {
      const transaction = await syncPort.beginTransaction();

      expect(transaction).toBeDefined();
      expect(transaction.commit).toBeDefined();
      expect(transaction.rollback).toBeDefined();
    });
  });
});
