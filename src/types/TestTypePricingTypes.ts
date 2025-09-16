export default interface TestTypePricingTypes {
  id: number;
  modality: string;
  test_type: string;
  modality_id: number;
  test_type_id: number;
  amount: number;
  client_id: number;
  client_branch_id: number;
  inserted_by: number;
  estatus: number;
}

export type { TestTypePricingTypes };
