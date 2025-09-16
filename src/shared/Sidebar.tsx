import React, { Fragment } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import useDispatchAction from "../hooks/useDispatchAction";
import { logOut } from "@/store/reducers/auth.slice";
import classNames from "classnames";
import { setCollapse, setDropDown } from "@/store/reducers/settings.slice";
import useSettings from "../hooks/useSettings";

import { RiArrowDropDownLine, RiArrowDropUpLine } from "react-icons/ri";
import { IoGridOutline, IoReload } from "react-icons/io5";
import { FaCodeBranch, FaUsersCog } from "react-icons/fa";
import { FaUserDoctor, FaUsers } from "react-icons/fa6";
import { LuClipboardList } from "react-icons/lu";
import { TiMessage } from "react-icons/ti";
import { IoMdArrowRoundBack } from "react-icons/io";
import { IoMdArrowRoundForward } from "react-icons/io";

import Logo from "../assets/images/logo-preview.png";
import LogoSmall from "../assets/images/logo-small.png";
import { isArray } from "lodash";

interface MenuItem {
  icon: React.ReactNode;
  label: string;
  route: string;
  isParent: boolean;
  visible: boolean;
  subMenus?: MenuItem[];
}

interface SidebarItemProps {
  item: MenuItem;
  collapse: boolean;
  subMenus?: MenuItem[];
}

