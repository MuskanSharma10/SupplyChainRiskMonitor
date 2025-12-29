/**
 * Shipment Model
 * Defines the schema for shipment documents in MongoDB
 */

const mongoose = require('mongoose');

const shipmentSchema = new mongoose.Schema({
  supplierName: {
    type: String,
    required: [true, 'Supplier name is required'],
    trim: true
  },
  origin: {
    latitude: {
      type: Number,
      required: [true, 'Origin latitude is required'],
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      required: [true, 'Origin longitude is required'],
      min: -180,
      max: 180
    },
    name: {
      type: String,
      trim: true
    }
  },
  destination: {
    latitude: {
      type: Number,
      required: [true, 'Destination latitude is required'],
      min: -90,
      max: 90
    },
    longitude: {
      type: Number,
      required: [true, 'Destination longitude is required'],
      min: -180,
      max: 180
    },
    name: {
      type: String,
      trim: true
    }
  },
  shipmentDate: {
    type: Date,
    required: [true, 'Shipment date is required']
  },
  shipmentType: {
    type: String,
    required: [true, 'Shipment type is required'],
    enum: ['Air', 'Sea', 'Land', 'Rail'],
    default: 'Sea'
  },
  riskScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  riskLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Low'
  },
  predictedDelay: {
    type: Number,
    min: 0,
    default: 0
  },
  aiAnalysis: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field before saving
shipmentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to calculate risk level based on risk score
shipmentSchema.methods.calculateRiskLevel = function() {
  if (this.riskScore < 35) {
    this.riskLevel = 'Low';
  } else if (this.riskScore < 70) {
    this.riskLevel = 'Medium';
  } else {
    this.riskLevel = 'High';
  }
};

module.exports = mongoose.model('Shipment', shipmentSchema);

