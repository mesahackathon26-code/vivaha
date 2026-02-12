import React from 'react';

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      ></div>

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative w-full max-w-2xl glass-card p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <h2 className="text-2xl font-bold text-text-main">{title}</h2>
            <button
              onClick={onClose}
              className="text-text-muted hover:text-text-main transition-colors p-2 hover:bg-bg-surface rounded-lg"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="text-text-main">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
