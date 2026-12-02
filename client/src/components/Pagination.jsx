const Pagination = ({ page, pages, onChange }) => {
  if (pages <= 1) return null;

  // Show at most 5 page numbers around the current page
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const end = Math.min(pages, start + 4);
  const numbers = [];
  for (let i = start; i <= end; i++) numbers.push(i);

  return (
    <div className="mt-8 flex items-center justify-center gap-2">
      <button className="btn-outline" disabled={page === 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>

      {numbers.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={n === page ? "btn-primary" : "btn-outline"}
        >
          {n}
        </button>
      ))}

      <button className="btn-outline" disabled={page === pages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </div>
  );
};

export default Pagination;