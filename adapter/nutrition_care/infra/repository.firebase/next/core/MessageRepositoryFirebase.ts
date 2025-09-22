import {
  Message,
  CareMessageRepository,
} from "@core/nutrition_care/domain/next/core";
import { AggregateID, IEventBus, InfrastructureMapper } from "@shared";
import { FirebaseEntityBaseRepository } from "../../../../../shared/repository.firebase";
import { MessagePersistenceDto } from "../../../dtos/next/core";

export class MessageRepositoryFirebase
  extends FirebaseEntityBaseRepository<
    Message,
    MessagePersistenceDto
  >
  implements CareMessageRepository
{
  constructor(
    mapper: InfrastructureMapper<Message, MessagePersistenceDto>,
    eventBus: IEventBus | null = null
  ) {
    super("messages", mapper, eventBus);
  }

  async exist(id: AggregateID): Promise<boolean> {
    return this._exist(id);
  }

  // Expose protected methods as public to satisfy interface
  async getAll(): Promise<Message[]> {
    return super.getAll();
  }

  async getById(id: AggregateID): Promise<Message> {
    return super.getById(id);
  }

  async save(entity: Message): Promise<void> {
    return super.save(entity);
  }

  async delete(id: AggregateID): Promise<void> {
    return super.delete(id);
  }

  async remove(entity: Message): Promise<void> {
    return super.remove(entity);
  }
}
