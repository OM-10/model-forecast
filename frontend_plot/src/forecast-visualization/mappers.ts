import type { ModelQuantiles, ModelSeries, StateSeries } from './types';

// -- Mappers --

// Convert raw target_data from the API into a flat StateSeries.
export function mapTargetDataToSeries(
  targetData: { dates: string[]; values: number[] },
): StateSeries {
  return {
    dates: targetData.dates,
    values: targetData.values,
  };
}

// Convert raw model_data (with quantile objects) into a flattened ModelSeries
export function mapModelDataToSeries(
  modelData: { dates: string[]; values: ModelQuantiles[] },
): ModelSeries {
  return {
    dates: modelData.dates,
    median: modelData.values.map((v) => v['0.5']),
    lower95: modelData.values.map((v) => v['0.025']),
    upper95: modelData.values.map((v) => v['0.975']),
    lower50: modelData.values.map((v) => v['0.25']),
    upper50: modelData.values.map((v) => v['0.75']),
  };
}

// Human-readable display label for a state.
export function resolveStateLabel(
  states: { value: string; text: string }[],
  selectedState: string,
): string {
  return states.find((s) => s.value === selectedState)?.text || selectedState;
}

