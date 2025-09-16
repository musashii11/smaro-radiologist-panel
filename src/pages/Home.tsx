import React, { useState } from "react";
import Layout from "../shared/Layout";

const Home: React.FC = () => {
  const [isLoading] = useState(false);
  return (
    <Layout isLoading={isLoading}>
      <div className="mx-8 my-10 flex flex-wrap gap-5">
        <Box
          label="Turn Around Time(TAT)"
          labelValue="0 Mins"
          bgColor="bg-indigo-50"
          textColor="text-indigo-800"
        />
        <Box
          label="Report Accuracy"
          labelValue="0%"
          bgColor="bg-green-50"
          textColor="text-green-800"
        />
        <Box
          label="Total Study Volume"
          labelValue="0%"
          bgColor="bg-blue-50"
          textColor="text-blue-800"
        />
        <Box
          label="Utilization Rates"
          labelValue="0%"
          bgColor="bg-amber-50"
          textColor="text-amber-500"
        />
        <Box
          label="Client Satisfaction"
          labelValue="0%"
          bgColor="bg-purple-50"
          textColor="text-purple-800"
        />
        <Box
          label="Network Downtime"
          labelValue="0%"
          bgColor="bg-red-50"
          textColor="text-red-800"
        />
        <Box
          label="Critical Findings Turnaround"
          labelValue="0 Mins"
          bgColor="bg-cyan-50"
          textColor="text-cyan-800"
        />
        <Box
          label="Radiologist Productivity"
          labelValue="0 Hrs"
          bgColor="bg-violet-50"
          textColor="text-violet-800"
        />
        <Box
          label="Error Rate"
          labelValue="0.0%"
          bgColor="bg-rose-50"
          textColor="text-rose-800"
        />
        <Box
          label="Subspecialty Reporting"
          labelValue="0.0%"
          bgColor="bg-fuchsia-50"
          textColor="text-fuchsia-800"
        />
        <Box
          label="Patient Satisfaction"
          labelValue="0%"
          bgColor="bg-pink-50"
          textColor="text-pink-800"
        />
      </div>
      <div className="mx-8 my-10"></div>
    </Layout>
  );
};

export default Home;

interface BoxProps {
  label?: string;
  labelValue?: string;
  number?: number;
  icon?: boolean;
  bgColor?: string;
  textColor?: string;
}

const Box: React.FC<BoxProps> = ({ label, labelValue, bgColor, textColor }) => {
  return (
    <div
      className={`w-[15rem] h-[10rem] bg-white shadow-md rounded-xl text-center ${bgColor}`}
    >
      <div className="flex flex-col justify-center align-center items-center w-full h-full">
        <h1 className={`text-4xl  font-semibold  ${textColor}`}>
          {labelValue}
        </h1>
        <p
          className={`text-base font-normal text-[#54595E] mt-2 mx-2 ${textColor}`}
        >
          {label}
        </p>
      </div>
    </div>
  );
};
