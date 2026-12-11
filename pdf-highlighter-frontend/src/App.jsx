// Import React Router components for application navigation and routing
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

// Import common layout components
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

// Import application pages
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

// Import CSS files for styling different application pages and components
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

// AppLayout manages the common layout for authenticated application pages
function AppLayout() {
  return (
    <>
      {/* Display the navigation bar at the top of the application */}
      <Navbar />

      <div className="app-layout">

        {/* Display the sidebar for navigating between application modules */}
        <Sidebar />

        {/* Main content area where the selected page is rendered */}
        <main className="main-content">

          {/* Define routes for the main application features */}
          <Routes>
            {/* Dashboard page displays the user's overview */}
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Upload page allows users to upload PDF documents */}
            <Route path="/upload" element={<UploadPDF />} />

            {/* Display all uploaded PDF documents */}
            <Route path="/documents" element={<MyDocuments />} />

            {/* Open a specific PDF document using its ID */}
            <Route path="/viewer/:id" element={<PDFViewer />} />

            {/* Display notes created by the user */}
            <Route path="/notes" element={<Notes />} />

            {/* Display AI-generated PDF summaries */}
            <Route path="/summary" element={<Summary />} />

            {/* Display saved highlights from PDF documents */}
            <Route path="/highlights" element={<Highlights />} />

            {/* Display and manage user profile information */}
            <Route path="/profile" element={<Profile />} />

            {/* Display application settings */}
            <Route path="/settings" element={<Settings />} />

            {/* Redirect undefined application routes to the dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>

        </main>

      </div>
    </>
  );
}

// Main App component handles application-level routing
function App() {
  return (
    // BrowserRouter enables navigation using browser URL paths
    <BrowserRouter>

      <Routes>

        {/* Public home page */}
        <Route path="/" element={<Home />} />

        {/* User login page */}
        <Route path="/login" element={<Login />} />

        {/* New user registration page */}
        <Route path="/register" element={<Register />} />

        {/* Main application layout for dashboard and other features */}
        <Route path="/*" element={<AppLayout />} />

        {/* Password recovery page */}
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Display terms and conditions */}
        <Route
          path="/terms-and-conditions"
          element={<TermsAndConditions />}
        />

        {/* Display the application's privacy policy */}
        <Route
          path="/privacy-policy"
          element={<PrivacyPolicy />}
        />

        {/* Verify login using the OTP verification page */}
        <Route
          path="/verify-login-otp"
          element={<VerifyLoginOtp />}
        />

      </Routes>

    </BrowserRouter>
  );
}

// Export App component for rendering in the application entry point
export default App;