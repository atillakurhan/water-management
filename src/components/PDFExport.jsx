import React, { useState } from 'react';
import { FileText, Loader2 } from 'lucide-react';

const PAGE = { width: 210, height: 297, margin: 10 };

// Rapor her zaman açık temayla basılır; bulanık ve geçişli zeminler html2canvas'ta bozulduğu için düzleştirilir.
function prepareClone(doc, elementId) {
  doc.documentElement.classList.remove('dark');
  const root = doc.getElementById(elementId);
  root?.querySelectorAll('[class*="backdrop-blur"]').forEach((el) => {
    el.style.backdropFilter = 'none';
    el.style.backgroundColor = '#ffffff';
  });
  root?.querySelectorAll('[class*="animate-"]').forEach((el) => {
    el.style.animation = 'none';
  });
}

async function createPdf(elementId, filename) {
  const element = document.getElementById(elementId);
  if (!element) throw new Error('Rapora eklenecek bölüm bulunamadı');

  const [{ default: html2canvas }, { default: JsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff',
    ignoreElements: (el) => el.hasAttribute?.('data-pdf-ignore'),
    onclone: (doc) => prepareClone(doc, elementId),
  });

  const pdf = new JsPDF('p', 'mm', 'a4');
  const width = PAGE.width - PAGE.margin * 2;
  const pageHeight = PAGE.height - PAGE.margin * 2;
  const pxPerPage = Math.floor((pageHeight * canvas.width) / width);

  for (let top = 0, page = 0; top < canvas.height; top += pxPerPage, page += 1) {
    const slice = document.createElement('canvas');
    slice.width = canvas.width;
    slice.height = Math.min(pxPerPage, canvas.height - top);
    slice.getContext('2d').drawImage(canvas, 0, -top);
    if (page > 0) pdf.addPage();
    pdf.addImage(
      slice.toDataURL('image/jpeg', 0.9), 'JPEG',
      PAGE.margin, PAGE.margin, width, (slice.height * width) / canvas.width,
    );
  }

  pdf.save(`${filename}-${new Date().toISOString().slice(0, 10)}.pdf`);
}

function PDFExport({ elementId, filename = 'rapor' }) {
  const [state, setState] = useState('idle');

  const handleClick = async () => {
    setState('busy');
    try {
      await createPdf(elementId, filename);
      setState('idle');
    } catch (error) {
      console.error('PDF oluşturulamadı:', error);
      setState('error');
    }
  };

  return (
    <div data-pdf-ignore className="flex items-center gap-3">
      {state === 'error' && (
        <span role="alert" className="text-sm text-red-600 dark:text-red-400">Rapor hazırlanamadı, tekrar dene.</span>
      )}
      <button
        type="button"
        onClick={handleClick}
        disabled={state === 'busy'}
        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
      >
        {state === 'busy' ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
        {state === 'busy' ? 'Hazırlanıyor' : 'PDF indir'}
      </button>
    </div>
  );
}

export default PDFExport;
