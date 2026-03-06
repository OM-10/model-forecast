import type { ModelSeries, StateSeries } from './types';

// -- Colors --

const MODEL_COLORS = [
  'rgba(31, 119, 180, 1)',
  'rgba(255, 127, 14, 1)',
];

const LATEST_STATE_LINE_COLOR = 'rgb(0, 0, 0)';
const HISTORICAL_STATE_LINE_COLOR = 'rgb(120, 120, 120)';

// -- Public interface --

export type BuildTracesParams = {
  latestStateSeries: StateSeries | null;
  historicalStateSeries: StateSeries | null;
  modelSeriesByName: Record<string, ModelSeries>;
  selectedModels: string[];
  selectedStateName: string;
  currentHistoricalDate: string | null;
  show50Interval: boolean;
  show95Interval: boolean;
};

// -- Full array of Plotly traces for the forecast chart. --
export function buildForecastTraces({
  latestStateSeries,
  historicalStateSeries,
  modelSeriesByName,
  selectedModels,
  selectedStateName,
  currentHistoricalDate,
  show50Interval,
  show95Interval,
}: BuildTracesParams): Plotly.Data[] {
  const traces: Plotly.Data[] = [];

  const hasLatestSeries =
    !!latestStateSeries && latestStateSeries.dates.length > 0;
  const hasHistoricalSeries =
    !!historicalStateSeries && historicalStateSeries.dates.length > 0;

  // -- Latest state output line --
  if (hasLatestSeries) {
    traces.push({
      x: latestStateSeries.dates,
      y: latestStateSeries.values,
      type: 'scatter',
      mode: 'lines+markers',
      line: { color: LATEST_STATE_LINE_COLOR, width: 2 },
      marker: { size: 5, color: LATEST_STATE_LINE_COLOR },
      name: `${selectedStateName} latest output`,
      hovertemplate:
        `Date: %{x|%B %d, %Y}<br>` +
        `Value: %{y:.0f}<br>` +
        `<extra></extra>`,
    });
  }

  // -- Historical state output line --
  if (hasHistoricalSeries) {
    traces.push({
      x: historicalStateSeries.dates,
      y: historicalStateSeries.values,
      type: 'scatter',
      mode: 'lines+markers',
      line: { color: HISTORICAL_STATE_LINE_COLOR, width: 2 },
      marker: { size: 5, color: HISTORICAL_STATE_LINE_COLOR },
      name: `${selectedStateName} historical output${
        currentHistoricalDate ? ` (${currentHistoricalDate})` : ''
      }`,
      hovertemplate:
        `Date: %{x|%B %d, %Y}<br>` +
        `Value: %{y:.0f}<br>` +
        `<extra></extra>`,
    });
  }

  // -- Model traces --
  selectedModels.forEach((model, idx) => {
    const series = modelSeriesByName[model];
    if (!series) return;

    const color = MODEL_COLORS[idx % MODEL_COLORS.length];
    const bandColor = color.replace(', 1)', ', 0.2)');
    const innerBandColor = color.replace(', 1)', ', 0.4)');

    // Custom data for hover: [lower50, upper50, lower95, upper95]
    const customData = series.dates.map((_, i) => [
      series.lower50[i],
      series.upper50[i],
      series.lower95[i],
      series.upper95[i],
    ]);

    // 95% band (outer)
    if (show95Interval) {
      traces.push(
        {
          x: series.dates,
          y: series.lower95,
          type: 'scatter',
          mode: 'lines',
          line: { width: 0 },
          hoverinfo: 'skip',
          showlegend: false,
        },
        {
          x: series.dates,
          y: series.upper95,
          type: 'scatter',
          mode: 'lines',
          fill: 'tonexty',
          fillcolor: bandColor,
          line: { width: 0 },
          name: `${model} 95% interval`,
          hoverinfo: 'skip',
        },
      );
    }

    // 50% band (inner)
    if (show50Interval) {
      traces.push(
        {
          x: series.dates,
          y: series.lower50,
          type: 'scatter',
          mode: 'lines',
          line: { width: 0 },
          hoverinfo: 'skip',
          showlegend: false,
        },
        {
          x: series.dates,
          y: series.upper50,
          type: 'scatter',
          mode: 'lines',
          fill: 'tonexty',
          fillcolor: innerBandColor,
          line: { width: 0 },
          name: `${model} 50% interval`,
          hoverinfo: 'skip',
        },
      );
    }

    // Median line
    traces.push({
      x: series.dates,
      y: series.median,
      customdata: customData,
      type: 'scatter',
      mode: 'lines+markers',
      line: { color, width: 2 },
      marker: { size: 5, color },
      name: `${model} median`,
      hovertemplate:
        `Date: %{x|%B %d, %Y}<br>` +
        `Model: ${model}<br>` +
        `50% interval: %{customdata[0]:.0f} - %{customdata[1]:.0f}<br>` +
        `95% interval: %{customdata[2]:.0f} - %{customdata[3]:.0f}<br>` +
        `Median: %{y:.0f}<br>` +
        `<extra></extra>`,
    });
  });

  return traces;
}

