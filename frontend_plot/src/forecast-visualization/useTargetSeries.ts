import { useCallback } from 'react';
import { useData } from '../components/Data';
import { fetchLatestTargetData, fetchHistoricalTargetData } from './forecastApi';
import { mapTargetDataToSeries, resolveStateLabel } from './mappers';
import type { Location, StateSeries } from './types';

// -- Hook that fetches and returns the latest target data series for the selected state. --
export function useLatestTargetSeries(
  selectedState: string,
  states: Location[],
) {
  const loader = useCallback(async (): Promise<StateSeries | null> => {
    if (!selectedState) return null;

    const stateLabel = resolveStateLabel(states, selectedState);
    const json = await fetchLatestTargetData(stateLabel);
    return mapTargetDataToSeries(json.target_data);
  }, [selectedState, states]);

  return useData(loader);
}

// -- Hook that fetches and returns the historical target data series for the selected state at a given historical date. --
export function useHistoricalTargetSeries(
  selectedState: string,
  states: Location[],
  currentHistoricalDate: string | null,
  scenarioKey?: string,
) {
  const loader = useCallback(async (): Promise<StateSeries | null> => {
    const dateLabel = currentHistoricalDate || scenarioKey;
    if (!selectedState || !dateLabel) return null;

    const stateLabel = resolveStateLabel(states, selectedState);
    const json = await fetchHistoricalTargetData(stateLabel, dateLabel);
    return mapTargetDataToSeries(json.target_data);
  }, [selectedState, states, scenarioKey, currentHistoricalDate]);

  return useData(loader);
}

