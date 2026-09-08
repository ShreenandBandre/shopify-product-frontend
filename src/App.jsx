import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  triggerFetchProducts,
  getJobStatus,
} from './services/api';

import FetchProductsButton from './components/FetchProductsButton';
import JobStatus from './components/JobStatus';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL;

export default function App() {
  const [storeId, setStoreId] = useState('');
  const [vendor, setVendor] = useState('');
  const [outputTable, setOutputTable] =
    useState('');

  const [stores, setStores] = useState([]);
  const [loadingStores, setLoadingStores] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [currentJob, setCurrentJob] =
    useState(null);

  const [error, setError] = useState(null);

  const [successMessage, setSuccessMessage] =
    useState(null);

  const pollingRef = useRef(null);

  useEffect(() => {
    const loadStores = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/stores`
        );

        if (!response.ok) {
          throw new Error(
            'Failed to load stores.'
          );
        }

        const data =
          await response.json();

        setStores(data.stores || []);
      } catch (err) {
        setError(
          err.message ||
          'Failed to load stores.'
        );
      } finally {
        setLoadingStores(false);
      }
    };

    loadStores();

    return () => {
      if (pollingRef.current) {
        clearInterval(
          pollingRef.current
        );
      }
    };
  }, []);

  const startPolling = (
    jobId,
    fallbackOutputTable
  ) => {
    if (pollingRef.current) {
      clearInterval(
        pollingRef.current
      );
    }

    pollingRef.current = setInterval(
      async () => {
        try {
          const job =
            await getJobStatus(jobId);

          setCurrentJob(job);

          const status =
            (job.status || '')
              .toUpperCase();

          if (status === 'COMPLETED') {
            clearInterval(
              pollingRef.current
            );

            pollingRef.current = null;

            setSubmitting(false);

            setSuccessMessage(
              `Job completed successfully. ${
                job.products_fetched || 0
              } rows written to ${
                job.output_table_name ||
                fallbackOutputTable
              }.`
            );
          }

          if (status === 'FAILED') {
            clearInterval(
              pollingRef.current
            );

            pollingRef.current = null;

            setSubmitting(false);

            setError(
              job.error_message ||
              'Product fetch failed.'
            );
          }
        } catch (err) {
          clearInterval(
            pollingRef.current
          );

          pollingRef.current = null;

          setSubmitting(false);

          setError(
            err.message ||
            'Failed to check job status.'
          );
        }
      },
      2000
    );
  };

  const handleFetchProducts = async (
    e
  ) => {
    e.preventDefault();

    if (
      !storeId ||
      !vendor.trim() ||
      !outputTable.trim()
    ) {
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
      const res =
        await triggerFetchProducts({
          store_id: storeId,
          vendor: vendor.trim(),
          output_table_name:
            outputTable.trim(),
        });

      setCurrentJob({
        job_id: res.job_id,
        status:
          res.status || 'QUEUED',
        store_id:
          res.store_id || storeId,
        vendor:
          res.vendor ||
          vendor.trim(),
        output_table_name:
          res.output_table_name ||
          outputTable.trim(),
        products_fetched:
          res.products_fetched ?? 0,
        error_message:
          res.error_message || null,
      });

      startPolling(
        res.job_id,
        outputTable.trim()
      );
    } catch (err) {
      setSubmitting(false);

      setError(
        err.message ||
        'Product fetch failed.'
      );
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>
          Shopify Product Fetch Dashboard
        </h1>

        <p>
          Select the store, enter the
          vendor, and destination table
          to fetch products.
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

        <form
          onSubmit={handleFetchProducts}
        >
          <div className="form-group">
            <label htmlFor="store-id">
              Store
            </label>

            <select
              id="store-id"
              className="form-control"
              value={storeId}
              onChange={(e) =>
                setStoreId(
                  e.target.value
                )
              }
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
              onChange={(e) =>
                setVendor(
                  e.target.value
                )
              }
              disabled={submitting}
              placeholder="e.g. Ashley"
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
              onChange={(e) =>
                setOutputTable(
                  e.target.value
                )
              }
              disabled={submitting}
              placeholder="e.g. ashley_sku_inventory"
            />
          </div>

          <FetchProductsButton
            submitting={submitting}
            isPollingActive={submitting}
            disabled={
              !storeId ||
              !vendor.trim() ||
              !outputTable.trim()
            }
          />
        </form>

        <JobStatus
          currentJob={currentJob}
        />
      </main>
    </div>
  );
}
