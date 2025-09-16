import React, { Fragment } from "react";
import "./TableView.css";
import { ReportAnalysisTypes } from "@/types";
import { isStr, strcmp } from "@/utils/utils";

import {
  ColumnDef,
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  FilterFn,
  flexRender,
  PaginationState,
  Updater,
} from "@tanstack/react-table";
import { CiSearch } from "react-icons/ci";

import { InputEvent } from "@/types";

import { rankItem } from "@tanstack/match-sorter-utils";

import CustomSelectBox from "../Common/CustomSelectBox";
import ReportTimer from "@/components/ReportTimer";

import classNames from "classnames";
import { CaretUpIcon, CaretDownIcon, TablePagination } from "../Table";

import Actions from "@/components/Reports/Actions";
import { calculateTurnaroundTime, stdDateTimeFormat } from "@/utils/date-time";
import {
  StatusButton,
  UrgencyLevelButton,
} from "@/components/Common/StatusButtons";

import useReport from "@/hooks/useReport";
import useDispatchAction from "@/hooks/useDispatchAction";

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
const results_type_options = [
  { label: "Select Result", value: "", color: "black" },
  { label: "Normal", value: "Normal", color: "black" },
  { label: "Abnormal", value: "Abnormal", color: "black" },
];
const priority_options = [
  { label: "Select Priority", value: "", color: "black" },
  { label: "Emergency", value: "Emergency", color: "black" },
  { label: "Normal", value: "Normal", color: "black" },
];

const report_status_options = [
  { label: "Select Report status", value: "", color: "black" },
  { label: "Completed", value: "Completed", color: "black" },
  { label: "Pending", value: "Pending", color: "black" },
  { label: "In Progress", value: "Inprocess", color: "black" },
];

const ViewTable: React.FC = () => {
  const dispatch = useDispatchAction();
  const { reports, filters, setFilterState, onPressActionButton } = useReport();

  const prioritizeIncompleteReports = (rows: ReportAnalysisTypes[]) => {
    const incompleteReports = rows.filter(row => strcmp(row.report_status) !== "completed");
    const completedReports = rows.filter(row => strcmp(row.report_status) === "completed");
    return [...incompleteReports, ...completedReports];
  };

  const sortedReports = React.useMemo(() => {
    if (!reports.rows) return [];
    return prioritizeIncompleteReports(reports.rows);
  }, [reports.rows]);
  
  

  const columns: any = React.useMemo<ColumnDef<ReportAnalysisTypes>[]>(
    () => [
      {
        accessorKey: "id",
        header: "#",
        cell: (info) => {
          const rowIndex = info.row.index;
          const pageIndex = filters.pagination.pageIndex;
          const pageSize = filters.pagination.pageSize;
          return pageIndex * pageSize + rowIndex + 1;
        },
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
      // {
      //   accessorKey: "results_type",
      //   header: "Result Type",
      //   filterFn: exactMatchFilter,
      //   cell: (info) => (
      //     <ResultTypeButton label={info.row.original.results_type} />
      //   ),
      // },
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
          <Actions
            isParent={true}
            item={info.row.original}
            onPressActionBtn={onPressActionButton}
          />
        ),
      },
    ],
    [filters],
  );

  const setPagination = (value: any) => {
    dispatch(setFilterState({ ...filters, ...{ pagination: value } }));
  };

  const table = useReactTable({
    data: sortedReports ?? [],
    columns: columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: true,
    onPaginationChange: (_pagination: Updater<PaginationState>) => {
      setPagination(
        typeof _pagination === "function"
          ? _pagination(filters.pagination)
          : _pagination,
      );
    },
    rowCount: reports.total,
    state: {
      pagination: filters.pagination,
    },
    filterFns: {
      fuzzy: fuzzyFilter,
    },
    globalFilterFn: fuzzyFilter,
  });

  const onChangeOption = (key: string, text: any) => {
    dispatch(setFilterState({ ...filters, ...{ [key]: text } }));
  };

  return (
    <Fragment>
      <div className="flex w-full justify-start items-center gap-3 mb-2">
        <div className="h-full w-full grid grid-cols-1 lg:grid-cols-4 justify-items-start  gap-3 flex-wrap rounded-[12px] ">
          <div className="flex gap-x-2 items-center w-full  border focus-within:border-blue-500 focus-within:border-2 border-gray-300 py-1 rounded-[4px]">
            <CiSearch size={20} className="text-gray-800" />
            <input
              type="text"
              placeholder="Search Here"
              className="bg-white w-full text-[16px] font-normal placeholder:text-gray-800 outline-none"
              onChange={(e: InputEvent) =>
                onChangeOption("search", e.target.value)
              }
            />
          </div>
          <CustomSelectBox
            label="Result Type"
            options={results_type_options}
            setValue={(option) => onChangeOption("results_type", option.value)}
            value={filters.results_type}
          />
          <CustomSelectBox
            label="Select Priority"
            options={priority_options}
            setValue={(option) => onChangeOption("priority", option.value)}
            value={filters.priority}
          />
          <CustomSelectBox
            label="Report Status"
            options={report_status_options}
            setValue={(option) => onChangeOption("report_status", option.value)}
            value={filters.report_status}
          />
        </div>
      </div>
      <div className="w-full overflow-x-auto px-2 lg:px-0">
        <table className="table-auto border-collapse ">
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
                          header.column.getCanSort() ? "select-none" : "",
                        ),
                        onClick: header.column.getToggleSortingHandler(),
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
                        }[header.column.getIsSorted() as string] ?? null}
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
        </table>
      </div>
      <TablePagination table={table} />
    </Fragment>
  );
};

export default ViewTable;
