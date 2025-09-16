import React, { useEffect, useState } from "react";
import Layout from "@/shared/Layout";
import { FormikValues, useFormik } from "formik";
import * as Yup from "yup";
import LabelWithInput from "@/components/Common/LabelWithInput";
import { InputEvent, TemplateTypes } from "@/types";
import { api } from "@/api/api";
import { showErrorToast, showSuccessToast } from "@/utils/notify";
import LabelSelectBox from "@/components/Common/LabelSelectBox";
import { useLocation } from "react-router";
import useAuth from "@/hooks/useAuth";

import { useNavigate, useParams } from "react-router-dom";
import TextEditor from "@/components/Common/TextEditor";
import { isArray } from "lodash";
import { isNum } from "@/utils/utils";

const EditTemplate: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [modalities, setModalities] = useState<any[]>([]);
  const [testTypes, setTestTypes] = useState<any[]>([]);
  const [filteredTestTypes, setFilteredTestTypes] = useState<any[]>([]);
  const [template] = useState<TemplateTypes>(useLocation().state);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { id } = useParams();

  const validationSchema = Yup.object().shape({
    report_template_name: Yup.string().required().label("Template Name"),
    modality_id: Yup.number().required().label("Modality"),
    test_type_id: Yup.number().required().label("Test Type"),
  });

  const { values, errors, touched, setFieldValue, handleSubmit } = useFormik({
    validationSchema: validationSchema,
    initialValues: {
      id: template ? template.id : 0,
      report_template_name: template ? template.report_template_name : "",
      template: "",
      modality_id: template ? template.modality_id : 0,
      test_type_id: template ? template.test_type_id : 0,
    },
    onSubmit: async (params) => {
      await onSubmit(params);
    },
  });

  const getTemplate = async () => {
    try {
      const { status: apiStatus, data: apiData } = await api.get(
        `${api.endpoints.template.get}/?raId=${user.id}&tid=${id}`,
        {},
      );
      if (apiStatus === 200) {
        const data = apiData.data[0];
        void setFieldValue("report_template_name", data.report_template_name);
        void setFieldValue("template", data.template);
        void setFieldValue("id", data.id);
        void setFieldValue("modality_id", data.modality_id);
        void setFieldValue("test_type_id", data.test_type_id);
      }
    } catch (e) {
      showErrorToast("Unable to get the template");
    }
  };

  const fetchModalities = async () => {
    try {
      const { status: apiStatus, data: apiData } = await api.get(
        api.endpoints.modality.get,
        {},
      );
      if (apiStatus === 200) {
        const { statusCode, data } = apiData;
        if (statusCode === 200) {
          const filtered = data.map(
            (item: { id: number; modality: string }) => {
              return {
                value: item.id,
                label: item.modality,
              };
            },
          );
          setModalities(filtered);
        }
      }
    } catch (e) {
      showErrorToast("Unable to get the modalities");
    }
  };

  const fetchTestTypes = async () => {
    try {
      const { status: apiStatus, data: apiData } = await api.get(
        api.endpoints.test_type.get,
        {},
      );
      if (apiStatus === 200) {
        const { statusCode, data } = apiData;
        if (statusCode === 200) {
          const filtered = data.map(
            (item: { id: number; modality_id: number; test_type: string }) => {
              return {
                value: item.id,
                label: item.test_type,
                testId: item.modality_id,
              };
            },
          );
          setTestTypes(filtered);
        }
      }
    } catch (e) {
      showErrorToast("Unable to get the test types");
    }
  };

  const onSubmit = async (params: FormikValues) => {
    try {
      console.log("Test reach");
      setIsLoading(true);
      const headers = {
        "Content-Type": "application/json",
      };
      params = {
        ...params,
        radiologist_id: user?.id,
      };
      const API_URL = api.endpoints.template.update;
      const { status: apiStatus, data: apiData } = await api.put(
        API_URL,
        JSON.stringify(params),
        headers,
      );

      if (apiStatus === 200) {
        setIsLoading(false);
        const { statusCode, message } = apiData;
        if (statusCode === 200) {
          showSuccessToast(message);
        } else {
          showErrorToast(message);
        }
      }
    } catch (e) {
      setIsLoading(false);
      showErrorToast("Something went wrong,please try in sometime");
    }
  };

  const onChangeInputValue = (key: string, e: InputEvent) => {
    void setFieldValue(key, e.target.value);
  };

  useEffect(() => {
    void (async () => {
      await getTemplate();
      await fetchModalities();
      await fetchTestTypes();
    })();
  }, []);

  useEffect(() => {
    const filterData = testTypes.filter(
      (item: { testId: number }) => values.modality_id === item.testId,
    );
    setFilteredTestTypes(filterData);
  }, [values.modality_id, testTypes]);

  

  useEffect(() => {

    if(isArray(modalities) && isArray(testTypes) && isNum(values.modality_id) && isNum(values.test_type_id))
    {
        const test_type = testTypes.find(item=>item.value===values.test_type_id);
        const modality = modalities.find(item=>item.value===values.modality_id);

        const template_name = `${modality?.label}-${test_type?.label}`;
        void setFieldValue("report_template_name", template_name);
    }

    
}, [modalities,testTypes,values.modality_id,values.test_type_id]);


  return (
    <Layout isLoading={isLoading}>
      <div className="mx-2 lg:mx-12 my-6 flex flex-wrap gap-5 ">
        <div className="grid grid-cols-1 lg:grid-cols-4  gap-2 justify-between items-start w-full">
          <LabelWithInput
            width="300"
            label="Template Name"
            onChange={(e: InputEvent) =>
              onChangeInputValue("report_template_name", e)
            }
            value={values.report_template_name}
            touched={touched.report_template_name}
            errorText={errors?.report_template_name}
          />
         <div className="realtive z-[99]">
         <LabelSelectBox
            label="Modality Type"
            value={values.modality_id}
            setValue={(option: { value: number }) =>
              setFieldValue("modality_id", option.value)
            }
            errorText={errors?.modality_id}
            options={modalities}
          />
         </div>
          <LabelSelectBox
            label="Test Type"
            value={values.test_type_id}
            setValue={(option: { value: number }) =>
              setFieldValue("test_type_id", option.value)
            }
            errorText={errors?.test_type_id}
            options={filteredTestTypes}
          />
          <button
            onClick={() => navigate(-1)}
            className="bg-red-500 lg:w-fit rounded-[4px] lg:place-self-end text-white text-base mt-5 lg:mt-0 font-semibold px-6 h-fit py-2"
          >
            Back
          </button>
          <button
            onClick={() => handleSubmit()}
            className="bg-[#0D6EFD] fixed  bottom-2 lg:bottom-10 z-[99999999] right-2 lg:right-10 rounded-[4px] text-white text-base font-semibold px-6 h-fit py-3"
          >
            Update
          </button>
        </div>
        <div className="flex flex-wrap w-full justify-between mb-10  lg:my-10">
          <TextEditor value={values.template} onChange={(content)=>setFieldValue("template",content)} />
        </div>
      </div>
    </Layout>
  );
};

export default EditTemplate;
