import React from "react";
import { DNA as LoaderSvg } from "react-loader-spinner";

interface OwnProps {
  visible: boolean;
}

type Props = OwnProps;

const PreLoader: React.FC<Props> = ({ visible }) => {
  if (!visible) {
    return null;
  }
  return (
    <div
      style={{ zIndex: 9999 }}
      className="fixed top-0  z-10 bg-black bg-opacity-60  w-full h-full flex items-center justify-center"
    >
      <div className="bg-white w-[10rem] h-[10rem] flex items-center justify-center rounded">
        <div className="block text-center align-middle">
          <LoaderSvg
            visible={true}
            height="100"
            width="100"
            ariaLabel="dna-loading"
            wrapperStyle={{}}
            wrapperClass="dna-wrapper"
          />
          <div className="text-sm text-black animate-bounce">
            <span>Loading...</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreLoader;