const SidebarItem: React.FC<SidebarItemProps> = ({ item, collapse }) => {
  const { sidebar } = useSettings();
  const dispatch = useDispatchAction();
  const { icon, route, label = "", subMenus = [] } = item;
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const goToMenu = (
    e: React.MouseEvent<HTMLDivElement, MouseEvent>,
    item: MenuItem,
  ) => {
    e.preventDefault();
    if (isArray(item.subMenus)) {
      return handleDropdownToggle(item);
    }
    if (item.route === "Logout") {
      return dispatch(logOut());
    }
    const route_name = item.route?.toLowerCase();
    const _route =
      item.route === "Dashboard" || item.route === "Logout"
        ? "/"
        : "/" + route_name;
    navigate(_route);
  };

  const handleDropdownToggle = (item: MenuItem) => {
    if (sidebar.dropdown.route === item.route) {
      return dispatch(setDropDown({ route: "" }));
    }
    dispatch(setDropDown({ route: item.route }));
  };
  const isOpenDropdown = sidebar?.dropdown?.route === item.route;
  return (
    <div>
      <div
        onClick={(e) => goToMenu(e, item)}
        className={classNames(
          "flex items-center gap-x-[10px] my-2 cursor-pointer  text-[#DEE2E6] hover:text-white hover:shadow-[0px 4px 10px 0px rgba(0, 0, 0, 0.12)]  py-2 rounded-[4px] hover:bg-radon-selection-color w-[14.563rem] pl-[1.5rem]",
          pathname === route && "bg-radon-selection-color",
          collapse &&
            "rounded-full py-0  pr-0  flex !justify-center !items-center ml-2 pl-1 !p-4 !w-12 !h-12",
        )}
      >
        {icon}
        {!collapse && (
          <h1 className="text-[13px] font-bold uppercase leading-[20px]">
            {label}
          </h1>
        )}
        {subMenus.length > 0 && (
          <Fragment>
            {isOpenDropdown ? (
              <div
                onClick={() => handleDropdownToggle(item)}
                className={classNames(
                  "ml-auto cursor-pointer w-20 flex justify-end h-full",
                  collapse && "items-center justify-center ml-0",
                )}
              >
                <RiArrowDropUpLine size={24} />
              </div>
            ) : (
              <div
                onClick={() => handleDropdownToggle(item)}
                className={classNames(
                  "ml-auto cursor-pointer w-20 flex justify-end h-full",
                  collapse && "items-center justify-center ml-0",
                )}
              >
                <RiArrowDropDownLine size={24} />
              </div>
            )}
          </Fragment>
        )}
      </div>
      {isOpenDropdown && (
        <div className="pl-[1.5rem]">
          {subMenus
            .filter((item) => item.visible)
            .map((subItem: MenuItem, index: number) => (
              <div
                key={index}
                onClick={(e) => goToMenu(e, subItem)}
                className={classNames(
                  "flex items-center gap-x-[10px] my-2 cursor-pointer text-[#DEE2E6] hover:text-white hover:shadow-[0px 4px 10px 0px rgba(0, 0, 0, 0.12)] py-2 rounded-[4px] hover:bg-radon-selection-color w-[12rem] px-[1.5rem]",
                  pathname === "/" + subItem.route &&
                    "bg-radon-selection-color",
                  collapse &&
                    "rounded-full py-0 pr-0 flex !justify-center !items-center ml-2 pl-1 !p-4 !w-12 !h-12",
                )}
              >
                {subItem.icon}
                <h1
                  className={classNames(
                    "text-[13px] font-bold uppercase leading-[20px] min-w-max",
                    collapse && "hidden",
                  )}
                >
                  {subItem.label}
                </h1>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const menus: MenuItem[] = [
  {
    icon: <IoGridOutline className="fill-white" size={15} />,
    label: "Home",
    route: "/",
    visible: false,
    isParent: false,
  },
  {
    icon: <FaUsers className="fill-white" size={15} />,
    label: "Orders",
    route: "orders",
    visible: false,
    isParent: false,
  },
  {
    icon: <FaCodeBranch className="fill-white" size={15} />,
    label: "Reports",
    route: "reports",
    visible: true,
    isParent: false,
  },
  {
    icon: <FaUsers className="fill-white" size={15} />,
    label: "Patients",
    route: "patients",
    visible: false,
    isParent: false,
  },
  {
    icon: <FaUserDoctor className="fill-white" size={15} />,
    label: "Wallet",
    route: "wallet",
    visible: false,
    isParent: false,
  },
  {
    icon: <LuClipboardList className="fill-white" size={15} />,
    label: "Template",
    route: "template",
    visible: true,
    isParent: false,
  },
  {
    icon: <TiMessage className="fill-white" size={20} />,
    label: "Tickets",
    route: "tickets",
    visible: false,
    isParent: false,
  },
  {
    icon: <FaUsersCog className="fill-white" size={15} />,
    label: "Profile",
    route: "profile",
    visible: true,
    isParent: false,
  },
];

const Sidebar = () => {
  const { sidebar } = useSettings();

  const dispatch = useDispatchAction();
  const smallLogoStyle = {
    width: "40px",
    height: "40px",
    backgroundColor: "white",
    borderRadius: "10px",
  };
  const logoStyle = {
    width: "90px",
    height: "45px",
    backgroundColor: "white",
    borderRadius: "10px",
  };
  return (
    <div
      className={classNames(
        "bg-[#45197F] hidden lg:flex w-fit top-0 left-0 z-10 flex-col justify-between",
        sidebar.collapse ? "w-[8%]" : "w-[10%]",
      )}
    >
      <div>
        <div className="h-[4rem] w-full border-b border-radon-blue-800 flex flex-row justify-between items-center gap-x-2 relative">
          <div className="w-[90%] flex items-center justify-center">
            {sidebar.collapse ? (
              <img src={LogoSmall} style={smallLogoStyle} alt="My Radon Logo" />
            ) : (
              <img src={Logo} style={logoStyle} alt="My Radon Logo" />
            )}
          </div>

          <div className="w-[10%] flex items-center justify-center">
            <div
              onClick={() => dispatch(setCollapse())}
              className="bg-radon-blue-500 flex cursor-pointer items-center justify-center p-[6px] rounded-full"
            >
              {sidebar.collapse ? (
                <IoMdArrowRoundForward className="fill-white" size={18} />
              ) : (
                <IoMdArrowRoundBack className="fill-white" size={15} />
              )}
            </div>
          </div>
        </div>
        <div className="mx-3 overflow-hidden mt-2">
          {menus
            .filter((item) => item.visible)
            .map((item, index) => {
              return (
                <SidebarItem
                  collapse={sidebar.collapse}
                  key={index}
                  item={item}
                />
              );
            })}
          <HardReload collapse={sidebar.collapse} />
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

interface HardReloadProps {
  collapse: boolean;
}

const HardReload: React.FC<HardReloadProps> = ({ collapse }) => {
  const reload = () => {
    window.location.reload();
  };
  return (
    <div
      onClick={reload}
      className={classNames(
        "flex items-center gap-x-[10px] my-2 cursor-pointer  text-[#DEE2E6] hover:text-white hover:shadow-[0px 4px 10px 0px rgba(0, 0, 0, 0.12)]  py-2 rounded-[4px] hover:bg-radon-selection-color w-[14.563rem] pl-[1.5rem]",
        collapse &&
          "rounded-full py-0  pr-0  flex !justify-center !items-center ml-2 pl-1 !p-4 !w-12 !h-12",
      )}
    >
      <IoReload className="fill-white" size={15} />
      {!collapse && (
        <h1 className="text-[13px] font-bold uppercase leading-[20px]">
          Hard Reload
        </h1>
      )}
    </div>
  );
};
