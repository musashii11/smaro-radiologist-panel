import React, { useEffect, useState } from "react";
import { showErrorToast } from "@/utils/notify";
import { api } from "@/api/api";
import axios from "axios";
import { Worker, Viewer } from "@react-pdf-viewer/core";
import { getFilePlugin } from "@react-pdf-viewer/get-file";
import "@react-pdf-viewer/core/lib/styles/index.css";
import { ReportAnalysisTypes } from "@/types";
import { IoPrintOutline } from "react-icons/io5";
import { Tooltip } from "react-tooltip";
import { isNum } from "@/utils/utils";

interface OwnProps {
  item: ReportAnalysisTypes;
}
type Props = OwnProps;

const PdfReportViewer: React.FC<Props> = ({ item }) => {
  const [pdfData, setPdfData] = useState<Uint8Array>();
  const [loading, setLoading] = useState<boolean>(true);
  const fetchPdf = async (params: ReportAnalysisTypes) => {
    if (!isNum(params.branch_id)) {
      showErrorToast("Invalid branch id");
      return;
    }
    if (!isNum(params.report_analysis_id)) {
      showErrorToast("Invalid report analysis id");
      return;
    }
    if (!isNum(params.radiologist_id)) {
      showErrorToast("Invalid radiologist id");
      return;
    }

    try {
      const { data } = await axios.get(
        `${api.endpoints.getDocument.pdf}?branchId=${params.branch_id}&analysisId=${params.report_analysis_id}&radiologistId=${params.radiologist_id}`,
        { responseType: "arraybuffer" },
      );
      setPdfData(new Uint8Array(data));
    } catch (e) {
      setLoading(false);
      showErrorToast("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (item) {
      void fetchPdf(item);
    }
  }, [item]);

  const getFilePluginInstance = getFilePlugin({
    fileNameGenerator: () => `${item.patient_name}_${item.modality}_report.pdf`, // Custom file name
  });

  const { DownloadButton } = getFilePluginInstance;

  const handlePrint = () => {
    const url = URL.createObjectURL(
      new Blob([pdfData!], { type: "application/pdf" }),
    );
    const printWindow = window.open(url);
    if (printWindow) {
      printWindow.addEventListener("load", () => {
        printWindow.focus();
        printWindow.print();
      });
    }
  };

  return (
    <div style={{ height: loading ? "400px" : "1200px", position: "relative" }}>
      {loading ? (
        <div style={{ textAlign: "center", paddingTop: "20%" }}>
          <div className="spinner" />
          <p style={{ color: "#333", marginTop: "16px" }}>
            We are getting the patient report...
          </p>
        </div>
      ) : (
        pdfData && (
          <Worker
            workerUrl={
              "https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js"
            }
          >
            <div style={{ position: "relative", height: "100%" }}>
              <Viewer
                fileUrl={URL.createObjectURL(
                  new Blob([pdfData], { type: "application/pdf" }),
                )}
                plugins={[getFilePluginInstance]}
              />
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  padding: "10px",
                  display: "flex",
                  gap: "10px",
                  flexDirection: "column",
                  justifyContent: "center",
                  justifyItems: "center",
                }}
              >
                <DownloadButton />
                <button
                  data-tooltip-id="print-pdf"
                  data-tooltip-content="Print"
                  className="text-black"
                  onClick={handlePrint}
                  style={{ padding: "5px 10px", cursor: "pointer" }}
                >
                  <IoPrintOutline />
                  <Tooltip id="print-pdf" />
                </button>
              </div>
            </div>
          </Worker>
        )
      )}
      <style>{`
                .spinner {
                    border: 4px solid rgba(0, 0, 0, 0.1);
                    width: 36px;
                    height: 36px;
                    border-radius: 50%;
                    border-left-color: #9c27b0; /* Purple 500 */
                    animation: spin 1s linear infinite;
                    margin: 0 auto;
                }
                @keyframes spin {
                    to {
                        transform: rotate(360deg);
                    }
                }
            `}</style>
    </div>
  );
};

export default PdfReportViewer;
