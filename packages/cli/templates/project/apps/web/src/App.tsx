import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Docs from "./pages/Docs";
import ApiDocs from "./pages/ApiDocs";
import Components from "./pages/Components";
import ComponentDetail from "./pages/ComponentDetail";
import NotFound from "./pages/NotFound";
import DatabaseDesigner from "./pages/DatabaseDesigner";
// forgejs:page-imports

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/guide" element={<Docs />} />
        <Route path="/reference" element={<ApiDocs />} />
        <Route path="/components" element={<Components />} />
        <Route path="/components/:key" element={<ComponentDetail />} />
        <Route path="/dev/database" element={<DatabaseDesigner />} />
        {/* forgejs:routes */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
