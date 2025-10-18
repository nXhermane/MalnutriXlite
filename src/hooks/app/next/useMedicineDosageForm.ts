import { DynamicFormZodSchemaType, FormSchema } from "@/components/custom";
import { useMedicines } from "./useMedicines";
import { useMemo, useState } from "react";
import { AgeField, AgeZodSchema, validateWithSchemaPipeline, WeightField, WeightZodSchema } from "@/src/constants/ui";
import z from "zod";
import { AnthroSystemCodes } from "@/core/constants";

export function useMedicineDosageForm(): {
    data: {
        schema: FormSchema,
        zodSchema: DynamicFormZodSchemaType
    } | null, onLoading: boolean, error: string | null
} {
    const [onLoading, setOnLoading] = useState<boolean>(false);
    const { data, error, isLoading } = useMedicines();
    const formData = useMemo(() => {
        setOnLoading(true)
        if (data) {
            const schema: FormSchema = [
                {
                    fields: [
                        {
                            type: "select",
                            name: "medicine",
                            label: "",
                            selectOptions: [...data.map(value => ({
                                label: value.name,
                                value: value.code
                            }))],
                            default: data[0].code
                        },

                    ],

                    section: "Sélectionnez le médicaments"
                },
                {
                    fields: [
                        WeightField,
                        AgeField
                    ],
                    section: "Données du patient"
                }
            ]
            const zodSchema: DynamicFormZodSchemaType = {
                validate(data) {
                    const zodSchemaLists: z.ZodTypeAny[] = [
                        AgeZodSchema,
                        z.object({
                            [AnthroSystemCodes.WEIGHT]: WeightZodSchema.transform(data => {
                                return data.unit === "kg" ? data.value : data.value / 1000
                            })
                        }),
                        z.object({
                            medicine: z.string().nonempty()
                        })
                    ]
                    return validateWithSchemaPipeline(data, zodSchemaLists)
                },
            }
            setOnLoading(false)
            return { schema, zodSchema }
        }
        setOnLoading(false);
        return {
            schema: [], zodSchema: {
                validate(data: any) {
                    return validateWithSchemaPipeline(data, [])
                },
            }
        }
    }, [data])

    return { data: formData, onLoading: onLoading || isLoading, error: error?.message || null };
} 