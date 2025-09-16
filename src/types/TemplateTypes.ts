export interface TemplateTypes {
  id: number;
  report_template_name: string;
  modality_id: number;
  test_type_id: number;
  inserted_time: string;
  estatus: number;
  modality: string;
  test_type: string;
  short_code: string;
  date: Date;
  status: "Active" | "In Active";
  template:string;
}
