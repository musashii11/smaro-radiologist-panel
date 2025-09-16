import { createBrowserRouter } from "react-router-dom";
//import Home from "../pages/Home";
import Branch from "../pages/Branch";
import Wallet from "../pages/Wallet";

import AdvanceSearch from "../pages/AdvanceSearch";
import Tickets from "../pages/Tickets";
import Messaging from "../pages/Messaging";
import Tasks from "../pages/Tasks";
import Template from "../pages/Template/Template";
import ClinicalHistory from "../pages/ClinicalHistory";
import CreateTemplate from "../pages/Template/CreateTemplate";
import Profile from "../pages/Profile";
import Reports from "@/pages/Reports/Reports";
import ViewReport from "@/pages/Reports/ViewReport";
import EditTemplate from "../pages/Template/EditTemplate";
import NotFound from "@/pages/NotFound";
import Canvas from "@/pages/Canvas";

const appRoutes = createBrowserRouter([
  {
    path: "/",
    element: <Reports />,
  },
  {
    path: "/branches",
    element: <Branch />,
  },
  {
    path: "/wallet",
    element: <Wallet />,
  },
  {
    path: "/advance-search",
    element: <AdvanceSearch />,
  },
  {
    path: "/tickets",
    element: <Tickets />,
  },
  {
    path: "/messaging",
    element: <Messaging />,
  },
  {
    path: "/tasks",
    element: <Tasks />,
  },
  {
    path: "/template",
    element: <Template />,
  },
  {
    path: "clinical-history",
    element: <ClinicalHistory />,
  },
  {
    path: "templates/create-new-template",
    element: <CreateTemplate />,
  },
  {
    path: "templates/edit-template/:id",
    element: <EditTemplate />,
  },
  {
    path: "/profile",
    element: <Profile />,
  },
  {
    path: "/reports",
    element: <Reports />,
  },
  {
    path: "/patient-report-view/:id",
    element: <ViewReport />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
  {
    path: "/canvas/:id",
    element: <Canvas />
  }
]);

export default appRoutes;
