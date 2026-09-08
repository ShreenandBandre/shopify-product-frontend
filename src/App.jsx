import React, { useEffect, useState } from 'react';
import { getStores, triggerFetchProducts } from './services/api';
import FetchProductsButton from './components/FetchProductsButton';
import JobStatus from './components/JobStatus';

export default function App() {
  const [stores, setStores] = useState([]);
  const [loadingStores, setLoadingStores] = useState(true);

  const [storeId, setStoreId] = useState('');
  const [vendor, setVendor] = useState('');
  const [outputTable, setOutputTable] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [currentJob, setCurrentJob] = useState(null);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    const loadStores = async () => {
      try {
        const data = await getStores();
        setStores(data.stores || []);
      } catch (err) {
        setError(err.message || 'Failed to load stores.');
      } finally {
        setLoadingStores(false);
      }
    };

    loadStores();
  }, []);

  const handleStoreChange = (e) => {
    setStoreId(e.target.value);
    setError(null);
    setSuccessMessage(null);
    setCurrentJob(null);
  };

  const handleFetchProducts = async (e) => {
    e.preventDefault();

    if (!storeId || !vendor.trim() || !outputTable.trim()) {
      setError(
        'Please select a store, and enter vendor and output table name.'
      );
      return;
    }

    setError(null);
    setSuccessMessage(null);
    setSubmitting(true);
    setCurrentJob(null);

    try {
      const res = await triggerFetchProducts({
        store_id: storeId,
        vendor: vendor.trim(),
        output_table_name: outputTable.trim(),
      });

      const job = {
        job_id: res.job_id,
        status: res.status || 'COMPLETED',
        store_id: res.store_id || storeId,
        vendor: res.vendor || vendor.trim(),
        output_table_name:
          res.output_table_name || outputTable.trim(),
        products_fetched: res.products_fetched ?? 0,
        error_message: res.error_message || null,
      };

      setCurrentJob(job);

      if (job.status.toUpperCase() === 'COMPLETED') {
        setSuccessMessage(
          `Job completed successfully. ${
            job.products_fetched || 0
          } rows written to ${job.output_table_name}.`
        );
      }

      if (job.status.toUpperCase() === 'FAILED') {
        setError(
          job.error_message ||
            `No products found for vendor '${job.vendor}'.`
        );
      }
    } catch (err) {
      setError(err.message || 'Product fetch failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Shopify Product Fetch Dashboard</h1>

        <p>
          Select the store, enter the vendor, and provide the
          destination table.
        </p>
      </header>

      <main className="app-body">
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="alert alert-success">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleFetchProducts}>
          <div className="form-group">
            <label htmlFor="store-id">
              Store
            </label>

            <select
              id="store-id"
              className="form-control"
              value={storeId}
              onChange={handleStoreChange}
              disabled={
                submitting ||
                loadingStores
              }
            >
              <option value="">
                {loadingStores
                  ? 'Loading stores...'
                  : 'Select Store'}
              </option>

              {stores.map((store) => (
                <option
                  key={store.store_id}
                  value={store.store_id}
                >
                  {store.store_name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="vendor">
              Vendor
            </label>

            <input
              id="vendor"
              type="text"
              className="form-control"
              value={vendor}
              onChange={(e) => {
                setVendor(e.target.value);
                setError(null);
                setSuccessMessage(null);
              }}
              disabled={submitting || !storeId}
              placeholder="Enter vendor name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="output-table">
              Output Table Name
            </label>

            <input
              id="output-table"
              type="text"
              className="form-control"
              value={outputTable}
              onChange={(e) => {
                setOutputTable(e.target.value);
                setError(null);
                setSuccessMessage(null);
              }}
              disabled={submitting}
              placeholder="Enter destination table name"
            />
          </div>

          <FetchProductsButton
            submitting={submitting}
            isPollingActive={false}
            disabled={
              !storeId ||
              !vendor.trim() ||
              !outputTable.trim()
            }
          />
        </form>

        <JobStatus currentJob={currentJob} />
      </main>
    </div>
  );
}
