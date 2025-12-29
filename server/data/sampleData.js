/**
 * Sample Shipment Data
 * Use this to seed your database with test data
 */

const sampleShipments = [
  {
    supplierName: 'ABC Logistics',
    origin: {
      latitude: 31.2304,
      longitude: 121.4737,
      name: 'Shanghai Port, China'
    },
    destination: {
      latitude: 34.0522,
      longitude: -118.2437,
      name: 'Los Angeles Port, USA'
    },
    shipmentDate: new Date('2024-03-15'),
    shipmentType: 'Sea',
    riskScore: 0,
    riskLevel: 'Low',
    predictedDelay: 0
  },
  {
    supplierName: 'Global Shipping Co.',
    origin: {
      latitude: 51.5074,
      longitude: -0.1278,
      name: 'London, UK'
    },
    destination: {
      latitude: 40.7128,
      longitude: -74.0060,
      name: 'New York Port, USA'
    },
    shipmentDate: new Date('2024-03-20'),
    shipmentType: 'Air',
    riskScore: 0,
    riskLevel: 'Low',
    predictedDelay: 0
  },
  {
    supplierName: 'Pacific Freight',
    origin: {
      latitude: 35.6762,
      longitude: 139.6503,
      name: 'Tokyo Port, Japan'
    },
    destination: {
      latitude: 37.7749,
      longitude: -122.4194,
      name: 'San Francisco Port, USA'
    },
    shipmentDate: new Date('2024-03-25'),
    shipmentType: 'Sea',
    riskScore: 0,
    riskLevel: 'Low',
    predictedDelay: 0
  },
  {
    supplierName: 'European Logistics',
    origin: {
      latitude: 52.5200,
      longitude: 13.4050,
      name: 'Hamburg Port, Germany'
    },
    destination: {
      latitude: 25.2048,
      longitude: 55.2708,
      name: 'Dubai Port, UAE'
    },
    shipmentDate: new Date('2024-04-01'),
    shipmentType: 'Sea',
    riskScore: 0,
    riskLevel: 'Low',
    predictedDelay: 0
  },
  {
    supplierName: 'Asia-Pacific Express',
    origin: {
      latitude: 1.3521,
      longitude: 103.8198,
      name: 'Singapore Port'
    },
    destination: {
      latitude: -33.8688,
      longitude: 151.2093,
      name: 'Sydney Port, Australia'
    },
    shipmentDate: new Date('2024-04-05'),
    shipmentType: 'Sea',
    riskScore: 0,
    riskLevel: 'Low',
    predictedDelay: 0
  }
];

module.exports = sampleShipments;

