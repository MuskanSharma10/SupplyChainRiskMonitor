import React, { useState } from 'react';
import './ShipmentForm.css';
import axios from 'axios';

const ShipmentForm = ({ onShipmentAdded, apiBaseUrl }) => {
  const [formData, setFormData] = useState({
    supplierName: '',
    originLat: '',
    originLon: '',
    originName: '',
    destinationLat: '',
    destinationLon: '',
    destinationName: '',
    shipmentDate: '',
    shipmentType: 'Sea'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Validate coordinates
      const originLat = parseFloat(formData.originLat);
      const originLon = parseFloat(formData.originLon);
      const destLat = parseFloat(formData.destinationLat);
      const destLon = parseFloat(formData.destinationLon);

      if (isNaN(originLat) || isNaN(originLon) || isNaN(destLat) || isNaN(destLon)) {
        throw new Error('Please enter valid coordinates');
      }

      if (originLat < -90 || originLat > 90 || destLat < -90 || destLat > 90) {
        throw new Error('Latitude must be between -90 and 90');
      }

      if (originLon < -180 || originLon > 180 || destLon < -180 || destLon > 180) {
        throw new Error('Longitude must be between -180 and 180');
      }

      // Prepare shipment data
      const shipmentData = {
        supplierName: formData.supplierName,
        origin: {
          latitude: originLat,
          longitude: originLon,
          name: formData.originName || undefined
        },
        destination: {
          latitude: destLat,
          longitude: destLon,
          name: formData.destinationName || undefined
        },
        shipmentDate: formData.shipmentDate,
        shipmentType: formData.shipmentType
      };

      // Send to backend
      const response = await axios.post(`${apiBaseUrl}/shipments`, shipmentData);
      
      if (response.data.success) {
        setSuccess('Shipment added successfully!');
        onShipmentAdded(response.data.data);
        
        // Reset form
        setFormData({
          supplierName: '',
          originLat: '',
          originLon: '',
          originName: '',
          destinationLat: '',
          destinationLon: '',
          destinationName: '',
          shipmentDate: '',
          shipmentType: 'Sea'
        });

        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(null), 3000);
      } else {
        throw new Error(response.data.error || 'Failed to add shipment');
      }
    } catch (err) {
      console.error('Error adding shipment:', err);
      setError(err.response?.data?.error || err.message || 'Failed to add shipment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="shipment-form-container">
      <h2>Add New Shipment</h2>
      
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} className="shipment-form">
        <div className="form-group">
          <label htmlFor="supplierName">Supplier Name *</label>
          <input
            type="text"
            id="supplierName"
            name="supplierName"
            value={formData.supplierName}
            onChange={handleChange}
            required
            placeholder="e.g., ABC Logistics"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="originName">Origin Location Name</label>
            <input
              type="text"
              id="originName"
              name="originName"
              value={formData.originName}
              onChange={handleChange}
              placeholder="e.g., Shanghai Port"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="originLat">Origin Latitude *</label>
            <input
              type="number"
              id="originLat"
              name="originLat"
              value={formData.originLat}
              onChange={handleChange}
              required
              step="any"
              min="-90"
              max="90"
              placeholder="e.g., 31.2304"
            />
          </div>
          <div className="form-group">
            <label htmlFor="originLon">Origin Longitude *</label>
            <input
              type="number"
              id="originLon"
              name="originLon"
              value={formData.originLon}
              onChange={handleChange}
              required
              step="any"
              min="-180"
              max="180"
              placeholder="e.g., 121.4737"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="destinationName">Destination Location Name</label>
            <input
              type="text"
              id="destinationName"
              name="destinationName"
              value={formData.destinationName}
              onChange={handleChange}
              placeholder="e.g., Los Angeles Port"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="destinationLat">Destination Latitude *</label>
            <input
              type="number"
              id="destinationLat"
              name="destinationLat"
              value={formData.destinationLat}
              onChange={handleChange}
              required
              step="any"
              min="-90"
              max="90"
              placeholder="e.g., 34.0522"
            />
          </div>
          <div className="form-group">
            <label htmlFor="destinationLon">Destination Longitude *</label>
            <input
              type="number"
              id="destinationLon"
              name="destinationLon"
              value={formData.destinationLon}
              onChange={handleChange}
              required
              step="any"
              min="-180"
              max="180"
              placeholder="e.g., -118.2437"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="shipmentDate">Shipment Date *</label>
            <input
              type="date"
              id="shipmentDate"
              name="shipmentDate"
              value={formData.shipmentDate}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="shipmentType">Shipment Type *</label>
            <select
              id="shipmentType"
              name="shipmentType"
              value={formData.shipmentType}
              onChange={handleChange}
              required
            >
              <option value="Air">Air</option>
              <option value="Sea">Sea</option>
              <option value="Land">Land</option>
              <option value="Rail">Rail</option>
            </select>
          </div>
        </div>

        <button type="submit" className="btn-submit" disabled={loading}>
          {loading ? 'Adding...' : 'Add Shipment'}
        </button>
      </form>
    </div>
  );
};

export default ShipmentForm;

