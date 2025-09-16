import React, { useState, useEffect, useCallback } from "react";
import { FormikValues } from "formik";

import Layout from "../shared/Layout";
import TableView from "../components/Branch/TableView";
import CreateModal from "../components/Branch/Create/CreateModal";
import StepTwoModal from "../components/Branch/Create/StepTwoModal";
import StepThreeModal from "../components/Branch/Create/StepThreeModal";

import { DiagnosticCenter } from "../types";
import { api } from "@/api/api";

import { notify } from "../utils/notify";
import useAuth from "../hooks/useAuth";
import useBranchForm from "../hooks/Form/useBranchForm";
import EditModal from "../components/Branch/Edit/EditModal";
import StepTwoEditModal from "../components/Branch/Edit/StepTwoEditModal";
import StepThreeEditModal from "../components/Branch/Edit/StepThreeEditModal";

const Branch: React.FC = () => {
  const auth = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [dataList, setDataList] = useState<DiagnosticCenter[]>([]);

  const {
    branch,
    setBranch,
    showCreateModal,
    setShowCreateModal,
    showStepTwoModal,
    setShowStepTwoModal,
    showStepThreeModal,
    setShowStepThreeModal,
    goToStepOne,
    goToStepTwo,
    goToStepThree,
    showEditModal,
    setShowEditModal,
    showStepTwoEditModal,
    setShowStepTwoEditModal,
    showStepThreeEditModal,
    setShowStepThreeEditModal,
    goToEditStepOne,
    goToEditStepTwo,
    goToEditStepThree,
  } = useBranchForm();

  const closeModal = (type: "create" | "edit") => {
    if (type === "create") {
      setShowStepThreeModal(false);
      setShowStepTwoModal(false);
      setShowCreateModal(false);
      setBranch({});
    } else {
      setShowStepThreeEditModal(false);
      setShowStepTwoEditModal(false);
      setShowEditModal(false);
    }
  };

  const onSubmitForm = async (params: DiagnosticCenter | FormikValues) => {
    try {
      if (!auth.user.id) {
        notify("Invalid User");
        return;
      }
      setIsLoading(true);
      const headers = {
        "Content-Type": "application/json",
      };
      const { status: apiStatus, data: apiData } = await api.post(
        api.endpoints.branch.create,
        JSON.stringify({
          ...branch,
          ...params,
          inserted_by: auth.user.id,
        }),
        headers,
      );
      if (apiStatus === 200) {
        setIsLoading(false);
        const { message, statusCode }: { message: string; statusCode: number } =
          apiData;
        if (statusCode === 201) {
          closeModal("create");
          await fetchAll();
          notify("Diagnostics center successfully created");
        } else {
          notify(message);
        }
      }
    } catch (e) {
      setIsLoading(false);
    }
  };

  const onSubmitEditForm = async (params: DiagnosticCenter | FormikValues) => {
    try {
      if (!auth.user.id) {
        notify("Invalid User");
        return;
      }
      if (!branch.id) {
        notify("Invalid Data");
        return;
      }
      setIsLoading(true);
      const headers = {
        "Content-Type": "application/json",
      };
      const { status: apiStatus, data: apiData } = await api.post(
        api.endpoints.branch.update,
        JSON.stringify({
          ...branch,
          ...params,
          inserted_by: auth.user.id,
        }),
        headers,
      );
      if (apiStatus === 200) {
        setIsLoading(false);
        const { message, statusCode }: { message: string; statusCode: number } =
          apiData;
        if (statusCode === 201) {
          closeModal("create");
          await fetchAll();
          notify("Diagnostics center successfully created");
        } else {
          notify(message);
        }
      }
    } catch (e) {
      setIsLoading(false);
      console.log(e);
    }
  };

  const fetchAll = useCallback(async () => {
    try {
      setIsLoading(true);
      const { status: apiStatus, data: apiData } = await api.get(
        api.endpoints.branch.get,
        {},
      );
      if (apiStatus === 200) {
        setIsLoading(false);
        const { statusCode, data } = apiData;
        if (statusCode === 200) {
          setDataList(data);
        }
      }
    } catch (e) {
      setIsLoading(false);
      console.log(e);
    }
  }, []);

  const onPressActionBtn = (type: "create" | "edit" | "delete") => {
    if (type === "create") {
      setShowCreateModal(true);
    }
    if (type === "edit") {
      setShowEditModal(true);
    }
  };

  useEffect(() => {
    void (async () => {
      await fetchAll();
    })();
  }, []);

  return (
    <Layout isLoading={isLoading}>
      <div className="flex flex-col items-center pt-[10px]">
        <TableView
          list={dataList}
          branch={branch}
          setBranch={setBranch}
          onPressActionBtn={onPressActionBtn}
        />
      </div>

      {showCreateModal && (
        <CreateModal
          branch={branch}
          setDiagnostics={setBranch}
          show={showCreateModal}
          setShow={setShowCreateModal}
          onSubmit={goToStepTwo}
          onClose={closeModal}
        />
      )}
      {showStepTwoModal && (
        <StepTwoModal
          show={showStepTwoModal}
          branch={branch}
          goToNext={goToStepThree}
          goBack={goToStepOne}
          onClose={closeModal}
        />
      )}
      {showStepThreeModal && (
        <StepThreeModal
          show={showStepThreeModal}
          setShow={setShowStepThreeModal}
          setShowStepTwo={setShowStepThreeModal}
          branch={branch}
          goToNext={onSubmitForm}
          goBack={goToStepTwo}
          onClose={closeModal}
        />
      )}

      {showEditModal && (
        <EditModal
          branch={branch}
          setDiagnostics={setBranch}
          show={showEditModal}
          onSubmit={goToEditStepTwo}
          onClose={closeModal}
        />
      )}
      {showStepTwoEditModal && (
        <StepTwoEditModal
          show={showStepTwoEditModal}
          setShow={setShowStepTwoEditModal}
          branch={branch}
          setShowStepOne={setShowEditModal}
          goToNext={goToEditStepThree}
          goBack={goToEditStepOne}
          onClose={closeModal}
        />
      )}
      {showStepThreeEditModal && (
        <StepThreeEditModal
          show={showStepThreeEditModal}
          setShow={setShowStepThreeEditModal}
          setShowStepTwo={setShowStepTwoEditModal}
          branch={branch}
          goToNext={onSubmitEditForm}
          goBack={goToEditStepTwo}
          onClose={closeModal}
        />
      )}
    </Layout>
  );
};

export default Branch;
