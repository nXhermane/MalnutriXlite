import { AggregateID, Either, ExceptionBase, Result } from "@/core/shared";

export type CreateDiagnosticRuleResponse = Either<ExceptionBase | unknown, Result<{ id: AggregateID }>>;