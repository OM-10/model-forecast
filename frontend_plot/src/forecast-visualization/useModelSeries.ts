import { useCallback } from 'react';
import { useData } from '../components/Data';
import { fetchLatestModelData, fetchHistoricalModelData } from './forecastApi';
import { mapModelDataToSeries, resolveStateLabel } from './mappers';
import type { Location, ModelSeries } from './types';

// -- Hook that fetches the latest model data for each selected model and returns it as a record keyed by model name. --
export function useLatestModelSeries(
  selectedState: string,
  selectedModels: string[],
  states: Location[],
) {
  const loader = useCallback(async (): Promise<Record<string, ModelSeries>> => {
    if (!selectedState || selectedModels.length === 0) return {};

    const stateLabel = resolveStateLabel(states, selectedState);

    const entries = await Promise.all(
      selectedModels.map(async (model): Promise<[string, ModelSeries] | null> => {
        try {
          const json = await fetchLatestModelData(model, stateLabel);
          return [model, mapModelDataToSeries(json.model_data)];
        } catch {
          // Intentionally swallow errors so they don't affect the main UI.
          return null;
        }
      }),
    );

    return Object.fromEntries(
      entries.filter((e): e is [string, ModelSeries] => e !== null),
    );
  }, [selectedState, selectedModels, states]);

  return useData(loader);
}

// -- Hook that fetches the historical model data for each selected model at a given date. --
export function useHistoricalModelSeries(
  selectedState: string,
  selectedModels: string[],
  states: Location[],
  currentHistoricalDate: string | null,
  scenarioKey?: string,
) {
  const loader = useCallback(async (): Promise<Record<string, ModelSeries>> => {
    const dateLabel = currentHistoricalDate || scenarioKey;
    if (!selectedState || selectedModels.length === 0 || !dateLabel) return {};

    const stateLabel = resolveStateLabel(states, selectedState);

    const entries = await Promise.all(
      selectedModels.map(async (model): Promise<[string, ModelSeries] | null> => {
        try {
          const json = await fetchHistoricalModelData(model, stateLabel, dateLabel);
          return [model, mapModelDataToSeries(json.model_data)];
        } catch {
          return null;
        }
      }),
    );

    return Object.fromEntries(
      entries.filter((e): e is [string, ModelSeries] => e !== null),
    );
  }, [selectedState, selectedModels, states, scenarioKey, currentHistoricalDate]);

  return useData(loader);
}

