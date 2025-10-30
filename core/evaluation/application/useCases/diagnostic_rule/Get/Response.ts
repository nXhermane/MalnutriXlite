import { Either, ExceptionBase, Result } from "@/core/shared";
import { DiagnosticRuleDto } from "../../../dtos/diagnostic_rule";

export type GetDiagnosticRuleResponse = Either<ExceptionBase | unknown , Result<DiagnosticRuleDto[]>>;