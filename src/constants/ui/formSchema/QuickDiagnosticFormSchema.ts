import { FormSchema } from "@/components/custom";
import { AnthroSystemCodes, CLINICAL_SIGNS } from "@/core/constants";
import z from "zod";
import {
    AgeField,
    AgeZodSchema,
    EdemaField,
    EdemaZodSchema,
    HeadCircumferenceField,
    HeadCircumferenceZodSchema,
    HeightField,
    HeightZodSchema,
    LengthField,
    LengthZodSchema,
    MUACField,
    MUACZodSchema,
    SexField,
    SexZodSchema,
    SSFField,
    SSFZodSchema,
    TSFField,
    TSFZodSchema,
    WeightField,
    WeightZodSchema,
} from "./sharedAnthropometricDataForm";
import { makeOptionalSchema, validateWithSchemaPipeline } from "./utils";

export const QuickDiagnosticFormSchema: FormSchema = [
    {
        section: 'Général',
        fields: [
            AgeField,
            SexField
        ]
    },
    {
        section: "Anthropometrie",
        fields: [
            WeightField,
            HeightField,
            LengthField,
            MUACField,
            HeadCircumferenceField,
            TSFField,
            SSFField,
        ],
    },
    {
        section: "Clinique",
        fields: [Object.assign(EdemaField)],
    },
];

export const QuickDiagnosticFormZodSchema = {
    validate(data: any) {
        const zodSchemaLists: z.ZodTypeAny[] = [
            AgeZodSchema,
            SexZodSchema,
            z.object({
                [CLINICAL_SIGNS.EDEMA]: EdemaZodSchema,
            }),
            z.object({
                [AnthroSystemCodes.WEIGHT]: WeightZodSchema,
            }),
            z.object({
                [AnthroSystemCodes.MUAC]: makeOptionalSchema(MUACZodSchema),
            }),
            z.object({
                [AnthroSystemCodes.HEAD_CIRCUMFERENCE]: makeOptionalSchema(
                    HeadCircumferenceZodSchema
                ),
            }),
            z.object({
                [AnthroSystemCodes.TSF]: makeOptionalSchema(TSFZodSchema),
            }),
            z.object({
                [AnthroSystemCodes.SSF]: makeOptionalSchema(SSFZodSchema),
            }),
            z
                .object({
                    [AnthroSystemCodes.HEIGHT]: makeOptionalSchema(HeightZodSchema),
                    [AnthroSystemCodes.LENGTH]: makeOptionalSchema(LengthZodSchema),
                })
                .refine(
                    data => {
                        if (
                            data[AnthroSystemCodes.LENGTH] &&
                            data[AnthroSystemCodes.HEIGHT]
                        ) {
                            return false;
                        }
                        return (
                            data[AnthroSystemCodes.LENGTH] || data[AnthroSystemCodes.HEIGHT]
                        );
                    },
                    {
                        message:
                            "Juste une taille des deux doit être fournir, soit la taille couchée soit la taille debout.",
                        path: [AnthroSystemCodes.HEIGHT, AnthroSystemCodes.LENGTH],
                    }
                ),
        ];

        return validateWithSchemaPipeline(data, zodSchemaLists);
    },
}