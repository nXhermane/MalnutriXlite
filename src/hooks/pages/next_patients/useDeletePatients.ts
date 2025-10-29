import { AggregateID } from '@/core/shared';
import { useAsync } from '../../utils';
import { usePediatricApp } from '@/adapter';
import { uiBus } from '@/uiBus';
import { PatientInteractionType } from '@/src/store/patientUiInteraction';

export function useDeletePatients(patientIds: AggregateID[]) {
  const { patientService } = usePediatricApp();
  return useAsync(async () => {
    const results = await Promise.all(
      patientIds.map(id => patientService.delete({ id }))
    );
    for (const result of results) {
      if ('content' in result) {
        throw new Error(JSON.parse(result.content));
      }
    }
    for (const patientId of patientIds) {
      uiBus.emit('patient:activity:record', {
        id: patientId,
        lastInteraction: PatientInteractionType.DELETE,
      });
    }
    uiBus.emit('patient:list:update');
    return true;
  }, [patientService, patientIds]);
}
