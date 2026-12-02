import { useEffect } from "react";

const useDocumentTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | JobNest` : "JobNest";
  }, [title]);
};

export default useDocumentTitle;