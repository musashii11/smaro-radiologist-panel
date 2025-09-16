import React from "react";
import { useNavigate } from "react-router-dom";
import BgLogo from "@/assets/images/smaroBackground.png";

const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div
      style={styles.bgImage}
      className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-center bg-no-repeat"
    >
      <div className="bg-white p-8 rounded shadow-md">
        <h1 className="text-xl font-bold text-red-500">404 - Page Not Found</h1>
        <p className="text-lg mt-4">
          The page you are looking for does not exist.
        </p>
        <button
          onClick={() => navigate(-1)}
          className="mt-6 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Go Back
        </button>
      </div>
    </div>
  );
};

const styles = {
  bgImage: {
    backgroundImage: `url(${BgLogo})`,
  },
};

export default NotFound;
