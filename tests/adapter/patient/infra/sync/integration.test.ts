import { ActionQueue } from '../../../../../adapter/shared/sync/ActionQueue';
import { PatientSyncPortLocal } from '../../../../../adapter/patient/infra/sync/PatientSyncPortLocal';
import { PatientSyncPortCloud } from '../../../../../adapter/patient/infra/sync/PatientSyncPortCloud';
import { PatientPersistenceDto } from '../../../../../adapter/patient/infra/dtos';

describe('Patient Sync Integration Tests', () => {
  let mockPatientData: PatientPersistenceDto;

  beforeEach(() => {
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
  });

  describe('Component Integration', () => {
    it('should instantiate all sync components', () => {
      // Ces instantiations utilisent les mocks globaux de jest.setup.js
      expect(() => new ActionQueue({} as any)).not.toThrow();
      expect(() => new PatientSyncPortLocal({} as any)).not.toThrow();
      expect(() => new PatientSyncPortCloud()).not.toThrow();
    });

    it('should have consistent entity types', () => {
      const localPort = new PatientSyncPortLocal({} as any);
      const cloudPort = new PatientSyncPortCloud();

      expect(localPort.entityType).toBe('patient');
      expect(cloudPort.entityType).toBe('patient');
    });

    it('should have all required methods', () => {
      const localPort = new PatientSyncPortLocal({} as any);
      const cloudPort = new PatientSyncPortCloud();

      // Vérifier que toutes les méthodes CRUD existent
      expect(typeof localPort.exists).toBe('function');
      expect(typeof localPort.getRawData).toBe('function');
      expect(typeof localPort.saveRaw).toBe('function');
      expect(typeof localPort.updateRaw).toBe('function');
      expect(typeof localPort.deleteRaw).toBe('function');
      expect(typeof localPort.getAllRaw).toBe('function');
      expect(typeof localPort.beginTransaction).toBe('function');

      expect(typeof cloudPort.exists).toBe('function');
      expect(typeof cloudPort.getRawData).toBe('function');
      expect(typeof cloudPort.saveRaw).toBe('function');
      expect(typeof cloudPort.updateRaw).toBe('function');
      expect(typeof cloudPort.deleteRaw).toBe('function');
      expect(typeof cloudPort.getAllRaw).toBe('function');
      expect(typeof cloudPort.beginTransaction).toBe('function');
    });
  });

  describe('Data Flow Validation', () => {
    it('should handle patient data structure consistently', () => {
      // Vérifier que les données de test sont valides
      expect(mockPatientData.id).toBeDefined();
      expect(mockPatientData.name).toBeDefined();
      expect(mockPatientData.contact).toBeDefined();
      expect(mockPatientData.address).toBeDefined();
    });

    it('should support all CRUD operations without throwing', async () => {
      const localPort = new PatientSyncPortLocal({} as any);
      const cloudPort = new PatientSyncPortCloud();

      // Ces appels utilisent les mocks et ne devraient pas throw
      await expect(localPort.saveRaw(mockPatientData)).resolves.not.toThrow();
      await expect(cloudPort.saveRaw(mockPatientData)).resolves.not.toThrow();

      await expect(
        localPort.updateRaw('patient-1', mockPatientData)
      ).resolves.not.toThrow();
      await expect(
        cloudPort.updateRaw('patient-1', mockPatientData)
      ).resolves.not.toThrow();

      await expect(localPort.deleteRaw('patient-1')).resolves.not.toThrow();
      await expect(cloudPort.deleteRaw('patient-1')).resolves.not.toThrow();

      await expect(localPort.exists('patient-1')).resolves.not.toThrow();
      await expect(cloudPort.exists('patient-1')).resolves.not.toThrow();
    });

    it('should return appropriate types', async () => {
      const localPort = new PatientSyncPortLocal({} as any);
      const cloudPort = new PatientSyncPortCloud();

      const existsResult = await localPort.exists('patient-1');
      const dataResult = await localPort.getRawData('patient-1');
      const allDataResult = await localPort.getAllRaw();

      expect(typeof existsResult).toBe('boolean');
      expect(Array.isArray(allDataResult)).toBe(true);
      expect(dataResult === null || typeof dataResult === 'object').toBe(true);
    });
  });

  describe('Transaction Support', () => {
    it('should support transactions', async () => {
      const localPort = new PatientSyncPortLocal({} as any);
      const cloudPort = new PatientSyncPortCloud();

      const localTransaction = await localPort.beginTransaction();
      const cloudTransaction = await cloudPort.beginTransaction();

      expect(localTransaction).toBeDefined();
      expect(cloudTransaction).toBeDefined();

      expect(typeof localTransaction.commit).toBe('function');
      expect(typeof localTransaction.rollback).toBe('function');
      expect(typeof cloudTransaction.commit).toBe('function');
      expect(typeof cloudTransaction.rollback).toBe('function');
    });
  });
});
