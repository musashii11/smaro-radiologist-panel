import React, { useEffect, useState } from "react";
import ReportTabs from "@/components/ViewReport/ReportTabs";
import { useParams } from "react-router-dom";
import Layout from "@/shared/Layout";
import { isArray, isNum } from "@/utils/utils";
import { api } from "@/api/api";
import { ReportAnalysisTypes } from "@/types";
import { initialAnalysisValues } from "@/types/ReportAnalysisTypes";
import { showErrorToast } from "@/utils/notify";

const ViewReport: React.FC = () => {
  const { id: report_id } = useParams();
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<ReportAnalysisTypes>(
    initialAnalysisValues,
  );

  const getPatientReport = async (_id: any) => {
    if (!isNum(_id)) {
      showErrorToast("Invalid Report Id");
      return;
    }
    try {
      setIsLoading(true);
      const { status: apiStatus, data: apiData } = await api.get(
        `${api.endpoints.report.get}/${_id}`,
      );

      if (apiStatus === 200) {
        setIsLoading(false);
        const { statusCode, data } = apiData;
        if (statusCode === 200) {
          if (isArray(data)) {
            setAnalysis(data[0]);
          } else {
            showErrorToast("Unable to fetch patient report");
          }
        } else {
          showErrorToast("Unable to fetch patient report");
        }
      }
      setIsLoading(false);
    } catch (e) {
      setIsLoading(false);
      showErrorToast("Unable to fetch patient report");
    }
  };

  useEffect(() => {
    void (async () => {
      if (
        report_id == null ||
        Number(report_id) <= 0 ||
        report_id?.length <= 0
      ) {
        return;
      }
      await getPatientReport(report_id);
    })();
  }, [report_id]);

  return (
    <Layout isLoading={isLoading}>
      <div className="lg:mx-8 p-2">
        <ReportTabs analysis={analysis} />
      </div>
    </Layout>
  );
};

export default ViewReport;
