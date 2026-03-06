import './App.css'
import ForecastChart from './forecast-visualization/FinalForecastChart';

function App() {

  return (
    <>
      <div>
        <h1>Forecast Chart</h1>
      </div>
      <div style={{ marginTop: '60px' }}>
        <ForecastChart />
      </div>
    </>
  )
}

export default App
