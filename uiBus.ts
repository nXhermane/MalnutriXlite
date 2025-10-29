import mitt, { type Emitter } from 'mitt';
import { AggregateID } from '@/core/shared';
import { PatientInteractionType } from '@/src/store/patientUiInteraction';

type UiBusEvents = {
  'medical:update': void;
  'nutritional:diagnostic:update': void;
  'patient:list:update': void;
  'patient:activity:record': {
    id: AggregateID;
    lastInteraction: PatientInteractionType;
  };
};

export const uiBus: Emitter<UiBusEvents> = mitt<UiBusEvents>();
