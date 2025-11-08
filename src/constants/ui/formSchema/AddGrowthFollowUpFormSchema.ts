import { FormSchema } from "@/components/custom";
import { AgeField, AgeZodSchema, HeadCircumferenceField, HeadCircumferenceZodSchema, HeightField, HeightZodSchema, LengthField, LengthZodSchema, MUACField, MUACZodSchema, SexField, SexZodSchema, SSFField, SSFZodSchema, TSFField, TSFZodSchema, WeightField, WeightZodSchema } from "./sharedAnthropometricDataForm";
import z from "zod";
import { makeOptionalSchema, validateWithSchemaPipeline } from "./utils";
import { AnthroSystemCodes } from "@/core/constants";

export const AddSerieFormSchema: FormSchema = [
    {
        section: "",
        fields: [
            {
                type: "text",
                default: "",
                label: "Nom",
                name: "name",
                isRequire: true,
                placeholder: "Ex: Jean",
                helperText: 'Entrer le nom du patient à suivre'
            }
            ,
            SexField
        ]
    }
]


export const AddSerieFormZodSchema = {
    validate(data: any) {
        const zodSchemaLists: z.ZodTypeAny[] = [
            SexZodSchema,
            z.object({
                name: z.string().nonempty({ message: "Le nom du patient à suivre est require" })
            })
        ]
        return validateWithSchemaPipeline(data, zodSchemaLists)
    }
}


export const AddEntryFormSchema: FormSchema = [
    {
        section: 'Général',
        fields: [AgeField]
    },
    {
        section: 'Anthropométrie',
        fields: [
            WeightField,
            HeightField,
            LengthField,
            MUACField,
            HeadCircumferenceField,
            TSFField,
            SSFField,
        ]
    }
]

export const AddEntryFormZodSchema = {
    validate(data: any) {
        const zodSchemaLists: z.ZodTypeAny[] = [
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
            AgeZodSchema,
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
                            'Juste une taille des deux doit être fournir, soit la taille couchée soit la taille debout.',
                        path: [AnthroSystemCodes.HEIGHT, AnthroSystemCodes.LENGTH],
                    }
                ),
        ];
        return validateWithSchemaPipeline(data, zodSchemaLists);
    }
}