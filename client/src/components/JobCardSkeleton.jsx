const JobCardSkeleton = () => (
  <div className="card animate-pulse">
    <div className="flex gap-3">
      <div className="h-11 w-11 rounded-lg bg-gray-200" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-3/4 rounded bg-gray-200" />
        <div className="h-3 w-1/2 rounded bg-gray-200" />
      </div>
    </div>
    <div className="mt-4 flex gap-2">
      <div className="h-5 w-16 rounded-full bg-gray-200" />
      <div className="h-5 w-16 rounded-full bg-gray-200" />
    </div>
    <div className="mt-4 h-3 w-1/3 rounded bg-gray-200" />
    <div className="mt-2 h-3 w-2/3 rounded bg-gray-200" />
    <div className="mt-4 h-3 w-1/4 rounded bg-gray-200" />
  </div>
);

export const JobGridSkeleton = ({ count = 6 }) => (
  <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading jobs">
    {Array.from({ length: count }, (_, i) => (
      <JobCardSkeleton key={i} />
    ))}
  </div>
);

export default JobCardSkeleton;