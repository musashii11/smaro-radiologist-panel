import React, { useEffect, useState } from "react";
import Layout from "@/shared/Layout";
import TableView from "@/components/Template/TableView";
import { TemplateTypes } from "@/types";

import { api } from "@/api/api";
import useAuth from "@/hooks/useAuth";
import useTemplateForm from "@/hooks/useTemplateForm";
import DeleteModal from "@/components/Template/DeleteModal";

const Template: React.FC = () => {
  const [templates, setTemplates] = useState<TemplateTypes[]>([]);
  const auth = useAuth();
  const { onActionBtnPress, deleteModal, setDeleteModal, template } =
    useTemplateForm();

  const fetchAll = async () => {
    try {
      const { status: apiStatus, data: apiData } = await api.get(
        api.endpoints.template.get_all + "/" + auth.user.id,
        {},
      );
      if (apiStatus === 200) {
        const { statusCode, data } = apiData;
        if (statusCode === 200) {
          setTemplates(data);
        }
      }
    } catch (e) {
      setTemplates([]);
    }
  };

  useEffect(() => {
    void (async () => {
      await fetchAll();
    })();
  }, []);

  return (
    <Layout>
      <div className="flex flex-col items-center pt-[1.125rem]">
        <TableView list={templates} onActionBtnPress={onActionBtnPress} />
      </div>
      {deleteModal && (
        <DeleteModal
          show={deleteModal}
          setShow={setDeleteModal}
          fetchAll={fetchAll}
          template={template}
        />
      )}
    </Layout>
  );
};

export default Template;
