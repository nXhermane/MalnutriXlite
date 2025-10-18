import { User, IUserRepository } from "@core/user";
import { Email } from "@shared";
import { EntityBaseRepositoryExpo, RepositoryException, RepositoryNotFoundError } from "../../../shared";
import { UserPersistenceDto } from "../dtos";
import { users } from "./db";
import { AggregateID, InfraMapToDomainError } from "@shared";
import { eq } from "drizzle-orm";

export class UserRepositoryExpoImpl
  extends EntityBaseRepositoryExpo<
    User,
    UserPersistenceDto,
    typeof users
  >
  implements IUserRepository
{
  async exist(id: AggregateID): Promise<boolean> {
    return this._exist(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    try {
      const record = await this.db
        .select()
        .from(this.table)
        .where(eq(this.table.email, email))
        .limit(1);

      if (!record) {
        return null;
      }

      return this.mapper.toDomain(record as unknown as UserPersistenceDto);
    } catch (e: unknown) {
      if (e instanceof InfraMapToDomainError) {
        throw e;
      } else {
        throw new RepositoryException(
          `[findByEmail]: Repository getting internal error`,
          e as Error
        );
      }
    }
  }

  async findByFirebaseId(firebaseId: string): Promise<User | null> {
    try {
      const record = await this.db
        .select()
        .from(this.table)
        .where(eq(this.table.firebaseId, firebaseId))
        .limit(1);

      if (!record) {
        return null;
      }

      return this.mapper.toDomain(record[0] as unknown as UserPersistenceDto);
    } catch (e: unknown) {
      if (e instanceof InfraMapToDomainError) {
        throw e;
      } else {
        throw new RepositoryException(
          `[findByFirebaseId]: Repository getting internal error`,
          e as Error
        );
      }
    }
  }

  async exists(email: Email): Promise<boolean> {
    try {
      const record = await this.db
        .select()
        .from(this.table)
        .where(eq(this.table.email, email.toString()))
        .limit(1);

      return !!record;
    } catch (e: unknown) {
      throw new RepositoryException(
        `[exists]: Repository getting internal error`,
        e as Error
      );
    }
  }

  async updateLastLogin(userId: string): Promise<void> {
    try {
      await this.db
        .update(this.table)
        .set({ lastLoginAt: new Date().toISOString() })
        .where(eq(this.table.id, userId));
    } catch (e: unknown) {
      throw new RepositoryException(
        `[updateLastLogin]: Repository updating internal error`,
        e as Error
      );
    }
  }
}
