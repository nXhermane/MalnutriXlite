import { EntityBaseRepositoryExpoWithCodeColumn } from "@/adapter/shared";
import { DiagnosticRule, DiagnosticRuleRepository } from "@/core/evaluation/domain/diagnostic_rule";
import { NextDiagnosticRuleDtos } from "../../../dtos";
import { next_diagnostic_rule } from "../../db";

export class DiagnosticRuleRepositoryExpoImpl extends EntityBaseRepositoryExpoWithCodeColumn<DiagnosticRule, NextDiagnosticRuleDtos.DiagnosticRulePersistenceDto, typeof next_diagnostic_rule> implements DiagnosticRuleRepository { }