import {
  bindEventHandler,
  DomainEventMessage,
  EventHandler,
  EventHandlerExecutionFailed,
  UseCase,
} from '@shared';
import { PatientCreatedData, PatientCreatedEvent } from '../../../patient';
import {
  CreateMedicalRecordRequest,
  CreateMedicalRecordResponse,
} from '../next/useCases';

@DomainEventMessage(
  'After Patient Created Event , On NextMedicalRecord BC Create a new NextMedicalRecord',
  true
)
export class AfterPatientCreatedNextMedicalRecordHandler extends EventHandler<
  PatientCreatedData,
  PatientCreatedEvent
> {
  constructor(
    private readonly createNextMedicalRecordUseCase: UseCase<
      CreateMedicalRecordRequest,
      CreateMedicalRecordResponse
    >,
    priority?: number
  ) {
    super(priority);
  }
  async execute(event: PatientCreatedEvent): Promise<void> {
    await this.onPatientCreatedEvent(event.data);
  }
  private async onPatientCreatedEvent(eventData: PatientCreatedData) {
    const result = await this.createNextMedicalRecordUseCase.execute({
      patientId: eventData.id.toString(),
    });
    if (result.isLeft())
      throw new EventHandlerExecutionFailed(
        JSON.stringify((result.value as any)?.err)
      );
  }
}
bindEventHandler(
  AfterPatientCreatedNextMedicalRecordHandler,
  PatientCreatedEvent
);
