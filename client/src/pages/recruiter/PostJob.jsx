import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api/axios";
import JobForm from "../../components/JobForm";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../utils/helpers";

const PostJob = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await api.post("/jobs", payload);
      toast.success("Job posted successfully!");
      navigate("/recruiter/jobs");
    } catch (error) {
      toast.error(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900">Post a new job</h1>
      <p className="mb-6 mt-1 text-sm text-gray-500">
        Fill in the details below. Candidates will see this on the job page.
      </p>
      <JobForm defaultCompany={user.companyName} onSubmit={handleSubmit}
        submitting={submitting} submitLabel="Post job" />
    </div>
  );
};

export default PostJob;