import {
  DailyCareJournal,
  DailyCareJournalRepository,
} from '@core/nutrition_care';
import { AggregateID, IEventBus, InfrastructureMapper } from '@shared';
import { FirebaseEntityBaseRepository } from '../../../../shared/repository.firebase';
import { DailyJournalPersistenceDto } from '../../dtos';

export class DailyCareJournalRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    DailyCareJournal,
    DailyJournalPersistenceDto
  >
  implements DailyCareJournalRepository
{
  constructor(
    mapper: InfrastructureMapper<DailyCareJournal, DailyJournalPersistenceDto>,
    eventBus: IEventBus | null = null
  ) {
    super('dailyCareJournals', mapper, eventBus);
  }

  // Expose protected methods as public to satisfy interface
  async getAll(): Promise<DailyCareJournal[]> {
    return super.getAll();
  }

  async getById(id: AggregateID): Promise<DailyCareJournal> {
    return super.getById(id);
  }

  async save(entity: DailyCareJournal): Promise<void> {
    return super.save(entity);
  }

  async delete(id: AggregateID): Promise<void> {
    return super.delete(id);
  }

  async remove(entity: DailyCareJournal): Promise<void> {
    return super.remove(entity);
  }
}
