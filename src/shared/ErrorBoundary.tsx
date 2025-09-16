import React, { ReactNode, useState, useEffect, Fragment } from "react";
import BgLogo from "@/assets/images/smaroBackground.png";

interface ErrorBoundaryProps {
  children: ReactNode;
}

const ErrorBoundary: React.FC<ErrorBoundaryProps> = ({ children }) => {
  const [hasError, setHasError] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const resetErrorBoundary = () => {
    setHasError(false);
    setError(null);
  };

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      setHasError(true);
      setError(event.error || new Error("Unknown error"));
    };

    window.addEventListener("error", handleError);
    return () => window.removeEventListener("error", handleError);
  }, []);

  if (hasError && error) {
    return (
      <div
        style={styles.bgImage}
        className="min-h-screen flex flex-col items-center justify-center text-center bg-no-repeat"
      >
        <div className="w-[75%] bg-white p-8 rounded shadow-md text-wrap">
          <h3 className="text-xl font-bold text-red-500 mb-1">
            We&#39;re sorry! Something went wrong on our end.
          </h3>
          <p className="text-xs text-violet-600">
            Try Pressing <strong>CTRL+SHIFT+I</strong> then{" "}
            <strong>CTRL+SHIFT+R</strong>
          </p>
          <p className="text-sm text-black mt-4">{error.message}</p>
          <p className="text-sm text-red-400 mt-4">{error.stack}</p>
          <button
            onClick={resetErrorBoundary}
            className="mt-6 p-2 bg-violet-500 text-white rounded hover:bg-violet-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return <Fragment>{children}</Fragment>;
};
const styles = {
  bgImage: {
    backgroundImage: `url(${BgLogo})`,
  },
};

export default ErrorBoundary;
