import { ActionQueue } from '../../../../adapter/shared/sync/ActionQueue';
import {
  ActionItem,
  SyncAction,
} from '../../../../adapter/shared/sync/syncTypes';

// Mock pour QueueStorageSQLite
const mockQueueStorage = {
  saveAction: jest.fn(),
  getPendingActions: jest.fn(),
  markActionProcessed: jest.fn(),
  getAllActions: jest.fn(),
};

describe('ActionQueue', () => {
  let actionQueue: ActionQueue;

  beforeEach(() => {
    jest.clearAllMocks();
    actionQueue = new ActionQueue(mockQueueStorage as any);
  });

  describe('recordAction', () => {
    it('should save CREATE action', async () => {
      const action: ActionItem = {
        id: '1',
        entityType: 'patient',
        entityId: 'patient-1',
        action: 'CREATE',
        data: { name: 'John Doe' },
        timestamp: Date.now(),
        processed: false,
      };

      await actionQueue.recordAction(action);

      expect(mockQueueStorage.saveAction).toHaveBeenCalledWith(action);
    });

    it('should save UPDATE action', async () => {
      const action: ActionItem = {
        id: '2',
        entityType: 'patient',
        entityId: 'patient-1',
        action: 'UPDATE',
        data: { name: 'Jane Doe' },
        timestamp: Date.now(),
        processed: false,
      };

      await actionQueue.recordAction(action);

      expect(mockQueueStorage.saveAction).toHaveBeenCalledWith(action);
    });

    it('should save DELETE action', async () => {
      const action: ActionItem = {
        id: '3',
        entityType: 'patient',
        entityId: 'patient-1',
        action: 'DELETE',
        data: null,
        timestamp: Date.now(),
        processed: false,
      };

      await actionQueue.recordAction(action);

      expect(mockQueueStorage.saveAction).toHaveBeenCalledWith(action);
    });
  });

  describe('getPendingActions', () => {
    it('should return pending actions for entity type', async () => {
      const actions: ActionItem[] = [
        {
          id: '1',
          entityType: 'patient',
          entityId: 'patient-1',
          action: 'CREATE',
          data: { name: 'John' },
          timestamp: Date.now(),
          processed: false,
        },
      ];

      mockQueueStorage.getPendingActions.mockResolvedValue(actions);

      const result = await actionQueue.getPendingActions('patient');

      expect(mockQueueStorage.getPendingActions).toHaveBeenCalledWith(
        'patient'
      );
      expect(result).toEqual(actions);
    });
  });

  describe('Consolidation logic', () => {
    it('should consolidate CREATE + UPDATE into single CREATE with latest data', async () => {
      const actions: ActionItem[] = [
        {
          id: '1',
          entityType: 'patient',
          entityId: 'patient-1',
          action: 'CREATE',
          data: { name: 'John', age: 25 },
          timestamp: 1000,
          processed: false,
        },
        {
          id: '2',
          entityType: 'patient',
          entityId: 'patient-1',
          action: 'UPDATE',
          data: { name: 'John Doe', age: 26 },
          timestamp: 2000,
          processed: false,
        },
      ];

      mockQueueStorage.getPendingActions.mockResolvedValue(actions);

      const result = await actionQueue.getPendingActions('patient');

      // La consolidation devrait retourner une seule action CREATE avec les données les plus récentes
      expect(result).toHaveLength(1);
      expect(result[0].action).toBe('CREATE');
      expect(result[0].data).toEqual({ name: 'John Doe', age: 26 });
    });

    it('should consolidate CREATE + DELETE into no actions', async () => {
      const actions: ActionItem[] = [
        {
          id: '1',
          entityType: 'patient',
          entityId: 'patient-1',
          action: 'CREATE',
          data: { name: 'John' },
          timestamp: 1000,
          processed: false,
        },
        {
          id: '2',
          entityType: 'patient',
          entityId: 'patient-1',
          action: 'DELETE',
          data: null,
          timestamp: 2000,
          processed: false,
        },
      ];

      mockQueueStorage.getPendingActions.mockResolvedValue(actions);

      const result = await actionQueue.getPendingActions('patient');

      // CREATE + DELETE = rien à synchroniser
      expect(result).toHaveLength(0);
    });

    it('should consolidate multiple UPDATEs into single UPDATE with latest data', async () => {
      const actions: ActionItem[] = [
        {
          id: '1',
          entityType: 'patient',
          entityId: 'patient-1',
          action: 'UPDATE',
          data: { name: 'John' },
          timestamp: 1000,
          processed: false,
        },
        {
          id: '2',
          entityType: 'patient',
          entityId: 'patient-1',
          action: 'UPDATE',
          data: { name: 'John Doe', age: 26 },
          timestamp: 2000,
          processed: false,
        },
      ];

      mockQueueStorage.getPendingActions.mockResolvedValue(actions);

      const result = await actionQueue.getPendingActions('patient');

      expect(result).toHaveLength(1);
      expect(result[0].action).toBe('UPDATE');
      expect(result[0].data).toEqual({ name: 'John Doe', age: 26 });
    });
  });

  describe('markActionProcessed', () => {
    it('should mark action as processed', async () => {
      const actionId = 'action-1';

      await actionQueue.markActionProcessed(actionId);

      expect(mockQueueStorage.markActionProcessed).toHaveBeenCalledWith(
        actionId
      );
    });
  });
});
