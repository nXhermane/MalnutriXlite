import { FormSchema } from "@/components/custom";
import { SexField, SexZodSchema } from "./sharedAnthropometricDataForm";
import z from "zod";
import { validateWithSchemaPipeline } from "./utils";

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