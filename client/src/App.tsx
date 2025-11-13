import { useEffect } from "react";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import AppRoutes from "./routes/AppRoutes";
import { useAppDispatch, useAppSelector } from "./app/hooks";
import { fetchProfileThunk } from "./features/auth/authSlice";

const App = () => {
  const dispatch = useAppDispatch();
  const { token, user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (token && !user) {
      dispatch(fetchProfileThunk());
    }
  }, [dispatch, token, user]);

  return (
    <div className="flex min-h-screen flex-col bg-surface text-black">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
        <AppRoutes />
      </main>
      <Footer />
    </div>
  );
};

export default App;
