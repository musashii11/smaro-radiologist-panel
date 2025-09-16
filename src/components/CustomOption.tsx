import classNames from "classnames";
import React, { useMemo } from "react";

interface ChipProps {
  text: string;
  onClick?: () => void;
  currentFindings? : string[];
  currentRecommendations ? :string[];
}

const CustomOption: React.FC<ChipProps> = ({ text, onClick ,currentFindings,currentRecommendations}) => {

  const findingsFlag = useMemo(()=>{
    if(currentFindings?.length){
      const bool = currentFindings.find(val => val === text)
      if(bool) return true
    }

    return false
  },[currentFindings])

  const recommendationFlag = useMemo(()=>{
    if(currentRecommendations?.length){
      const bool = currentRecommendations.find(val => val === text)
      if(bool) return true
    }

    return false
  },[currentRecommendations])

  return (
    <div
      onClick={onClick}
      className={classNames("flex items-center px-3 py-1 bg-blue-200 text-blue-800 rounded-full cursor-pointer",findingsFlag && "!bg-red-200 !text-red-800",recommendationFlag && "!bg-red-200 !text-red-800")}
    >
      <span>{text}</span>
    </div>
  );
};

export default CustomOption;
