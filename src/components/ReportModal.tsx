import { RiStackedView } from "react-icons/ri";

import React, { Fragment, useEffect, useState } from "react";
import { api, AWS_BUCKET_URL } from "@/api/api";
import { showErrorToast, showSuccessToast } from "@/utils/notify";
import LabelHWrap from "./Common/LabelHWrap";
import ReportImages from "@/components/Common/ReportImages";
import CustomInput from "./Common/CustomInput";
import { ReportAnalysisTypes } from "@/types";
import { useFormik } from "formik";
import { isArray, isNum, isStr, isValidUrl } from "@/utils/utils";
import { Dispatch, SetStateAction } from "react";
import useAuth from "@/hooks/useAuth";
import CustomSelectBox from "@/components/Common/CustomSelectBox";
import { initialAnalysisValues } from "@/types/ReportAnalysisTypes";
import DiagnosisSection from "@/components/ViewReport/DiagnosisSection";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "@/components/ViewReport/ConfirmModal";
import { LuCopyPlus } from "react-icons/lu";
import { TbFileDownload } from "react-icons/tb";
import useDispatchAction from "@/hooks/useDispatchAction";
import useDrafts from "@/hooks/useDrafts";
import {
  mountingDraft,
  removeReportFromDraft,
  setReportInDraft,
} from "@/store/reducers/drafts.slice";

interface TemplateDataTypes {
  id: number;
  test_type_id: number;
  modality_id: number;
  report_template_name: string;
  template: string;
}

interface Props {
  analysis: ReportAnalysisTypes;
  setIsShowReportModal: Dispatch<SetStateAction<boolean>>;
}

interface OptionsTypes {
  value: any;
  label: string;
  color?: string;
}

type TemplateOptionTypes = TemplateDataTypes & OptionsTypes;

interface DefaultSectionDataTypes {
  sectionName: string;
  dataName: keyof ReportAnalysisTypes;
  isEditable: boolean;
}

const DataLabel = ({ label, value }: { label: string; value: any }) => {
  return (
    <div className="w-full">
      <LabelHWrap label={label}>
        <p className="text-black font-bold ml-5 lg:ml-0">{value}</p>
      </LabelHWrap>
    </div>
  );
};

const report_result_options: OptionsTypes[] = [
  { label: "Select Result Status", value: "", color: "black" },
  { label: "Normal", value: "Normal", color: "black" },
  { label: "Abnormal", value: "Abnormal", color: "black" },
];

