import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import UploadPDF from "./pages/UploadPDF";
import MyDocuments from "./pages/MyDocuments";

import PDFViewer from "./pages/PDFViewer";

import Notes from "./pages/Notes";

import Summary from "./pages/Summary";
import Highlights from "./pages/Highlights";

import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import ForgotPassword from "./pages/ForgotPassword";
import TermsAndConditions from "./pages/TermsAndConditions";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import VerifyLoginOtp from "./pages/VerifyLoginOtp";


import "./styles/profile.css";
import "./styles/settings-page.css";
import "./styles/highlights.css";

import "./styles/summary.css";
import "./styles/notes.css";
import "./styles/pdf-viewer.css";

import "./styles/upload.css";
import "./styles/documents.css";
import "./styles/navbar.css";
import "./styles/sidebar.css";
import "./styles/home.css";
import "./styles/auth.css";
import "./styles/dashboard.css";

function AppLayout() {
  return (
    <>
      <Navbar />

      <div className="app-layout">

        <Sidebar />

        <main className="main-content">

          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/upload" element={<UploadPDF />} />
<Route path="/documents" element={<MyDocuments />} />

<Route path="/viewer/:id" element={<PDFViewer />} />

<Route path="/notes" element={<Notes />} />

<Route path="/summary" element={<Summary />} />

<Route path="/highlights" element={<Highlights />} />

<Route path="/profile" element={<Profile />} />

<Route path="/settings" element={<Settings />} />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>

        </main>

      </div>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/*" element={<AppLayout />} />

        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route
  path="/terms-and-conditions"
  element={<TermsAndConditions />}
/>

<Route
  path="/privacy-policy"
  element={<PrivacyPolicy />}
/>

<Route
  path="/verify-login-otp"
  element={<VerifyLoginOtp />}
/>

      </Routes>

    </BrowserRouter>
  );
}

export default App;