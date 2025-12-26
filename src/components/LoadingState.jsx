import React from 'react';

function LoadingState() {
  return (
    <div className="flex items-center justify-center h-96">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Veriler yükleniyor...</p>
      </div>
    </div>
  );
}

export default LoadingState;






