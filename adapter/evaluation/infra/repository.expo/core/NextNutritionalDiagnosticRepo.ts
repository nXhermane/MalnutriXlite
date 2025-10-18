import { EntityBaseRepositoryExpo, RepositoryException, RepositoryNotFoundError } from "@/adapter/shared";
import { next_nutritional_diagnostics } from "../db";
import { NextNutritionalDiagnosticPersistenceDto } from "../../dtos";
import { NextNutritionalDiagnostic } from "@/core/evaluation";
import { AggregateID, InfraMapToDomainError } from "@/core/shared";
import { eq, or } from "drizzle-orm";

export class NextNutritionalDiagnosticRepositoryExpoImpl extends EntityBaseRepositoryExpo<
    NextNutritionalDiagnostic,
    NextNutritionalDiagnosticPersistenceDto,
    typeof next_nutritional_diagnostics
> {
    // Nom d'entité pour synchronisation
    protected readonly entityType = 'next_nutritional_diagnostic' as const;
    override async getAll(): Promise<NextNutritionalDiagnostic[]> {
        throw new Error("Not Usable");
    }
    override async getById(id: AggregateID): Promise<NextNutritionalDiagnostic> {
        throw new Error("Not Usable");
    }
    async getByIdOrPatientId(id: AggregateID): Promise<NextNutritionalDiagnostic> {
        try {
            const entityRecord = this.db
                .select()
                .from(this.table)
                .where(
                    or(
                        eq(this.table.id, id as string),
                        eq(this.table.patientId, id as string)
                    )
                )
                .get();
            if (!entityRecord) {
                throw new RepositoryNotFoundError(`Entity with id [${id}] not found.`);
            }
            return this.mapper.toDomain(entityRecord);
        } catch (e: unknown) {
            if (
                e instanceof InfraMapToDomainError ||
                e instanceof RepositoryNotFoundError
            ) {
                throw e;
            } else {
                throw new RepositoryException(
                    `[${id}]: Repository getting internal error`,
                    e as Error
                );
            }
        }
    }

}