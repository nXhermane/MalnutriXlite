import {
  bindEventHandler,
  DomainEventMessage,
  EventHandler,
  EventHandlerExecutionFailed,
  UseCase,
} from '@shared';
import { PatientDeletedData, PatientDeletedEvent } from '../../../patient';
import {
  DeleteMedicalRecordRequest,
  DeleteMedicalRecordResponse,
} from '../next/useCases';

@DomainEventMessage(
  'After Patient Deleted, On NextMedicalRecord Bc, Delete associated NextMedical Record',
  true
)
export class AfterPatientDeletedNextMedicalRecordHandler extends EventHandler<
  PatientDeletedData,
  PatientDeletedEvent
> {
  constructor(
    private readonly deleteNextMedicalRecordUseCase: UseCase<
      DeleteMedicalRecordRequest,
      DeleteMedicalRecordResponse
    >,
    priority?: number
  ) {
    super(priority);
  }
  async execute(event: PatientDeletedEvent): Promise<void> {
    await this.onPatientDeletedEvent(event.data);
  }
  private async onPatientDeletedEvent(eventData: PatientDeletedData) {
    const deleteNextMedicalRecordRes =
      await this.deleteNextMedicalRecordUseCase.execute({
        medicalRecordId: eventData.id.toString(),
      });
    if (deleteNextMedicalRecordRes.isLeft())
      throw new EventHandlerExecutionFailed(
        JSON.stringify((deleteNextMedicalRecordRes.value as any)?.err)
      );
  }
}
bindEventHandler(
  AfterPatientDeletedNextMedicalRecordHandler,
  PatientDeletedEvent
);
