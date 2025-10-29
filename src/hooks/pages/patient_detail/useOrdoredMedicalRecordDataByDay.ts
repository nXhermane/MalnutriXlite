import { useEffect, useMemo, useState } from 'react';
import { MedicalRecordDto } from '@/core/medical_record';

export type MedicalRecordDataOrdoredByDay = {
  recordDate: Date;
  anthrop: MedicalRecordDto['anthropometricData'];
  clinical: MedicalRecordDto['clinicalData'];
  biological: MedicalRecordDto['biologicalData'];
  complication: MedicalRecordDto['complicationData'];
}[];

export function useOrdoredMedicalRecordDataByDay(
  medicalRecord?: MedicalRecordDto
) {
  const [orderedData, setOrderedData] = useState<MedicalRecordDataOrdoredByDay>(
    []
  );

  const iterateAndGroupByDate = useMemo(() => {
    return <T extends { recordedAt: string; updatedAt: string }>(
      accumulator: { [date: string]: MedicalRecordDataOrdoredByDay[number] },
      dataArray: T[],
      key: keyof Omit<MedicalRecordDataOrdoredByDay[number], 'recordDate'>
    ) => {
      const filteredDataArray = dataArray.sort(
        (a, b) =>
          new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
      );
      for (const item of filteredDataArray) {
        const date = new Date(item.recordedAt);
        const composedDate = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
        if (!accumulator[composedDate]) {
          accumulator[composedDate] = {
            recordDate: new Date(composedDate),
            anthrop: [],
            clinical: [],
            biological: [],
            complication: [],
          };
        }
        accumulator[composedDate][key].push(item as any);
      }
    };
  }, []);

  useEffect(() => {
    if (!medicalRecord) return;

    const {
      anthropometricData,
      biologicalData,
      clinicalData,
      complicationData,
    } = medicalRecord;
    const groupedData: {
      [date: string]: MedicalRecordDataOrdoredByDay[number];
    } = {};

    iterateAndGroupByDate(groupedData, anthropometricData, 'anthrop');
    iterateAndGroupByDate(groupedData, clinicalData, 'clinical');
    iterateAndGroupByDate(groupedData, biologicalData, 'biological');
    iterateAndGroupByDate(groupedData, complicationData, 'complication');

    // Transformer en tableau trié
    const sortedArray: MedicalRecordDataOrdoredByDay = Object.values(
      groupedData
    ).sort((a, b) => b.recordDate.getTime() - a.recordDate.getTime());

    setOrderedData(sortedArray);
  }, [medicalRecord, iterateAndGroupByDate]);

  return orderedData;
}
