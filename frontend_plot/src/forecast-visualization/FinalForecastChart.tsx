import React, { useState, useEffect } from 'react';
import { DataLoader } from '../components/Data';
import PlotFrame from './PlotFrame';
import ForecastControls from './ForecastControls';
import { fetchAvailableLocations, fetchAvailableModels } from './forecastApi';
import { resolveStateLabel } from './mappers';
import { useLatestTargetSeries, useHistoricalTargetSeries } from './useTargetSeries';
import { useLatestModelSeries, useHistoricalModelSeries } from './useModelSeries';
import { buildForecastTraces } from './buildForecastTraces';
import { buildForecastLayout, buildForecastConfig } from './buildForecastLayout';
import type { Location, FinalForecastChartProps } from './types';

// -- Outer shell: loads metadata via DataLoader, then renders inner chart --

const FinalForecastChart: React.FC<FinalForecastChartProps> = ({
  scenarioKey,
}) => {
  return (
    <DataLoader<Location[]>
      loader={fetchAvailableLocations}
      loading={<div>Loading available locations…</div>}
    >
      {({ value: locations }) => (
        <DataLoader<string[]>
          loader={fetchAvailableModels}
          loading={<div>Loading available models…</div>}
        >
          {({ value: models }) => (
            <InnerForecastChart
              scenarioKey={scenarioKey}
              states={locations}
              models={models}
            />
          )}
        </DataLoader>
      )}
    </DataLoader>
  );
};

// -- Inner chart --

const InnerForecastChart: React.FC<
  FinalForecastChartProps & { states: Location[]; models: string[] }
> = ({ scenarioKey, states, models }) => {
  // -- UI state --

  const [selectedState, setSelectedState] = useState<string>(
    () => states[0]?.value ?? '',
  );
  const [selectedModels, setSelectedModels] = useState<string[]>(models);
  const [show50Interval, setShow50Interval] = useState(true);
  const [show95Interval, setShow95Interval] = useState(true);
  const [currentHistoricalDate, setCurrentHistoricalDate] = useState<string | null>(
    scenarioKey || null,
  );

  // Ensure we always have a selected state when the locations list changes
  useEffect(() => {
    if (!states || states.length === 0) return;
    setSelectedState((prev) => prev || states[0].value);
  }, [states]);

  // Keep historical date in sync with scenarioKey prop
  useEffect(() => {
    if (!scenarioKey) return;
    setCurrentHistoricalDate(scenarioKey);
  }, [scenarioKey]);

  const selectedStateName = resolveStateLabel(states, selectedState);

  // -- Data fetching --

  const latestDataState = useLatestTargetSeries(selectedState, states);
  const historicalDataState = useHistoricalTargetSeries(
    selectedState,
    states,
    currentHistoricalDate,
    scenarioKey,
  );
  const latestModelDataState = useLatestModelSeries(
    selectedState,
    selectedModels,
    states,
  );
  const historicalModelDataState = useHistoricalModelSeries(
    selectedState,
    selectedModels,
    states,
    currentHistoricalDate,
    scenarioKey,
  );

  // Unwrap loaded data
  const latestStateSeries =
    latestDataState.type === 'Loaded' ? latestDataState.value : null;
  const historicalStateSeries =
    historicalDataState.type === 'Loaded' ? historicalDataState.value : null;
  const latestModelSeriesByName =
    latestModelDataState.type === 'Loaded' ? latestModelDataState.value : {};
  const historicalModelSeriesByName =
    historicalModelDataState.type === 'Loaded' ? historicalModelDataState.value : {};

  // Merge latest + historical model series
  const modelSeriesByName = { ...latestModelSeriesByName, ...historicalModelSeriesByName };

  // -- Loading / error guards --

  if (!selectedState) {
    return <div>No state selected.</div>;
  }

  const latestIsLoading = latestDataState.type === 'Loading';
  const historicalIsLoading = historicalDataState.type === 'Loading';
  const latestError =
    latestDataState.type === 'LoadError' ? latestDataState.error : null;
  const historicalError =
    historicalDataState.type === 'LoadError' ? historicalDataState.error : null;

  const hasLatestSeries =
    !!latestStateSeries && latestStateSeries.dates.length > 0;
  const hasHistoricalSeries =
    !!historicalStateSeries && historicalStateSeries.dates.length > 0;

  if (
    (latestIsLoading || historicalIsLoading) &&
    !hasLatestSeries &&
    !hasHistoricalSeries
  ) {
    return <div>Loading data for state &quot;{selectedState}&quot;…</div>;
  }

  if (
    (latestError || historicalError) &&
    !hasLatestSeries &&
    !hasHistoricalSeries
  ) {
    return (
      <div>
        Error loading data for state &quot;{selectedState}&quot;:{' '}
        {latestError?.message || historicalError?.message}
      </div>
    );
  }

  // -- Date navigation --

  const navDatesRaw = latestStateSeries?.dates ?? [];
  const uniqueNavDates = Array.from(new Set(navDatesRaw)).sort();

  const currentNavIndex =
    currentHistoricalDate && uniqueNavDates.length > 0
      ? uniqueNavDates.indexOf(currentHistoricalDate)
      : -1;

  const canShiftLeft =
    currentNavIndex > 0 ||
    (currentHistoricalDate === null && uniqueNavDates.length > 0);
  const canShiftRight =
    currentNavIndex >= 0 && currentNavIndex < uniqueNavDates.length - 1;

  const handlePrevDate = () => {
    if (currentHistoricalDate === null) {
      if (uniqueNavDates.length > 0) {
        setCurrentHistoricalDate(uniqueNavDates[uniqueNavDates.length - 1]);
      }
      return;
    }
    if (currentNavIndex <= 0) return;
    setCurrentHistoricalDate(uniqueNavDates[currentNavIndex - 1]);
  };

  const handleNextDate = () => {
    if (currentNavIndex === -1) return;
    const nextIndex = currentNavIndex + 1;
    if (nextIndex >= uniqueNavDates.length) return;
    setCurrentHistoricalDate(uniqueNavDates[nextIndex]);
  };

  // -- Plotly data construction --

  const traces = buildForecastTraces({
    latestStateSeries,
    historicalStateSeries,
    modelSeriesByName,
    selectedModels,
    selectedStateName,
    currentHistoricalDate,
    show50Interval,
    show95Interval,
  });

  const layout = buildForecastLayout({
    chartTitle: `${selectedStateName} Output & Model Forecasts`,
    latestStateSeries,
    historicalStateSeries,
    modelSeriesByName,
  });

  const config = buildForecastConfig();

  // -- Rendering --

  return (
    <PlotFrame data={traces} layout={layout} config={config}>
      <ForecastControls
        states={states}
        selectedState={selectedState}
        onStateChange={setSelectedState}
        models={models}
        selectedModels={selectedModels}
        onModelsChange={setSelectedModels}
        currentHistoricalDate={currentHistoricalDate}
        canShiftLeft={canShiftLeft}
        canShiftRight={canShiftRight}
        onPrevDate={handlePrevDate}
        onNextDate={handleNextDate}
        show50Interval={show50Interval}
        show95Interval={show95Interval}
        onToggle50Interval={() => setShow50Interval((v) => !v)}
        onToggle95Interval={() => setShow95Interval((v) => !v)}
      />
    </PlotFrame>
  );
};

export default FinalForecastChart;

