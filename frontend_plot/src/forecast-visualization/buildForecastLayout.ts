import type { ModelSeries, StateSeries } from './types';

// -- Public interface --

export type BuildLayoutParams = {
  chartTitle: string;
  latestStateSeries: StateSeries | null;
  historicalStateSeries: StateSeries | null;
  modelSeriesByName: Record<string, ModelSeries>;
};

// -- Build the Plotly layout for the forecast chart. --
export function buildForecastLayout({
  chartTitle,
  latestStateSeries,
  historicalStateSeries,
  modelSeriesByName,
}: BuildLayoutParams): Partial<Plotly.Layout> {
  const latestDates = latestStateSeries?.dates ?? [];
  const historicalDates = historicalStateSeries?.dates ?? [];
  const modelDates = Object.values(modelSeriesByName).flatMap((s) => s.dates);

  const allDates = [...latestDates, ...historicalDates, ...modelDates];
  const parsedDates = allDates
    .map((d) => new Date(d))
    .filter((d) => !Number.isNaN(d.getTime()));

  let xRange: [string, string] | undefined;
  if (parsedDates.length > 0) {
    const minTime = Math.min(...parsedDates.map((d) => d.getTime()));
    const maxTime = Math.max(...parsedDates.map((d) => d.getTime()));
    const minDate = new Date(minTime - 7 * 24 * 60 * 60 * 1000) 
      .toISOString()
      .split('T')[0];
    const maxDate = new Date(maxTime + 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split('T')[0];
    xRange = [minDate, maxDate];
  }

  return {
    title: {
      text: chartTitle,
      y: 0.95,
    },
    width: 1200,
    hovermode: 'closest',
    xaxis: {
      title: { text: 'Date', standoff: 10 },
      type: 'date',
      range: xRange,
      tick0: xRange?.[0] || '2025-04-10',
      dtick: 7 * 24 * 60 * 60 * 1000,
      automargin: true,
    },
    yaxis: {
      title: { text: 'Value', standoff: 10 },
      rangemode: 'tozero',
      showspikes: true,
      spikemode: 'across',
      spikecolor: '#999',
      spikethickness: 1,
      automargin: true,
    },
    showlegend: false,
    margin: { t: 100, r: 40, b: 80, l: 80 },
  };
}

// -- Build the Plotly config for the forecast chart. --
export function buildForecastConfig(): Partial<Plotly.Config> {
  return {
    responsive: true,
    displaylogo: false,
    scrollZoom: true,
    displayModeBar: true,
  };
}