const ReportModal: React.FC<Props> = ({ analysis, setIsShowReportModal }) => {
  const dispatch = useDispatchAction();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { drafts } = useDrafts();
  const defaultSections: DefaultSectionDataTypes[] = [
    {
      sectionName: "Clinical Information",
      dataName: "clinical_history",
      isEditable: false,
    },
    { sectionName: "Technique", dataName: "techniques", isEditable: false },
    { sectionName: "Report", dataName: "report_template", isEditable: true },
  ];

  const { values, setFieldValue, handleSubmit } = useFormik({
    initialValues: initialAnalysisValues,
    onSubmit: async (params: ReportAnalysisTypes) => {
      await updatePatientReportAnalysis(params);
    },
  });

  const [templates, setTemplates] = useState<TemplateOptionTypes[]>([]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const setFormikValues = (params: ReportAnalysisTypes) => {
    for (const [key, value] of Object.entries(params)) {
      if (key === "PatientID") {
        const patientId = isStr(params.PatientID)
          ? params.PatientID
          : params.patient_id ?? "";
        void setFieldValue("PatientID", patientId);
        continue;
      }
      if (key === "referral_doctor") {
        const doctor = isStr(params.referral_doctor)
          ? params.referral_doctor
          : params.doctor_name ?? "";
        void setFieldValue("referral_doctor", doctor);
        continue;
      }
      void setFieldValue(key, value);
    }
  };

  const getUrl = (url: string) => {
    return isValidUrl(url) ? url : `${AWS_BUCKET_URL}/${url}`;
  };

  const onSelectTemplate = (option: TemplateOptionTypes) => {
    void setFieldValue("modality_id", option.modality_id);
    void setFieldValue("test_type_id", option.test_type_id);
    void setFieldValue("template_id", option.id);
    void setFieldValue("report_template", option.template);
    void setFieldValue("report_title", option.label);
    void setFieldValue("template.value", option.value);
  };

  const saveAsDraft = (params: ReportAnalysisTypes) => {
    dispatch(setReportInDraft(params));
  };

  const removeFromDraft = (id: number) => {
    dispatch(removeReportFromDraft(id));
  };

  const getTemplates = async (modality_id: number) => {
    try {
      if (!isNum(user?.id)) {
        showErrorToast("Invalid User Id");
        return;
      }
      const headers = {
        "Content-Type": "application/json",
      };
      const params = JSON.stringify({
        radiologist_id: user.id,
      });
      const { data: apiData, status: apiStatus } = await api.post(
        api.endpoints.template.search,
        params,
        headers,
      );

      if (apiStatus === 200) {
        const { statusCode, data } = apiData;
        if (statusCode === 200) {
          let filtered: TemplateOptionTypes[] = data.map(
            (item: TemplateDataTypes) => {
              return {
                id: item.id,
                label: item.report_template_name,
                value: item.id,
                test_type_id: item.test_type_id,
                modality_id: item.modality_id,
                template: item.template,
              };
            },
          );

          if (isNum(modality_id)) {
            filtered = filtered.filter(
              (item) => item.modality_id === modality_id,
            );
          }

          setTemplates(filtered);
        } else {
          showErrorToast(
            "Report templates not found,please add some templates",
          );
        }
      }
    } catch (e) {
      showErrorToast("Report templates not found,please add some templates");
    }
  };

  const fetchReportImages = async (report_analysis_id: number) => {
    if (!report_analysis_id) {
      return;
    }
    try {
      const { data: apiData } = await api.get(
        `${api.endpoints.report_images.get}/${report_analysis_id}`,
      );
      const { data, statusCode } = apiData;
      if (statusCode === 200) {
        const images_map = data.map((item: { image: string }) => {
          return `${AWS_BUCKET_URL}/${item.image}`;
        });
        void setFieldValue("images", images_map);
      }
    } catch (e) {
      showErrorToast("Something went wrong");
    }
  };

  const createReportImages = async () => {
    const params = values.images.map((item) => {
      return { report_analysis_id: analysis.report_analysis_id, image: item };
    });
    const payload = { reportImages: params };
    try {
      const { data: apiData } = await api.post(
        api.endpoints.report_images.create,
        payload,
      );
      const { statusCode } = apiData;

      if (statusCode !== 200) {
        showErrorToast("Something went wrong");
      }
    } catch (e) {
      showErrorToast("Something went wrong,please try again");
    }
  };

  const updatePatientReportAnalysis = async (params: ReportAnalysisTypes) => {
    try {
      if (!params.id) {
        showErrorToast("Invalid Report Id");
        return;
      }
      if (!isStr(params?.patient_study_id)) {
        showErrorToast("Invalid Study Id");
        return;
      }

      if (!isStr(params?.patient_study_instance_id)) {
        showErrorToast("Invalid Study Instance Id");
        return;
      }
      if (!params.report_analysis_id) {
        showErrorToast("Invalid Report Analysis ID");
        return;
      }
      const headers = {
        "Content-Type": "application/json",
      };
      const { status: apiStatus, data: apiData } = await api.post(
        api.endpoints.report_analysis.update,
        JSON.stringify(params),
        headers,
      );
      if (apiStatus === 200) {
        const { statusCode, message } = apiData;
        if (statusCode === 200) {
          removeFromDraft(params.id);
          showSuccessToast(message);
          if (isArray(values.images)) {
            await handleReportImages();
            await getPatientReport(values.id);
          }
        }
      } else {
        showErrorToast("Failure! Patient Report Not Saved");
      }
    } catch (e) {
      showErrorToast("Something went wrong,please try again");
    }
  };

  const createDuplicateReport = async (params: { id: number }) => {
    try {
      if (!isNum(params?.id)) {
        showErrorToast("Invalid Report Id");
        return;
      }
      if (!isNum(user?.id)) {
        showErrorToast("Invalid User Id");
        return;
      }
      const headers = {
        "Content-Type": "application/json",
      };
      const formData = {
        id: params.id,
        radiologist_id: user.id,
      };
      const { status: apiStatus, data: apiData } = await api.post(
        api.endpoints.report.duplicate,
        JSON.stringify(formData),
        headers,
      );
      if (apiStatus === 200) {
        const { statusCode, message, error, data } = apiData;
        if (statusCode === 200 && isNum(data?.id)) {
          setShowConfirmModal(false);
          showSuccessToast(message);
          navigate("/patient-report-view/" + data.id);
        } else {
          showErrorToast(error);
        }
      } else {
        showErrorToast("Failed to create new report");
      }
    } catch (e) {
      showErrorToast("Something went wrong,please try again");
    }
  };

  const getPatientReport = async (id: number) => {
    if (!isNum(id)) {
      showErrorToast("Invalid Report Id");
      return;
    }
    try {
      const API_URL = api.endpoints.report.get + "/" + id;
      const { status: apiStatus, data: apiData } = await api.get(API_URL, {});

      if (apiStatus === 200) {
        const { statusCode, data } = apiData;
        if (statusCode === 200) {
          if (isArray(data)) {
            const result: ReportAnalysisTypes = data[0];
            setFormikValues(result);
            await getTemplates(result?.modality_id);
            await fetchReportImages(analysis.report_analysis_id);
          } else {
            showErrorToast("Unable to fetch patient report");
          }
        } else {
          showErrorToast("Unable to fetch patient report");
        }
      }
    } catch (e) {
      showErrorToast("Unable to fetch patient report");
    }
  };

  const updateReportImages = async (data: string[]) => {
    const params = data.map((item) => {
      return { report_analysis_id: values.report_analysis_id, image: item };
    });
    const payload = {
      report_analysis_id: values.report_analysis_id,
      reportImages: params,
    };
    try {
      const { data: apiData } = await api.put(
        api.endpoints.report_images.update,
        payload,
      );
      const { statusCode } = apiData;
      if (statusCode !== 200) {
        showErrorToast("Something went wrong");
      }
    } catch (e) {
      showErrorToast("Update failed");
    }
  };

  const handleReportImages = async () => {
    if (!values.images.length) {
      await updateReportImages([]);
      return;
    }

    const flag = values.images.find((item) => item.includes(AWS_BUCKET_URL));
    if (flag) {
      const filtered_images = values.images.map((item) => {
        return item.replace(`${AWS_BUCKET_URL}/`, "");
      });
      await updateReportImages(filtered_images);
      return;
    }
    await createReportImages();
  };

  const getReportStatus = (status: string) => {
    if (status === "Inprocess") {
      return "In Progress";
    }
    return status;
  };

  useEffect(() => {
    if (isNum(analysis.id)) {
      void (async () => {
        const report = drafts.find((item) => item.id === analysis.id);
        if (report && isNum(report.id)) {
          setFormikValues(report);
          await getTemplates(report?.modality_id);
          await fetchReportImages(analysis.report_analysis_id);
        } else {
          await getPatientReport(analysis.id);
        }
      })();
    }
  }, [analysis]);

  useEffect(() => {
    return () => {
      dispatch(mountingDraft(values));
    };
  }, [values]);

  return (
    <Fragment>
      <div className="w-full flex flex-col md:flex-row  justify-between align-middle content-center items-center mb-2 p-3">
        <h3 className="text-lg font-bold text-black mb-3">Patient Report</h3>
        {isNum(values?.id) && (
          <div className="flex gap-x-1 justify-between align-middle content-center items-center">
            <button
              type="button"
              onClick={() => setIsShowReportModal(false)}
              className="flex flex-row gap-x-1 items-center content-center text-xs focus:outline-none text-white bg-red-500 font-medium rounded-lg p-1.5"
            >
              <span className="text-white">
                <RiStackedView size={15} />
              </span>
              <span className="text-white">Open Viewer</span>
            </button>
            {isStr(values.patient_study_id) && (
              <a
                href={`${import.meta.env.VITE_BASE_URL}/orthanc/study/files/${values.patient_study_id}`}
                className="flex flex-row gap-x-1 items-center content-center text-xs focus:outline-none text-white bg-purple-700 font-medium rounded-lg p-1.5"
              >
                <span className="text-white">
                  <TbFileDownload size={15} />
                </span>
                <span className="text-white">Download DCM</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              className="flex flex-row gap-x-1 items-center content-center text-xs focus:outline-none text-white bg-purple-700 font-medium rounded-lg p-1.5"
            >
              <span className="text-white">
                <LuCopyPlus size={15} />
              </span>
              <span className="text-white">New Report</span>
            </button>
          </div>
        )}
      </div>

      <div className="w-full p-1 border rounded border-gray-400 ">
        <div className="w-full border-gray-400 bg-purple-200 p-1">
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-y-1 mb-4">
            <DataLabel label="Patient Id" value={values?.patient_id} />
            <DataLabel label="Name" value={values?.patient_name} />
            <DataLabel label="Gender" value={values?.gender} />
            <DataLabel label="Age" value={values?.age} />
            <DataLabel label="Diagnostics" value={values?.branch_name} />
            <DataLabel label="Doctor" value={values.referral_doctor} />
            <DataLabel label="Radiologist" value={values?.radiologist_name} />
            <DataLabel label="Priority" value={values?.priority_type} />
            <DataLabel label="Modality" value={values?.modality} />
            <DataLabel label="Test Type" value={values?.test_type} />
            <DataLabel
              label="Report Status"
              value={getReportStatus(values?.report_status)}
            />
          </div>
          <div className="w-full grid gap-y-3">
            <LabelHWrap label="Result">
              <CustomSelectBox
                label="Select Result"
                options={report_result_options}
                setValue={(option) =>
                  setFieldValue("results_type", option.value)
                }
                value={values.results_type}
              />
            </LabelHWrap>
            <LabelHWrap label="Template">
              <CustomSelectBox
                label="Select Template"
                options={templates}
                setValue={(option) => onSelectTemplate(option)}
                value={values.template.value}
              />
            </LabelHWrap>
            <LabelHWrap label="Report Title">
              <CustomInput
                value={values.report_title}
                onChange={(e) => setFieldValue("report_title", e.target.value)}
                placeholder="Enter Report Title"
              />
            </LabelHWrap>
          </div>
        </div>

        <div>
          {isStr(values?.clinical_history_file) && (
            <div className="my-1">
              <h4 className="text-black text-sm mb-2 font-bold">
                Prescription
              </h4>
              <a
                href={getUrl(String(values.clinical_history_file))}
                target="_blank"
                className="h-[35px] w-full sm:w-[150px] p-1 bg-blue-700 content-center items-center text-center rounded text-sm text-white dark:text-white"
                rel="noreferrer"
              >
                View File
              </a>
            </div>
          )}
        </div>
        <div className="w-full my-3">
          {values &&
            defaultSections.map((section) => (
              <DiagnosisSection
                key={section.dataName}
                isEditEnabled={section.isEditable}
                sectionName={section.sectionName}
                dataName={section.dataName}
                onChangeValue={setFieldValue}
                value={values[section.dataName]}
              />
            ))}
        </div>

        <div className="w-full my-3 pt-5">
          <h1 className="text-black font-bold mb-5">Upload Images</h1>
          <ReportImages
            initialImages={values.images}
            onChange={(_images) => setFieldValue("images", _images)}
          />
        </div>

        <div className="border-[#CED4DA] w-full flex flex-col sm:flex-row gap-2 justify-end items-center px-4">
          <button className="bg-[#6C757D] rounded text-sm font-semibold text-white p-1.5 w-full sm:w-auto">
            Cancel
          </button>
          <button
            className="bg-purple-700 rounded text-sm font-semibold text-white p-1.5 w-full sm:w-auto"
            onClick={() => saveAsDraft(values)}
          >
            Save As Draft
          </button>
          <button
            className="bg-green-700 rounded text-sm font-semibold text-white p-1.5 w-full sm:w-auto"
            onClick={() => handleSubmit()}
          >
            Dispatch Report
          </button>
        </div>
      </div>
      {showConfirmModal && (
        <ConfirmModal
          show={showConfirmModal}
          onClose={() => setShowConfirmModal(false)}
          onPressConfirm={() => createDuplicateReport(values)}
        />
      )}
    </Fragment>
  );
};

export default ReportModal;
