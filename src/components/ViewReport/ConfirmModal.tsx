import React, { Fragment, useRef } from "react";
import "@/components/Reports/TableView.css";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
  Transition,
} from "@headlessui/react";
import closeIcon from "@/assets/svg/x-mark.svg";

interface OwnProps {
  show: boolean;
  onClose: () => void;
  onPressConfirm: () => void;
}

type Props = OwnProps;

const ActionsModal: React.FC<Props> = ({ show, onPressConfirm, onClose }) => {
  const cancelButtonRef = useRef(null);

  return (
    <Transition show={show} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10 max-w-2xl"
        initialFocus={cancelButtonRef}
        onClose={() => onClose()}
      >
        <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        <div className="fixed inset-0 z-10  overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <DialogPanel
              style={{ width: "30rem" }}
              className="relative flex flex-col transform rounded bg-white text-left shadow-xl  transition-all sm:my-8 w-[calc(100%-62px)]"
            >
              <div className="h-[10%] bg-white rounded-t px-4 p-1 sm:p-4 sm:pb-2 border-b-2">
                <div className="sm:flex sm:items-start">
                  <div className="text-center sm:mt-0 sm:text-left w-full">
                    <div className="flex justify-between w-full">
                      <DialogTitle
                        as="h3"
                        className="text-base font-semibold leading-6 text-gray-900"
                      >
                        Are You Sure ?
                      </DialogTitle>
                      <img
                        className="text-blue-500 w-6"
                        src={closeIcon}
                        onClick={() => onClose()}
                        alt=""
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="w-full h-[80%] p-2">
                <p className="mt-1 text-sm text-gray-500">
                  It will create a new report where you can select different
                  modality for same parent report. It will help in multiple
                  reporting.
                </p>
              </div>
              <div className="h-[10%] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center p-1">
                <button
                  onClick={() => onPressConfirm()}
                  className="w-full border border-transparent bg-green-600 p-4 flex text-white items-center justify-center text-sm font-medium hover:text-black"
                >
                  Accept
                </button>
                <button
                  onClick={() => onClose()}
                  className="w-full border border-transparent bg-red-600 p-4 flex items-center justify-center text-sm font-medium text-white hover:text-black"
                >
                  Close
                </button>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ActionsModal;
