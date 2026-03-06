// -- Shared types for the forecast visualization --

export type Location = {
  value: string;
  text: string;
  abbreviation?: string;
};

export type StateSeries = {
  dates: string[];
  values: number[];
};

export type ModelQuantiles = {
  '0.025': number;
  '0.25': number;
  '0.5': number;
  '0.75': number;
  '0.975': number;
};

export type ModelSeries = {
  dates: string[];
  median: number[];
  lower95: number[];
  upper95: number[];
  lower50: number[];
  upper50: number[];
};

// -- API response types --

export type LocationsApiResponse = {
  locations: Location[];
};

export type AvailableModelsApiResponse = {
  models: string[];
};

export type LatestTargetDataApiResponse = {
  state: string;
  target_data: {
    dates: string[];
    values: number[];
  };
};

export type HistoricalTargetDataApiResponse = {
  state: string;
  target_data: {
    dates: string[];
    values: number[];
  };
};

export type LatestModelDataApiResponse = {
  model: string;
  model_data: {
    dates: string[];
    values: ModelQuantiles[];
  };
  state: string;
};

export type HistoricalModelDataApiResponse = {
  model: string;
  model_data: {
    dates: string[];
    values: ModelQuantiles[];
  };
  state: string;
};

// -- API request body types --

export type LatestModelDataRequestBody = {
  model: string;
  state: string;
};

export type HistoricalModelDataRequestBody = {
  model: string;
  state: string;
  date: string;
};

// -- Component props --

export type FinalForecastChartProps = {
  /** Used as the "date" payload for historical API calls. */
  scenarioKey?: string;
};

