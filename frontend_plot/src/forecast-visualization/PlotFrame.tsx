import React from 'react';
import Plot from 'react-plotly.js';

type PlotFrameProps = {
  data: Plotly.Data[];
  layout: Partial<Plotly.Layout>;
  config?: Partial<Plotly.Config>;
  children?: React.ReactNode;
  containerStyle?: React.CSSProperties;
  plotStyle?: React.CSSProperties;
};

const PlotFrame: React.FC<PlotFrameProps> = ({
  data,
  layout,
  config,
  children,
  containerStyle,
  plotStyle,
}) => {
  return (
    <div
      style={{
        width: '100%',
        margin: '0 auto',
        position: 'relative',
        display: 'flex',
        flexDirection: 'row',
        gap: '20px',
        ...containerStyle,
      }}
    >
      {children && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            minWidth: '200px',
            paddingTop: '10px',
          }}
        >
          {children}
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <Plot
          data={data}
          layout={layout}
          config={config}
          style={{
            width: '100%',
            height: '500px',
            minWidth: '1000px',
            ...plotStyle,
          }}
        />
      </div>
    </div>
  );
};

export default PlotFrame;


