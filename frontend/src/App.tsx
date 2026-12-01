import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/login";
import Dashboard from "./pages/page-dashboard";
import LayoutMain from "./pages/layout-main";
import Category from "./pages/page-category";
import Food from "./pages/page-food";
import Waste from "./pages/page-waste";
import Meal from "./pages/page-meal";
import FoodDetails from "./pages/page-details-food";
import Cardapio from "./pages/page-menu";
import Users from "./pages/page-users";
import WeeklyMenu from "./pages/page-weekly-menu";
import { AuthProvider } from "./contexts/auth-context";
import { PrivateRoute } from "./components/private-route";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route index element={<Login />} />
          <Route element={<PrivateRoute />}>
            <Route element={<LayoutMain />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/category" element={<Category />} />
              <Route path="/food" element={<Food />} />
              <Route path="/meals" element={<Meal />} />
              <Route path="/waste" element={<Waste />} />
              <Route path="/food-details/:mealId" element={<FoodDetails />} />
              <Route path="/cardapio" element={<Cardapio />} />
              <Route path="/cardapio-semanal" element={<WeeklyMenu />} />
              <Route path="/usuarios" element={<Users />} />
              <Route path="/cadastro" element={<Navigate to="/usuarios" replace />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
