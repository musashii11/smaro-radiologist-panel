import React from "react";
import NavMenus from "@/components/Common/NavMenus";
import { RxHamburgerMenu } from "react-icons/rx";
import MobileSidebar from "@/components/Common/MobileSidebar";
import useOnline from "@/hooks/useOnline";

const Navbar: React.FC = () => {
  const { name, isOnline, changeOnlineStatus } = useOnline();
  const [open, setOpen] = React.useState(false);

  

  return (
    <div className="h-[70px] w-full flex flex-row gap-x-2 fixed !top-0 z-10 lg:static items-center justify-between px-2 lg:px-4 bg-white">
      <div className="lg:hidden w-[10%] lg:w-[5%]">
        <RxHamburgerMenu
          className="cursor-pointer"
          onClick={() => setOpen(true)}
          size={20}
        />
        <MobileSidebar open={open} setOpen={setOpen} />
      </div>
      <div className="flex justify-between items-center text-black w-[90%] lg:w-[95%]">
        <span className="ml-4 font-semibold text-radon-blue-500">{name}</span>
        <span>
          {isOnline ? (
            <button
              onClick={() => changeOnlineStatus()}
              className="focus:outline-none text-white bg-green-700 hover:bg-green-800 font-medium rounded-lg text-sm p-2"
            >
              <span className="animate-pulse">Online</span>
            </button>
          ) : (
            <button
              onClick={() => changeOnlineStatus()}
              className=" focus:outline-none text-white bg-red-700 hover:bg-red-800 font-medium rounded-lg text-sm p-2"
            >
              <span>Offline</span>
            </button>
          )}
        </span>
      </div>
      <NavMenus />
    </div>
  );
};

export default Navbar;
