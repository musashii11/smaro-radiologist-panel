import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ImSpinner } from "react-icons/im";
import { isArray, isNum } from "@/utils/utils";
import { ReportAnalysisTypes } from "@/types";
import { initialAnalysisValues } from "@/types/ReportAnalysisTypes";
import { api } from "@/api/api";
import Detection from "@/components/Detection";
import { showErrorToast } from "@/utils/notify";

const Canvas: React.FC = () => {
  const { id } = useParams();
  const [imageUrl, setImageUrl] = useState<string>("");
  const [images, setImages] = useState<string[]>([]);
  const [analysis, setAnalysis] = useState<ReportAnalysisTypes>(initialAnalysisValues);
  const [isLoading, setIsLoading] = useState(true); // Loader state

  const getPatientReport = async (_id: any) => {
    if (!isNum(_id)) {
      showErrorToast("Invalid Report Id");
      return;
    }
    try {
      const { status: apiStatus, data: apiData } = await api.get(
        `${api.endpoints.report.get}/${_id}`
      );

      if (apiStatus === 200) {
        const { statusCode, data } = apiData;
        if (statusCode === 200) {
          if (isArray(data)) {
            setAnalysis(data[0]);
          } else {
            showErrorToast("Unable to fetch patient report");
          }
        } else {
          showErrorToast("Unable to fetch patient report");
        }
      }
    } catch (e) {
      showErrorToast("Unable to fetch patient report");
    }
  };

  const getImage = async (id: string) => {
    try {
      const response = await api.get(
        `${api.endpoints.xrayViewer.xrayImages}/${id}`,
        { responseType: "arraybuffer" }
      );

      const base64ToBlob = (base64: string, mimeType: string) => {
        const byteCharacters = atob(base64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        return new Blob([byteArray], { type: mimeType });
      };

      if (response.status === 200) {
        const images = [];
        for (let i = 0; i < response.data.data.length; i++) {
          const blob = base64ToBlob(response.data.data[i].data, response.data.data[i].contentType);
          const image = URL.createObjectURL(blob);
          images.push(image);
        }
        setImages(images);
        setImageUrl(images[0]);
        setIsLoading(false); // Stop loading once images are set
      }
    } catch (error) {
      console.log("Failed to fetch image:", error);
      setIsLoading(false); // Stop loading even if there's an error
    }
  };

  useEffect(() => {
    if (id) {
      getImage(id);
      getPatientReport(id);
    }

    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
      images.forEach((img) => URL.revokeObjectURL(img));
    };
  }, [id]);

  return (
    <>
      {isLoading ? (
        <div className="w-screen h-screen flex items-center justify-center bg-gray-800">
          <ImSpinner size={50} className="fill-white animate-spin" />
        </div>
      ) : (
        <Detection analysis={analysis} images={images} />
      )}
    </>
  );
};

export default Canvas;
