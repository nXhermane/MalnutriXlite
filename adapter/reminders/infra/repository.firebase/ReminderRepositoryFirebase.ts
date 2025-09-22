import { Reminder, ReminderRepository } from "@core/reminders";
import { AggregateID, IEventBus, InfrastructureMapper } from "@shared";
import { FirebaseEntityBaseRepository } from "../../../shared/repository.firebase";
import { ReminderPersistenceDto } from "../dtos";

export class ReminderRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    Reminder,
    ReminderPersistenceDto
  >
  implements ReminderRepository
{
  constructor(
    mapper: InfrastructureMapper<Reminder, ReminderPersistenceDto>,
    eventBus: IEventBus | null = null
  ) {
    super("reminders", mapper, eventBus);
  }

  // Expose protected methods as public to satisfy interface
  async getAll(): Promise<Reminder[]> {
    return super.getAll();
  }

  async getById(id: AggregateID): Promise<Reminder> {
    return super.getById(id);
  }

  async save(entity: Reminder): Promise<void> {
    return super.save(entity);
  }

  async delete(id: AggregateID): Promise<void> {
    return super.delete(id);
  }

  async remove(entity: Reminder): Promise<void> {
    return super.remove(entity);
  }
}
