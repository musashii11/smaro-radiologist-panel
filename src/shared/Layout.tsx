import React from "react";
import useSettings from "@/hooks/useSettings";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import classNames from "classnames";
import PreLoader from "@/components/PreLoader";

interface OwnProps {
  children: React.ReactNode;
  modal?: React.ReactNode[];
  isLoading?: boolean;
}

type Props = OwnProps;

const Layout = ({ children, isLoading }: Props) => {
  const { sidebar } = useSettings();
  return (
    <div className="w-full">
      {isLoading !== undefined && isLoading && (
        <PreLoader visible={isLoading} />
      )}
      <div className="text-black flex flex-row w-full min-h-screen">
        <Sidebar />
        <div
          className={classNames(
            "w-full overflow-auto overscroll-none bg-[#F8F9FA]",
            sidebar.collapse
              ? "lg:w-[92%] xl:w-[92%]"
              : "lg:w-[90%] xl:w-[90%]",
          )}
        >
          <Navbar />
          <div className="mt-20 lg:mt-0 pt-2">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default Layout;
