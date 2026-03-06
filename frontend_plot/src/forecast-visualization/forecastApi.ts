import type {
  Location,
  LocationsApiResponse,
  AvailableModelsApiResponse,
  LatestTargetDataApiResponse,
  HistoricalTargetDataApiResponse,
  LatestModelDataApiResponse,
  HistoricalModelDataApiResponse,
} from './types';

const BASE_URL = 'http://127.0.0.1:5000/api';

// -- API endpoints --

export async function fetchAvailableLocations(): Promise<Location[]> {
  const response = await fetch(`${BASE_URL}/available_locations`);

  if (!response.ok) {
    throw new Error(`Failed to load locations (status ${response.status})`);
  }

  const json = (await response.json()) as LocationsApiResponse;

  if (!Array.isArray(json.locations)) {
    throw new Error('Unexpected locations response format');
  }
  if (json.locations.length === 0) {
    throw new Error('No locations returned from API');
  }

  return json.locations;
}

export async function fetchAvailableModels(): Promise<string[]> {
  const response = await fetch(`${BASE_URL}/available_models`);

  if (!response.ok) {
    throw new Error(`Failed to load models (status ${response.status})`);
  }

  const json = (await response.json()) as AvailableModelsApiResponse;

  if (!Array.isArray(json.models)) {
    throw new Error('Unexpected available_models response format');
  }

  return json.models;
}

// -- Target data endpoints --

export async function fetchLatestTargetData(
  state: string,
): Promise<LatestTargetDataApiResponse> {
  const response = await fetch(`${BASE_URL}/latest_target_data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ state }),
  });

  if (!response.ok) {
    throw new Error(`Failed to load state series (status ${response.status})`);
  }

  const json = (await response.json()) as LatestTargetDataApiResponse;

  if (
    !json.target_data ||
    !Array.isArray(json.target_data.dates) ||
    !Array.isArray(json.target_data.values)
  ) {
    throw new Error('Unexpected latest_target_data response format');
  }

  return json;
}

export async function fetchHistoricalTargetData(
  state: string,
  date: string,
): Promise<HistoricalTargetDataApiResponse> {
  const response = await fetch(`${BASE_URL}/historical_target_data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ state, date }),
  });

  if (!response.ok) {
    throw new Error(`Failed to load state series (status ${response.status})`);
  }

  const json = (await response.json()) as HistoricalTargetDataApiResponse;

  if (
    !json.target_data ||
    !Array.isArray(json.target_data.dates) ||
    !Array.isArray(json.target_data.values)
  ) {
    throw new Error('Unexpected historical_target_data response format');
  }

  return json;
}

// -- Model data endpoints --

export async function fetchLatestModelData(
  model: string,
  state: string,
): Promise<LatestModelDataApiResponse> {
  const response = await fetch(`${BASE_URL}/latest_model_data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, state }),
  });

  if (!response.ok) {
    throw new Error(
      `Failed to load latest model data for "${model}" (status ${response.status})`,
    );
  }

  const json = (await response.json()) as LatestModelDataApiResponse;

  if (
    !json.model_data ||
    !Array.isArray(json.model_data.dates) ||
    !Array.isArray(json.model_data.values)
  ) {
    throw new Error('Unexpected latest_model_data response format');
  }

  return json;
}

export async function fetchHistoricalModelData(
  model: string,
  state: string,
  date: string,
): Promise<HistoricalModelDataApiResponse> {
  const response = await fetch(`${BASE_URL}/historical_model_data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, state, date }),
  });

  if (!response.ok) {
    throw new Error(
      `Failed to load historical model data for "${model}" (status ${response.status})`,
    );
  }

  const json = (await response.json()) as HistoricalModelDataApiResponse;

  if (
    !json.model_data ||
    !Array.isArray(json.model_data.dates) ||
    !Array.isArray(json.model_data.values)
  ) {
    throw new Error('Unexpected historical_model_data response format');
  }

  return json;
}

