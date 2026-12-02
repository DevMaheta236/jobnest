import { Link } from "react-router-dom";

const NotFound = () => (
  <div className="py-20 text-center">
    <h1 className="text-6xl font-extrabold text-brand-600">404</h1>
    <p className="mb-6 mt-2 text-gray-600">This page doesn't exist.</p>
    <Link to="/" className="btn-primary">Go Home</Link>
  </div>
);

export default NotFound;