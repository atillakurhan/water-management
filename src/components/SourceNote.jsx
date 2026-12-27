import React from 'react';

/** 2026-12-27 → 27.12.2026 */
export const formatDate = (iso) => (iso ? iso.split('-').reverse().join('.') : '');

/** Değerin yanında kaynağını ve ölçüm tarihini gösterir. */
function SourceNote({ source, date, live, className = '' }) {
  return (
    <span className={`inline-flex flex-wrap items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 ${className}`}>
      {live && (
        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Canlı
        </span>
      )}
      <span>{source}{date ? `, ${date}` : ''}</span>
    </span>
  );
}

export default SourceNote;
