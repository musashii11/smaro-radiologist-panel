import React, { useEffect } from "react";

import Layout from "../../shared/Layout";
import TableView from "@/components/Reports/TableView";
import MultipleReportsModal from "@/components/Reports/MultipleReportsModal";
import useReport from "@/hooks/useReport";
import ChatModal from "@/components/Common/Chat/ChatModal";
import useSocket from "@/hooks/useSocket";
import { showSuccessToast } from "@/utils/notify";

const Reports: React.FC = () => {
  const socket = useSocket()
  const {
    loading,
    filters,
    report,
    onClose,
    modal,
    onPressActionButton,
    fetchReports,
  } = useReport();

  useEffect(() => {
    if (socket) {
      socket.connect();
      socket.on("report-created",async({patient_name})=>{
        await fetchReports(filters, false);
        showSuccessToast(`${patient_name} report was successfully created!`);
      })

      socket.on("assign-radiologist", async () => {
          await fetchReports(filters, false);
      });

      socket.on("patient-report", async() => {
          await fetchReports(filters, false);
      })

      return () => {
        socket.off();
        socket.disconnect();
      };
    }
  }, [filters,socket]);

  useEffect(() => {
    (async () => {
      await fetchReports(filters, true);
    })();
  }, [filters]);

  return (
    <Layout isLoading={loading}>
      <div className="lg:px-8">
        <TableView />
      </div>
      {modal.showMultiModal && (
        <MultipleReportsModal
          show={modal.showMultiModal}
          report={report}
          onClose={onClose}
          onActionBtnPress={onPressActionButton}
        />
      )}
      {
        modal.showChatModal && (
          <ChatModal onClose={onClose} open={modal.showChatModal} report={report} />
        )
      }
    </Layout>
  );
};

export default Reports;
