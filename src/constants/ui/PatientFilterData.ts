export enum PatientFilterByDateRangeTag {
    ALL = 'all',
    THIS_MONTH = 'this_month',
    LAST_MONTH = 'last_month',
    LAST_THIRD_MONTH = 'last_third_month',
    EXTRA_FILTER = 'extra_filter'
}

export const PatientFilterItems = [
    { value: PatientFilterByDateRangeTag.ALL, label: "Tous" },
    { value: PatientFilterByDateRangeTag.THIS_MONTH, label: "Ce mois" },
    { value: PatientFilterByDateRangeTag.LAST_MONTH, label: "Mois dernier" },
    { value: PatientFilterByDateRangeTag.LAST_THIRD_MONTH, label: "3 dernier mois" },
    { value: PatientFilterByDateRangeTag.EXTRA_FILTER, label: "Filtres" }
]