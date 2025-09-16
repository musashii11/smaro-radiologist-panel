import React, { Fragment, useEffect, useMemo, useRef } from "react";
import "@/components/Reports/TableView.css";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
  Transition,
} from "@headlessui/react";
import closeIcon from "@/assets/svg/x-mark.svg";
import { ReportAnalysisTypes } from "@/types";
import { isNum, isStr, strcmp } from "@/utils/utils";
import Actions from "@/components/Reports/Actions";
import { calculateTurnaroundTime, stdDateTimeFormat } from "@/utils/date-time";
import ReportTimer from "@/components/ReportTimer";
import {
  ColumnDef,
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  FilterFn,
  flexRender,
} from "@tanstack/react-table";

import { rankItem } from "@tanstack/match-sorter-utils";

import classNames from "classnames";
import { CaretUpIcon, CaretDownIcon } from "../Table";
import {
  ResultTypeButton,
  StatusButton,
  UrgencyLevelButton,
} from "@/components/Common/StatusButtons";
import useReport from "@/hooks/useReport";

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  // Rank the item
  const itemRank = rankItem(row.getValue(columnId), value);
  // Store the itemRank info
  addMeta({ itemRank });
  // Return if the item should be filtered in/out
  return itemRank.passed;
};

const exactMatchFilter = (row: any, id: any, filterValue: any) => {
  return row.original[id] === filterValue;
};

const dateRangeFilter = (row: any, id: any, filterValue: any) => {
  const { startDate, endDate } = filterValue;
  const date = new Date(row.original[id]).getTime();
  const start_date = new Date(startDate).getTime();
  const end_date = new Date(endDate).getTime();
  return start_date <= date && date <= end_date;
};

interface OwnProps {
  show: boolean;
  report: ReportAnalysisTypes;
  onClose: (
    action: "view" | "report-viewer" | "pdf-viewer" | "show-multi-modal",
  ) => void;
  onActionBtnPress: (action: any, params: any) => void;
}

type Props = OwnProps;

