import React, { Fragment, useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import authRoutes from "@/routes/auth-routes";
import useAuth from "@/hooks/useAuth";
import { isValidString } from "@/utils/utils";
import appRoutes from "@/routes/app-routes";
import { Toaster } from "react-hot-toast";
import { showSuccessToast } from "./utils/notify";
import useSocket from "./hooks/useSocket";

const App: React.FC = () => {
  const { token,user } = useAuth();
  const socket = useSocket()

  useEffect(() => {
    if (socket) {
      socket.connect()
      
     if(user.id){
       socket.emit("radiologists-room",`radiologist-${user.id}`);
     }

      socket?.on("hard-reload-radiologists", () => {
        // eslint-disable-next-line no-self-assign
        window.location.href = window.location.href;
        showSuccessToast("Hard Refreshed Panel");
      });

      return () => {
        socket.off();
        socket.disconnect();
      };
    }
  }, [socket,user.id])

  return (
    <Fragment>
      <Toaster />
      <RouterProvider router={isValidString(token) ? appRoutes : authRoutes} />
    </Fragment>
  );
};

export default App;
