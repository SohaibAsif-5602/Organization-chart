import { useState, useEffect } from 'react';
import './App.css';
import Chart from './components/Reactflowchart.jsx';
import Header from './components/Header.jsx';
import { ReactFlowProvider } from '@xyflow/react';
import { useNavigate } from 'react-router-dom';
import API_BASE_URL from './services/api.js';

function App() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('');
  const [branches, setBranches] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/metadata/branches`)
      .then((r) => r.json())
      .then((data) => setBranches(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  return (
    <ReactFlowProvider>
      <div className="app-layout">
        <Header title="National Assembly Organization Chart">
          <select
            className="page-header__select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">All Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.name}>{b.name}</option>
            ))}
          </select>
          <button
            className="page-header__btn"
            onClick={() => navigate('/admin')}
          >
            Admin Panel
          </button>
        </Header>
        <main className="app-main">
          <Chart filter={filter} />
        </main>
      </div>
    </ReactFlowProvider>
  );
}

export default App;


