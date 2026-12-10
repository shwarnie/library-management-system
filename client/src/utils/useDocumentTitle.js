import { useEffect } from 'react';

const DEFAULT_TITLE = 'Shani finds | A Little Reading Room';

function useDocumentTitle(title) {
  useEffect(() => {
    document.title = `${title} | Shani finds`;
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title]);
}

export default useDocumentTitle;
