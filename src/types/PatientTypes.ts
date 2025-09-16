export interface PatientTypes {
  id: number;
  patient_name: string;
  patient_mobile: string;
  patient_email: string;
  dob: Date | null;
  age: number;
  gender: string;
  address: string;
  inserted_time: Date | null;
  estatus: number;
  clinical_history_count: number;
}
