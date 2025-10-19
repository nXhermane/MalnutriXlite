import { usePediatricApp } from "@/adapter";
import { AggregateID } from "@/core/shared";
import { emptyToUndefined } from "@/utils";
import { useState } from "react";
import { useForm } from "../../utils";
import { uiBus } from "@/uiBus";

export function useAddPatientFormHandle() {
  const [addedPatientInfo, setAddedPatientInfo] = useState<{
    id: AggregateID;
    fullname: string;
  } | null>(null);

  const { patientService } = usePediatricApp();
  const formProps = useForm({
    submitFn: async (data) => {
      const createPatientData = {
        name: data.fullName,
        gender: data.gender,
        birthday: data.birthDate,
        address: {
          country: emptyToUndefined(data.country),
          city: emptyToUndefined(data.city),
          postalCode: emptyToUndefined(data.postalCode),
          street: emptyToUndefined(data.street),
        },
        contact: {
          email: emptyToUndefined(data.email),
          tel: emptyToUndefined(data.phone),
        },
        parents: {
          father: emptyToUndefined(data.fatherName),
          mother: emptyToUndefined(data.motherName),
        },
      };
      const result = await patientService.create({ data: createPatientData });
      if ("data" in result) {
         uiBus.emit("patient:list:update");
        setAddedPatientInfo({
          id: result.data.id,
          fullname: createPatientData.name,
        });
      } else {
        throw new Error(JSON.parse(result.content));
      }
    }
  })
  return {
    ...formProps,
    addedPatientInfo,
  };
}
