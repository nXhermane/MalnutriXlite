import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import {
  PatientInteractionType,
  recordPatientActivity,
} from '@/src/store/patientUiInteraction';
import { uiBus } from '@/uiBus';
import { AggregateID } from '@/core/shared';

export const useUiBusListener = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const handlePatientActivity = (payload: {
      id: AggregateID;
      lastInteraction: PatientInteractionType;
    }) => {
      dispatch(recordPatientActivity(payload));
    };

    uiBus.on('patient:activity:record', handlePatientActivity);

    return () => {
      uiBus.off('patient:activity:record', handlePatientActivity);
    };
  }, [dispatch]);
};
