import React from 'react';

/** Açık verisi olmayan ekranlarda rakamların örnek olduğunu söyler. */
function SampleBadge({ children }) {
  return (
    <p className="mx-auto mt-3 w-fit max-w-xl rounded-full bg-amber-100 px-4 py-1.5 text-sm text-amber-900 dark:bg-amber-900/40 dark:text-amber-100">
      {children}
    </p>
  );
}

export default SampleBadge;
