import { PatientSyncPortCloud } from '../../../../../adapter/patient/infra/sync/PatientSyncPortCloud';
import { PatientPersistenceDto } from '../../../../../adapter/patient/infra/dtos';

describe('PatientSyncPortCloud', () => {
  let syncPort: PatientSyncPortCloud;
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

    syncPort = new PatientSyncPortCloud();
  });

  describe('Basic functionality', () => {
    it('should be instantiable', () => {
      expect(syncPort).toBeDefined();
      expect(syncPort.entityType).toBe('patient');
    });

    it('should have all required methods', () => {
      expect(typeof syncPort.exists).toBe('function');
      expect(typeof syncPort.getRawData).toBe('function');
      expect(typeof syncPort.saveRaw).toBe('function');
      expect(typeof syncPort.updateRaw).toBe('function');
      expect(typeof syncPort.deleteRaw).toBe('function');
      expect(typeof syncPort.getAllRaw).toBe('function');
      expect(typeof syncPort.beginTransaction).toBe('function');
    });
  });

  describe('CRUD operations', () => {
    it('should handle saveRaw operation', async () => {
      // Test que la méthode existe et peut être appelée
      await expect(syncPort.saveRaw(mockPatientData)).resolves.not.toThrow();
    });

    it('should handle updateRaw operation', async () => {
      const updatedData = { ...mockPatientData, name: 'Jane Doe' };
      await expect(
        syncPort.updateRaw('patient-1', updatedData)
      ).resolves.not.toThrow();
    });

    it('should handle deleteRaw operation', async () => {
      await expect(syncPort.deleteRaw('patient-1')).resolves.not.toThrow();
    });

    it('should handle exists operation', async () => {
      const result = await syncPort.exists('patient-1');
      expect(typeof result).toBe('boolean');
    });

    it('should handle getRawData operation', async () => {
      const result = await syncPort.getRawData('patient-1');
      expect(result === null || typeof result === 'object').toBe(true);
    });

    it('should handle getAllRaw operation', async () => {
      const result = await syncPort.getAllRaw();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('Transaction', () => {
    it('should return a transaction object', async () => {
      const transaction = await syncPort.beginTransaction();
      expect(transaction).toBeDefined();
      expect(typeof transaction.commit).toBe('function');
      expect(typeof transaction.rollback).toBe('function');
    });
  });
});
