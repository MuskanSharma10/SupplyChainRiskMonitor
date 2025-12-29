import React, { useState, useEffect } from 'react';
import './App.css';
import ShipmentForm from './components/ShipmentForm';
import ShipmentList from './components/ShipmentList';
import RiskHeatmap from './components/RiskHeatmap';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function App() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all shipments on component mount
  useEffect(() => {
    fetchShipments();
  }, []);

  const fetchShipments = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/shipments`);
      const data = await response.json();
      
      if (data.success) {
        setShipments(data.data);
      } else {
        setError(data.error || 'Failed to fetch shipments');
      }
    } catch (err) {
      console.error('Error fetching shipments:', err);
      setError('Failed to connect to server. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleShipmentAdded = (newShipment) => {
    // Add the new shipment to the list
    setShipments(prev => [newShipment, ...prev]);
  };

  const handleShipmentDeleted = (deletedId) => {
    // Remove the deleted shipment from the list
    setShipments(prev => prev.filter(s => s._id !== deletedId));
  };

  const handleRiskAnalyzed = (updatedShipment) => {
    // Update the shipment in the list with new risk analysis
    setShipments(prev => 
      prev.map(s => s._id === updatedShipment._id ? updatedShipment : s)
    );
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>🚢 AI-Driven Supply Chain Risk Monitor</h1>
        <p>Monitor and analyze supply chain risks using AI-powered insights</p>
      </header>

      <main className="app-main">
        <div className="dashboard-container">
          {/* Left Column: Form and List */}
          <div className="dashboard-left">
            <ShipmentForm 
              onShipmentAdded={handleShipmentAdded}
              apiBaseUrl={API_BASE_URL}
            />
            
            <ShipmentList 
              shipments={shipments}
              loading={loading}
              error={error}
              onRefresh={fetchShipments}
              onShipmentDeleted={handleShipmentDeleted}
              onRiskAnalyzed={handleRiskAnalyzed}
              apiBaseUrl={API_BASE_URL}
            />
          </div>

          {/* Right Column: Map */}
          <div className="dashboard-right">
            <RiskHeatmap shipments={shipments} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

