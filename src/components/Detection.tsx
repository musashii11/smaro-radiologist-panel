import React, { useEffect, useRef, useState } from "react";
import { Stage, Layer, Image as KonvaImage } from "react-konva";
import { FaPlus, FaMinus, FaBars, FaTimes } from "react-icons/fa";
import { FaSquareLetterboxd } from "react-icons/fa6";
import IconButton from "./IconButton";
import SliderButton from "./SliderButton";
import useImage from "use-image";
import { ReportAnalysisTypes } from "@/types";
import ReportModal from "./ReportModal";
import "./Detection.css";
import Konva from "konva";
import { IoArrowBackCircle } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

interface Props {
  analysis: ReportAnalysisTypes;
  images: string[];
}

const Detection: React.FC<Props> = ({ images, analysis }) => {
  const [mainImage, setMainImage] = useState("");
  const [image] = useImage(mainImage);
  const stageRef = useRef<Konva.Stage>(null);
  const imageRef = useRef<Konva.Image>(null);
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [contrast, setContrast] = useState(0);
  const [imageWidth, setImageWidth] = useState(0);
  const [imageHeight, setImageHeight] = useState(0);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({
    x: window.innerWidth / 6,
    y: window.innerHeight / 6,
  });
  const [isShowReportModal, setIsShowReportModal] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [lastDist, setLastDist] = useState(0);
  const [isDraggingDisabled, setIsDraggingDisabled] = useState(false); 
  const navigate = useNavigate();

  useEffect(() => {
    setMainImage(images[0]);
  }, [images]);

  useEffect(() => {
    if (image) {
      const ratio = image.width / image.height;

      image.width = window.innerWidth / 2;
      image.height = image.width / ratio;

      setImageWidth(image.width);
      setImageHeight(image.height);
      setIsImageLoaded(true);
    }
  }, [image]);

  useEffect(() => {
    if (isImageLoaded && imageRef.current) {
      imageRef.current.cache();
      imageRef.current.filters([Konva.Filters.Contrast]);
      imageRef.current.contrast(contrast);
      imageRef.current.getLayer()?.batchDraw();
    }
  }, [isImageLoaded, contrast]);

  const handleThumbnailClick = (src: string) => {
    setMainImage(src); 
  };

  const handleDragEnd = (e: any) => {
    if (!isDraggingDisabled && e.evt.touches.length === 1) {
      setPosition({ x: e.target.x(), y: e.target.y() });
    }
  };

  const handleDragMove = (e: any) => {
    if (!isDraggingDisabled && e.evt.touches.length === 1) {
      setPosition({ x: e.target.x(), y: e.target.y() });
    }
  };

  const handleZoom = (zoomIn: boolean) => {
    const stage = stageRef.current;
    if (stage) {
      const oldScale = stage.scaleX();
      const newScale = zoomIn ? oldScale * 1.2 : oldScale / 1.2;
      setScale(newScale);

      const mousePointTo = {
        x: stage.width() / 2 / oldScale - stage.x() / oldScale,
        y: stage.height() / 2 / oldScale - stage.y() / oldScale,
      };

      const newPos = {
        x: -(mousePointTo.x - stage.width() / 2 / newScale) * newScale,
        y: -(mousePointTo.y - stage.height() / 2 / newScale) * newScale,
      };

      stage.scale({ x: newScale, y: newScale });
      stage.position(newPos);
      stage.batchDraw();
    }
  };

  const handleOnClick = () => {
    setIsShowReportModal(!isShowReportModal);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleTouchMove = (e: any) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    const touch1 = e.evt.touches[0];
    const touch2 = e.evt.touches[1];

    // Disable dragging when using multi-touch for zooming
    if (touch1 && touch2 && stage) {
      setIsDraggingDisabled(true); // Disable dragging

      const getDistance = (p1: any, p2: any) => {
        return Math.sqrt(
          Math.pow(p2.clientX - p1.clientX, 2) +
            Math.pow(p2.clientY - p1.clientY, 2)
        );
      };

      const distance = getDistance(touch1, touch2);
      if (!lastDist) {
        setLastDist(distance);
        return;
      }

      const newScale = (distance * scale) / lastDist;
      const clampedScale = Math.max(0.5, Math.min(newScale, 4));

      setScale(clampedScale);
      stage.scale({ x: clampedScale, y: clampedScale });
      stage.batchDraw();

      setLastDist(distance); // Update last distance
    }
  };

  const handleTouchEnd = () => {
    setLastDist(0); // Reset lastDist when touch ends
    setIsDraggingDisabled(false); // Re-enable dragging when touch ends
  };

  return (
    <div className="relative">
      {isShowReportModal ? (
        <div className="fade-in-up">
          <ReportModal
            analysis={analysis}
            setIsShowReportModal={setIsShowReportModal}
          />
        </div>
      ) : (
        <div className="bg-gray-900 min-h-screen text-white">
          <div className="w-full h-full relative">
            <div className="absolute top-5 left-5 z-50 lg:hidden">
              <IconButton onClick={toggleSidebar}>
                {isSidebarOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
              </IconButton>
            </div>
            <div
              className={`fixed top-0 left-0 h-full w-full bg-gray-900 p-4 shadow-lg transform transition-transform duration-300 z-40 ${
                isSidebarOpen
                  ? "translate-x-0 overflow-y-auto"
                  : "-translate-x-full "
              } md:translate-x-0 md:relative md:block md:p-2 lg:w-72 lg:h-0 lg:p-0`}
            >
              <div className="flex flex-col w-full content-center justify-start ">
                <div className="flex flex-col gap-y-2 absolute rounded top-16 left-6 bg-gray-800/80 p-4 text-white shadow-lg z-40">
                  <span className="text-lg font-semibold">
                    Test Type: {analysis.test_type}
                  </span>
                  <span>Name: {analysis.patient_name}</span>
                  <span>Gender: {analysis.gender}</span>
                  <span>Age: {analysis.age}</span>
                </div>
              </div>
              <div className="flex flex-col gap-y-2 absolute top-64 left-6 bg-gray-800/80 p-2 rounded-md shadow-lg z-40">
                {images.map((src, index) => (
                  <img
                    key={index}
                    src={src}
                    alt={`thumbnail-${index}`}
                    className={`w-48 h-32 object-cover rounded mb-2 cursor-pointer transition-transform hover:scale-105 ${
                      mainImage === src
                        ? "border-4 border-blue-500"
                        : "border border-transparent"
                    }`}
                    onClick={() => handleThumbnailClick(src)}
                  />
                ))}
              </div>
            </div>

            
            

            <div className="flex flex-col gap-y-3 fixed top-20 right-0 w-16 bg-transparent z-20 items-center">
              <IconButton onClick={handleOnClick}>
                <FaSquareLetterboxd className="text-white" size={18} />
              </IconButton>
              <SliderButton value={contrast} setValue={setContrast} />
              <IconButton onClick={() => handleZoom(true)}>
                <FaPlus className="text-white" size={18} />
              </IconButton>
              <IconButton onClick={() => handleZoom(false)}>
                <FaMinus className="text-white" size={18} />
              </IconButton>
            </div>

            <div className="bg-slate-800 rounded-lg shadow-lg">
              <Stage
                ref={stageRef}
                draggable={!isDraggingDisabled} // Disable dragging if multi-touch is active
                width={window.innerWidth}
                height={window.innerHeight}
                scaleX={scale}
                scaleY={scale}
                x={position.x}
                y={position.y}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onDragEnd={handleDragEnd}
                onDragMove={handleDragMove}
              >
                <Layer>
                  <KonvaImage
                    key={mainImage}
                    image={image}
                    width={imageWidth}
                    height={imageHeight}
                    ref={imageRef}
                  />
                </Layer>
              </Stage>
            </div>
          </div>
        </div>
      )}
      {!isShowReportModal ? (
        <IoArrowBackCircle
          onClick={() => navigate(-1)}
          size={70}
          className="absolute stroke-blue-600 bg-red-60 text-blue-800 fill-blue-700 top-0 right-0 px-3 font-semibold rounded-md"
        />
      ) : null}
    </div>
  );
};

export default Detection;
