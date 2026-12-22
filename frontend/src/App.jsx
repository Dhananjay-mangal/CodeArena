import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Problem from "@/pages/Problem";
import Submission from "@/pages/Submission";
import Profile from "@/pages/Profile";
import SubmitProblemPage from "@/pages/SubmitProblemPage";
import ReviewProblemPage from "@/pages/ReviewProblemPage";
import AllUsersPage from "@/pages/AllUsersPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Home />} />
        <Route path="/problem/:id" element={<Problem />} />
        <Route path="/submission/:id" element={<Submission />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/user/:id" element={<Profile />} />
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
