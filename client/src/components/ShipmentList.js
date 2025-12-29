import React from 'react';
import './ShipmentList.css';
import axios from 'axios';

const ShipmentList = ({ 
  shipments, 
  loading, 
  error, 
  onRefresh, 
  onShipmentDeleted,
  onRiskAnalyzed,
  apiBaseUrl 
}) => {
  const handleAnalyzeRisk = async (shipmentId) => {
    try {
      const response = await axios.post(`${apiBaseUrl}/risk/analyze/${shipmentId}`);
      
      if (response.data.success) {
        onRiskAnalyzed(response.data.data);
        alert('Risk analysis completed!');
      } else {
        alert('Failed to analyze risk: ' + (response.data.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error analyzing risk:', err);
      alert('Error: ' + (err.response?.data?.error || err.message || 'Failed to analyze risk'));
    }
  };

  const handleDelete = async (shipmentId) => {
    if (!window.confirm('Are you sure you want to delete this shipment?')) {
      return;
    }

    try {
      const response = await axios.delete(`${apiBaseUrl}/shipments/${shipmentId}`);
      
      if (response.data.success) {
        onShipmentDeleted(shipmentId);
      } else {
        alert('Failed to delete shipment: ' + (response.data.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error deleting shipment:', err);
      alert('Error: ' + (err.response?.data?.error || err.message || 'Failed to delete shipment'));
    }
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'Low':
        return '#4caf50';
      case 'Medium':
        return '#ff9800';
      case 'High':
        return '#f44336';
      default:
        return '#9e9e9e';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="shipment-list-container">
        <div className="loading">Loading shipments...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="shipment-list-container">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={onRefresh} className="btn-refresh">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="shipment-list-container">
      <div className="list-header">
        <h2>Shipments ({shipments.length})</h2>
        <button onClick={onRefresh} className="btn-refresh">Refresh</button>
      </div>

      {shipments.length === 0 ? (
        <div className="empty-state">
          <p>No shipments yet. Add a new shipment to get started!</p>
        </div>
      ) : (
        <div className="shipment-list">
          {shipments.map((shipment) => (
            <div key={shipment._id} className="shipment-card">
              <div className="shipment-header">
                <h3>{shipment.supplierName}</h3>
                <span 
                  className="risk-badge"
                  style={{ backgroundColor: getRiskColor(shipment.riskLevel) }}
                >
                  {shipment.riskLevel || 'Not Analyzed'}
                </span>
              </div>

              <div className="shipment-details">
                <div className="detail-item">
                  <strong>Origin:</strong> {shipment.origin.name || `${shipment.origin.latitude}, ${shipment.origin.longitude}`}
                </div>
                <div className="detail-item">
                  <strong>Destination:</strong> {shipment.destination.name || `${shipment.destination.latitude}, ${shipment.destination.longitude}`}
                </div>
                <div className="detail-item">
                  <strong>Date:</strong> {formatDate(shipment.shipmentDate)}
                </div>
                <div className="detail-item">
                  <strong>Type:</strong> {shipment.shipmentType}
                </div>
                
                {shipment.riskScore !== undefined && shipment.riskScore > 0 && (
                  <>
                    <div className="detail-item">
                      <strong>Risk Score:</strong> {shipment.riskScore}/100
                    </div>
                    <div className="detail-item">
                      <strong>Predicted Delay:</strong> {shipment.predictedDelay} days
                    </div>
                  </>
                )}
              </div>

              <div className="shipment-actions">
                <button
                  onClick={() => handleAnalyzeRisk(shipment._id)}
                  className="btn-analyze"
                >
                  {shipment.riskScore > 0 ? 'Re-analyze Risk' : 'Analyze Risk'}
                </button>
                <button
                  onClick={() => handleDelete(shipment._id)}
                  className="btn-delete"
                >
                  Delete
                </button>
              </div>

              {shipment.aiAnalysis && (
                <div className="ai-analysis">
                  <strong>AI Analysis:</strong>
                  <p>{shipment.aiAnalysis}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ShipmentList;

