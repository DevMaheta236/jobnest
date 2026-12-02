import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api/axios";
import JobForm from "../../components/JobForm";
import Spinner from "../../components/Spinner";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../utils/helpers";

const EditJob = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get(`/jobs/${id}`)
      .then(({ data }) => setJob(data))
      .catch(() => setJob(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner text="Loading job..." />;

  // getJobById populates `recruiter`, so the owner id is job.recruiter._id
  if (!job || job.recruiter?._id !== user._id) {
    return (
      <div className="card py-12 text-center">
        <h1 className="text-xl font-bold text-gray-900">Job not found</h1>
        <p className="mb-4 mt-1 text-gray-500">It doesn't exist, or it isn't yours to edit.</p>
        <Link to="/recruiter/jobs" className="btn-primary">Back to my jobs</Link>
      </div>
    );
  }

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await api.put(`/jobs/${id}`, payload);
      toast.success("Job updated");
      navigate("/recruiter/jobs");
    } catch (error) {
      toast.error(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Edit job</h1>
      <JobForm job={job} onSubmit={handleSubmit} submitting={submitting}
        submitLabel="Save changes" showStatus />
    </div>
  );
};

export default EditJob;