const MultipleReportsModal: React.FC<Props> = ({
  show,
  report,
  onActionBtnPress,
  onClose,
}) => {
  const cancelButtonRef = useRef(null);
  const { multiple_reports, fetchMultipleReports } = useReport();

  const columns: any = useMemo<ColumnDef<ReportAnalysisTypes>[]>(
    () => [
      {
        accessorKey: "id",
        header: "#",
        cell: (info) => info.row.index + 1,
      },
      {
        accessorKey: "patient_name",
        header: "Patient",
        enableSorting: false,
        cell: (info) => {
          const age = isStr(info.row.original?.age)
            ? info.row.original?.age
            : "";
          const gender = info.row.original.gender;
          const separator = isStr(age) && isStr(gender) ? "|" : "";
          const _g_class =
            strcmp(info.row.original.gender) === "male"
              ? "text-blue-700"
              : "text-pink-700";
          return (
            <Fragment>
              <p className="font-normal capitalize">
                {info.row.original.patient_name}
              </p>
              <p className={classNames("text-xs", _g_class)}>
                {gender} {separator} {age}
              </p>
            </Fragment>
          );
        },
      },
      {
        accessorKey: "test_type",
        header: "Test",
        filterFn: exactMatchFilter,
        cell: (info) => (
          <Fragment>
            <p>{info.row.original.test_type}</p>
            <p className="text-xs text-blue-700">
              {info.row.original.modality}
            </p>
          </Fragment>
        ),
      },
      {
        accessorKey: "inserted_time",
        header: "Created At",
        enableSorting: false,
        filterFn: dateRangeFilter,
        cell: (info) => {
          const date = stdDateTimeFormat(info.row.original.inserted_time);
          return (
            <Fragment>
              <p>{date.date}</p>
              <p className="text-xs text-[#54595E]">{date.time}</p>
            </Fragment>
          );
        },
      },
      {
        accessorKey: "updated_time",
        header: "Response Time",
        enableSorting: false,
        enableColumnFilter: false,
        cell: (info) => {
          if (info.row.original.estatus === 0) {
            return "";
          }
          const inserted_time = info.row.original.inserted_time;
          const updated_time = info.row.original.updated_time;
          if (strcmp(info.row.original.report_status) === "completed") {
            return calculateTurnaroundTime(inserted_time, updated_time);
          }
          return <ReportTimer insertedTime={String(inserted_time)} />;
        },
      },
      {
        accessorKey: "priority_type",
        header: "Priority Type",
        filterFn: exactMatchFilter,
        cell: (info) => (
          <UrgencyLevelButton priority={info.row.original.priority_type} />
        ),
      },
      {
        accessorKey: "results_type",
        header: "Result Type",
        filterFn: exactMatchFilter,
        cell: (info) => (
          <ResultTypeButton label={info.row.original.results_type} />
        ),
      },
      {
        accessorKey: "report_status",
        header: "Report Status",
        filterFn: exactMatchFilter,
        cell: (info) => (
          <StatusButton label={info.row.original.report_status} />
        ),
      },
      {
        accessorKey: "id",
        header: "Actions",
        enableSorting: false,
        cell: (info) => (
          <Fragment>
            <div className="flex text-center items-center justify-left gap-x-2">
              <Actions
                item={info.row.original}
                onPressActionBtn={onActionBtnPress}
              />
            </div>
          </Fragment>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: multiple_reports,
    columns: columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    filterFns: {
      fuzzy: fuzzyFilter,
      exactMatchFilter: exactMatchFilter,
      dateRangeFilter: dateRangeFilter,
    },
    globalFilterFn: fuzzyFilter,
  });

  useEffect(() => {
    if (show && isNum(report?.id)) {
      void (async () => {
        await fetchMultipleReports(report.id);
      })();
    }
  }, [show]);

  return (
    <Transition show={show} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-10 max-w-2xl"
        initialFocus={cancelButtonRef}
        onClose={() => onClose("show-multi-modal")}
      >
        <DialogBackdrop className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        <div className="fixed inset-0 z-10  overflow-y-auto">
          <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <DialogPanel
              style={{ width: "80%" }}
              className="relative flex flex-col transform rounded bg-white text-left shadow-xl  transition-all sm:my-8 w-[calc(100%-62px)]"
            >
              <div className="h-[10%] bg-white rounded-t px-4 p-1 sm:p-4 sm:pb-2 border-b-2">
                <div className="sm:flex sm:items-start">
                  <div className=" text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
                    <div className="flex justify-between w-full">
                      <DialogTitle
                        as="h3"
                        className="text-base font-semibold leading-6 text-gray-900"
                      >
                        View Multiple Reports
                      </DialogTitle>
                      <img
                        className="text-blue-500 w-6"
                        src={closeIcon}
                        onClick={() => onClose("show-multi-modal")}
                        alt=""
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="w-full h-[75%] relative overflow-x-auto">
                <table className="table-auto border-collapse">
                  <thead className="text-xs font-bold border">
                    {table.getHeaderGroups().map((headerGroup) => (
                      <tr key={Math.random() + headerGroup.id}>
                        {headerGroup.headers.map((header) => {
                          return (
                            <th
                              scope="col"
                              key={Math.random() + header.id}
                              {...{
                                className: classNames(
                                  "px-2 text-xs bg-white cursor-pointer",
                                  header.column.getCanSort()
                                    ? "select-none"
                                    : "",
                                ),
                                onClick:
                                  header.column.getToggleSortingHandler(),
                              }}
                            >
                              <div className="flex items-center">
                                {flexRender(
                                  header.column.columnDef.header,
                                  header.getContext(),
                                )}
                                {{
                                  asc: <CaretUpIcon />,
                                  desc: <CaretDownIcon />,
                                }[header.column.getIsSorted() as string] ??
                                  null}
                              </div>
                            </th>
                          );
                        })}
                      </tr>
                    ))}
                  </thead>
                  <tbody className="border">
                    {table.getRowModel().rows.map((row) => {
                      return (
                        <tr
                          key={Math.random() + row.id}
                          className="h-[1.5rem] relative"
                        >
                          {row.getVisibleCells().map((cell) => {
                            return (
                              <td
                                key={Math.random() + cell.id}
                                className="px-3 text-xs"
                              >
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext(),
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot></tfoot>
                </table>
              </div>
              <div className="h-[15%] border-t border-[#CED4DA] w-full flex gap-x-2 justify-end items-center p-1">
                <button
                  onClick={() => onClose("show-multi-modal")}
                  className="bg-[#6C757D] rounded-[4px] text-base font-semibold p-1"
                >
                  Cancel
                </button>
              </div>
            </DialogPanel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default MultipleReportsModal;
