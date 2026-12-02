import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Jobs from "./pages/Jobs";
import JobDetails from "./pages/JobDetails";
import NotFound from "./pages/NotFound";

import AdminDashboard from "./pages/admin/Dashboard";
import AdminUsers from "./pages/admin/Users";
import AdminJobs from "./pages/admin/Jobs";

import SeekerDashboard from "./pages/seeker/Dashboard";
import SeekerProfile from "./pages/seeker/Profile";
import MyApplications from "./pages/seeker/MyApplications";

import RecruiterDashboard from "./pages/recruiter/Dashboard";
import PostJob from "./pages/recruiter/PostJob";
import MyJobs from "./pages/recruiter/MyJobs";
import Applicants from "./pages/recruiter/Applicants";
import EditJob from "./pages/recruiter/EditJob";
import CompanyProfile from "./pages/recruiter/CompanyProfile";

const App = () => (
  <>
    <Toaster position="top-right" />
    <Routes>
      <Route element={<Layout />}>
        {/* Public pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetails />} />

        {/* Job Seeker only */}
        <Route element={<ProtectedRoute roles={["jobseeker"]} />}>
          <Route path="/seeker/dashboard" element={<SeekerDashboard />} />
          <Route path="/seeker/profile" element={<SeekerProfile />} />
          <Route path="/seeker/applications" element={<MyApplications />} />
        </Route>

  {/* Recruiter only */}
  <Route element={<ProtectedRoute roles={["recruiter"]} />}>
    <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
    <Route path="/recruiter/post-job" element={<PostJob />} />
    <Route path="/recruiter/jobs" element={<MyJobs />} />
    <Route path="/recruiter/jobs/:id/edit" element={<EditJob />} />
    <Route path="/recruiter/jobs/:id/applicants" element={<Applicants />} />
    <Route path="/recruiter/company" element={<CompanyProfile />} />
  </Route>
          {/* Admin only */}
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/jobs" element={<AdminJobs />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  </>
);

export default App;