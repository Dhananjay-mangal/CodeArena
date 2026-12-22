import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import ArenaPage from "@/pages/ArenaPage";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import ProblemPage from "@/pages/ProblemPage";
import SubmissionPage from "@/pages/SubmissionPage";
import ProfilePage from "@/pages/ProfilePage";
import UserProfilePage from "@/pages/UserProfilePage";
import SubmitProblemPage from "@/pages/SubmitProblemPage";
import ReviewProblemPage from "@/pages/ReviewProblemPage";
import AllUsersPage from "@/pages/AllUsersPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<ArenaPage />} />
        <Route path="/problem/:id" element={<ProblemPage />} />
        <Route path="/submission/:id" element={<SubmissionPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/user/:id" element={<UserProfilePage />} />
        <Route path="/all-users" element={<AllUsersPage />} />
      </Route>

      <Route element={<ProtectedRoute roles={["setter", "admin"]} />}>
        <Route path="/submit-problem" element={<SubmitProblemPage />} />
      </Route>

      <Route element={<ProtectedRoute roles={["admin"]} />}>
        <Route path="/review-problem" element={<ReviewProblemPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
