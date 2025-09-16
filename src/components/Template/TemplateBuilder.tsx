import React from "react";
import CustomRichText from "../Common/CustomRichText";
import { InputEvent } from "@/types";

interface OwnProps {
  values: {
    report_template_name: string;
    findings: string;
    impression: string;
    comments: string;
  };
  onChangeInputValue: (key: string, e: InputEvent) => void;
}

type Props = OwnProps;

const TemplateBuilder: React.FC<Props> = ({ values, onChangeInputValue }) => {
  const sections = [
    { name: "Findings", dataMember: "findings" },
    { name: "Impression", dataMember: "impression" },
    { name: "Comments", dataMember: "comments" },
  ];

  return (
    <div className="flex flex-col gap-20 mt-10">
      {sections.map((section, index) => (
        <div key={index} className="section">
          <div>
            <div className="flex items-center gap-x-4 mb-4">
              <h2 className="text-xl font-bold text-black">{section.name}</h2>
            </div>
            <CustomRichText
              placeholder="Write a note"
              value={values[section.dataMember as keyof typeof values]}
              dataMember={section.dataMember}
              onChange={onChangeInputValue}
              className="bg-white outline-none border rounded-[6px] border-gray-300 w-[50vw]"
            />
            <div className="flex justify-between mt-2">
              {/* Uncomment and use these sections if needed */}
              {/* <div className="flex items-center text-black rounded-full py-1.5 px-4 border border-gray-400 gap-x-3">
                                <p>attachment.pdf</p>
                                <img className="filter" src={trashIcon} alt="" />
                            </div>
                            <div className="flex items-center gap-x-5">
                                <img src={cameraIcon} alt="" />
                                <img src={uploadIcon} alt="" />
                            </div> */}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TemplateBuilder;
