import {
  createContext,
  useContext,
  useMemo,
  useState,
} from "react";

const AdminContext = createContext(null);

export const AdminProvider = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen((current) => !current);
  };

  const openSidebar = () => {
    setSidebarOpen(true);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const value = useMemo(
    () => ({
      sidebarOpen,
      pageLoading,
      setPageLoading,
      toggleSidebar,
      openSidebar,
      closeSidebar,
    }),
    [sidebarOpen, pageLoading]
  );

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);

  if (!context) {
    throw new Error(
      "useAdmin must be used inside AdminProvider"
    );
  }

  return context;
};

export default AdminContext;