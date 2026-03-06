import React from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { IconButton } from '../components/Button';
import type { Location } from './types';

// -- Props --

type ForecastControlsProps = {
  states: Location[];
  selectedState: string;
  onStateChange: (state: string) => void;
  models: string[];
  selectedModels: string[];
  onModelsChange: (models: string[]) => void;
  currentHistoricalDate: string | null;
  canShiftLeft: boolean;
  canShiftRight: boolean;
  onPrevDate: () => void;
  onNextDate: () => void;
  show50Interval: boolean;
  show95Interval: boolean;
  onToggle50Interval: () => void;
  onToggle95Interval: () => void;
};

// -- Component --

const ForecastControls: React.FC<ForecastControlsProps> = ({
  states,
  selectedState,
  onStateChange,
  models,
  selectedModels,
  onModelsChange,
  currentHistoricalDate,
  canShiftLeft,
  canShiftRight,
  onPrevDate,
  onNextDate,
  show50Interval,
  show95Interval,
  onToggle50Interval,
  onToggle95Interval,
}) => {
  return (
    <>
      {/* Select State */}
      <div>
        <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>Select State:</div>
        <select
          value={selectedState}
          onChange={(state) => onStateChange(state.target.value)}
          style={{ width: '100%' }}
        >
          {states.map((state) => (
            <option key={state.value} value={state.value}>
              {state.text}
            </option>
          ))}
        </select>
      </div>

      {/* Historical Date */}
      <div>
        <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>Historical Date:</div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <IconButton
            Icon={ChevronLeftIcon}
            altText="Previous date"
            onClick={onPrevDate}
            disabled={!canShiftLeft}
          />
          <span style={{ margin: '0 8px' }}>
            {currentHistoricalDate || 'Latest'}
          </span>
          <IconButton
            Icon={ChevronRightIcon}
            altText="Next date"
            onClick={onNextDate}
            disabled={!canShiftRight}
          />
        </div>
      </div>

      {/* Select Models */}
      <div>
        <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>Select Models:</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {models.map((model) => (
            <label key={model}>
              <input
                type="checkbox"
                checked={selectedModels.includes(model)}
                onChange={(e) => {
                  onModelsChange(
                    e.target.checked
                      ? [...selectedModels, model]
                      : selectedModels.filter((m) => m !== model),
                  );
                }}
              />
              {' '}{model}
            </label>
          ))}
        </div>
      </div>

      {/* Interval Visibility Toggles */}
      <div>
        <div style={{ fontWeight: 'bold', marginBottom: '6px' }}>Intervals:</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <IntervalToggle label="50%" checked={show50Interval} onToggle={onToggle50Interval} />
          <IntervalToggle label="95%" checked={show95Interval} onToggle={onToggle95Interval} />
        </div>
      </div>
    </>
  );
};

// -- Toggle component for interval switches --

const IntervalToggle: React.FC<{
  label: string;
  checked: boolean;
  onToggle: () => void;
}> = ({ label, checked, onToggle }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
    <span style={{ fontSize: '13px' }}>{label}:</span>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      style={{
        position: 'relative',
        width: '40px',
        height: '22px',
        borderRadius: '11px',
        border: 'none',
        cursor: 'pointer',
        background: checked ? '#3b82f6' : '#d1d5db',
        transition: 'background 0.2s',
        padding: 0,
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: '2px',
          left: checked ? '20px' : '2px',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          background: '#fff',
          transition: 'left 0.2s',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
        }}
      />
    </button>
  </div>
);

export default ForecastControls;

