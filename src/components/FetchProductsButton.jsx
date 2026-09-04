import React from 'react';

export default function FetchProductsButton({ onClick, submitting, isPollingActive, disabled }) {
  return (
    <button
      type="submit"
      className="btn"
      onClick={onClick}
      disabled={disabled || submitting || isPollingActive}
    >
      {(submitting || isPollingActive) && <span className="spinner"></span>}
      {submitting ? 'Triggering...' : isPollingActive ? 'Job in Progress...' : 'Fetch Products'}
    </button>
  );
}
