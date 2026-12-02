const Spinner = ({ text = "Loading..." }) => (
  <div className="flex flex-col items-center justify-center py-16 text-gray-500">
    <div className="mb-3 h-9 w-9 animate-spin rounded-full border-4 border-gray-200 border-t-brand-600" />
    <p className="text-sm">{text}</p>
  </div>
);

export default Spinner;