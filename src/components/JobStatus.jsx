import React from 'react';

export default function JobStatus({ currentJob }) {
  if (!currentJob) return null;

  return (
    <div className="job-status-card">
      <h3>Job Execution Status</h3>
      <div className="status-row">
        <span className="status-label">Job ID:</span>
        <span className="status-value">{currentJob.job_id}</span>
      </div>
      <div className="status-row">
        <span className="status-label">Status:</span>
        <span className="status-value">
          <span className={`badge badge-${(currentJob.status || 'QUEUED').toLowerCase()}`}>
            {currentJob.status}
          </span>
        </span>
      </div>
      <div className="status-row">
        <span className="status-label">Store ID:</span>
        <span className="status-value">{currentJob.store_id}</span>
      </div>
      <div className="status-row">
        <span className="status-label">Vendor:</span>
        <span className="status-value">{currentJob.vendor}</span>
      </div>
      <div className="status-row">
        <span className="status-label">Output Table:</span>
        <span className="status-value">{currentJob.output_table_name}</span>
      </div>
      {currentJob.products_fetched !== undefined && currentJob.products_fetched !== null && (
        <div className="status-row">
          <span className="status-label">Rows Written:</span>
          <span className="status-value">{currentJob.products_fetched}</span>
        </div>
      )}
      {currentJob.error_message && (
        <div className="status-row" style={{ color: 'var(--error-text)', marginTop: '8px' }}>
          <span className="status-label" style={{ color: 'var(--error-text)' }}>Error:</span>
          <span className="status-value">{currentJob.error_message}</span>
        </div>
      )}
    </div>
  );
}
