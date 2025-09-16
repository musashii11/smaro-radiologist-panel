import React from "react";
import {
  MdChatBubble,
  MdOutlineGridView,
  MdOutlinePreview,
  MdOutlineRemoveRedEye,
} from "react-icons/md";
import { RiStackedView } from "react-icons/ri";
import { TbBoxMultiple } from "react-icons/tb";
import { Tooltip } from "react-tooltip";
import { isStr, strcmp } from "@/utils/utils";
import DocxSaveButton from "@/components/Common/DocxSaveButton";
import { BiLoaderCircle } from "react-icons/bi";
import { ReportAnalysisTypes } from "@/types";
import { IoMdDownload } from "react-icons/io";
import classNames from "classnames";
import useNotification from "@/hooks/useNotification";
const iconSize = 15;

interface ActionProps {
  isParent?: boolean;
  item: ReportAnalysisTypes;
  onPressActionBtn: (action: any, params: any) => void;
}

const Actions: React.FC<ActionProps> = ({
  item,
  isParent = false,
  onPressActionBtn,
}) => {
  const { notifications } = useNotification();

  const checkNotification = () => {
    const _bool = notifications.find((_x: any) => _x.misc_id === item.id);

    if (_bool) {
      return true;
    }

    return false;
  };

  return (
    <div className="flex items-center gap-x-1">
      {!isStr(item.study_deleted_at) && (
        <button
          data-tooltip-id="view-ohif-viewer"
          data-tooltip-content="View OHIF Report Viewer"
          onClick={() => onPressActionBtn("view-ohif-viewer", item)}
          className="bg-[#45197F]  items-center justify-center p-1.5 rounded-lg"
        >
          <MdOutlineGridView className="fill-white" />
          <Tooltip id="view-ohif-viewer" />
        </button>
      )}
      {!isStr(item.study_deleted_at) && (
        <button
          data-tooltip-id="view-orthanc-viewer"
          data-tooltip-content="View Orthanc Report Viewer"
          onClick={() => onPressActionBtn("view-orthanc-viewer", item)}
          className="bg-[#45197F]  items-center justify-center p-1.5 rounded-lg"
        >
          <MdOutlinePreview className="fill-white" />
          <Tooltip id="view-orthanc-viewer" />
        </button>
      )}
      {!isStr(item.study_deleted_at) && (
        <a
          data-tooltip-id="dcm-download-tooltip"
          data-tooltip-content="Download the DCM file"
          className="bg-[#45197F]  items-center justify-center p-1.5 rounded-lg"
          href={`${import.meta.env.VITE_BASE_URL}/orthanc/study/files/${
            item.patient_study_id
          }`}
        >
          <IoMdDownload className="fill-white" size={iconSize} />
          <Tooltip id="dcm-download-tooltip" />
        </a>
      )}
      <button
        data-tooltip-id="patient-report-view"
        data-tooltip-content="View Patient Report"
        onClick={() => onPressActionBtn("report-viewer", item)}
        className="bg-[#0D6EFD] flex items-center justify-center p-1.5 rounded-lg"
      >
        <MdOutlineRemoveRedEye className="fill-white" size={iconSize} />
        <Tooltip id="patient-report-view" />
      </button>
      {isParent && item.is_parent === 1 && (
        <button
          data-tooltip-id="multiple-report-tooltip"
          data-tooltip-content="See Multiple Reports"
          type="button"
          onClick={() => onPressActionBtn("show-multi-modal", item)}
          className="text-white bg-purple-700 hover:bg-purple-800 rounded-lg  p-1.5"
        >
          <TbBoxMultiple className="text-white" />
          <Tooltip id="multiple-report-tooltip" />
        </button>
      )}
      {strcmp(item?.report_status) === "completed" ? (
        <div
          data-tooltip-id="doc-tooltip-download"
          data-tooltip-content="Dowload the DOCX"
        >
          <DocxSaveButton item={item} />
          <Tooltip id={"doc-tooltip-download"} />
        </div>
      ) : (
        <div
          data-tooltip-id="doc-tooltip"
          data-tooltip-content="Please wait..."
          className="relative flex justify-center items-center group"
        >
          <button className="bg-green-500 flex items-center justify-center p-1.5 rounded-lg disabled">
            <BiLoaderCircle className="text-white motion-safe:animate-spin" />
          </button>
          <Tooltip id={"doc-tooltip"} />
        </div>
      )}
      {item &&
      item.modality &&
      strcmp(item?.modality) === "x-ray" &&
      item.patient_study_id !== null ? (
        <button
          data-tooltip-id="view-xray-viewer"
          data-tooltip-content="View X-ray Viewer"
          onClick={() => onPressActionBtn("view-xray-viewer", item)}
          className="bg-[#157c8a]  items-center justify-center p-1.5 rounded-lg"
        >
          <RiStackedView className="fill-white" />
          <Tooltip id="view-xray-viewer" />
        </button>
      ) : (
        ""
      )}
      {
        <div
          onClick={() => onPressActionBtn("chat-box", item)}
          className="cursor-pointer relative"
        >
          <div
            className={classNames(
              "w-2 h-2 rounded-full bg-red-500 absolute -right-0.5 -top-0.5 animate-pulse text-center",
              !checkNotification() && "hidden"
            )}
          ></div>
          <MdChatBubble size={24} className="fill-purple-600 cursor-pointer" />
        </div>
      }
    </div>
  );
};

export default Actions;
