import { AggregateID } from "@/core/shared"
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export enum PatientInteractionType {
    VIEW = 'view',
    ADDED = 'added',
    ADD_DATA = 'add_data',
    DELETE = 'delete'
}

export type PatientUiInteraction = {
    id: AggregateID;
    date: number
    lastInteraction: PatientInteractionType
}
const initialState: PatientUiInteraction[] = [];
const patientInteractionSlice = createSlice({
    name: "patientInteractionSlice",
    initialState,
    reducers: {
        recordPatientActivity(state, action: PayloadAction<Omit<PatientUiInteraction, "date">>) {
            const findedIndex = state.findIndex(p => p.id === action.payload.id)
            if (findedIndex != -1) {
                state.splice(findedIndex, 1)
            }
            if (action.payload.lastInteraction !== PatientInteractionType.DELETE) {
                state.unshift({ ...action.payload, date: Date.now() })
            }
        }
    }
})
export const { recordPatientActivity } = patientInteractionSlice.actions;
export const patientUiInteractionsReducer = patientInteractionSlice.reducer;