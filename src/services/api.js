const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || '';

async function handleResponse(response) {
  if (!response.ok) {
    let errorMessage =
      `HTTP Error: ${response.status}`;

    try {
      const errBody =
        await response.json();

      errorMessage =
        errBody.message ||
        errBody.error ||
        errBody.detail ||
        errorMessage;
    } catch {}

    throw new Error(errorMessage);
  }

  return response.json();
}

export async function triggerFetchProducts(
  payload
) {
  const response = await fetch(
    `${API_BASE_URL}/fetch-products`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }
  );

  return handleResponse(response);
}

export async function getJobStatus(jobId) {
  const response = await fetch(
    `${API_BASE_URL}/jobs/${encodeURIComponent(
      jobId
    )}`
  );

  return handleResponse(response);
}
