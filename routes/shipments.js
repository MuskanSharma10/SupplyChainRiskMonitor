/**
 * Shipment Routes
 * Handles CRUD operations for shipments
 */

const express = require('express');
const router = express.Router();
const Shipment = require('../models/Shipment');

/**
 * GET /api/shipments
 * Fetch all shipments
 */
router.get('/', async (req, res) => {
  try {
    const shipments = await Shipment.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      count: shipments.length,
      data: shipments
    });
  } catch (error) {
    console.error('Error fetching shipments:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch shipments',
      message: error.message
    });
  }
});

/**
 * GET /api/shipments/:id
 * Fetch a single shipment by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const shipment = await Shipment.findById(req.params.id);
    
    if (!shipment) {
      return res.status(404).json({
        success: false,
        error: 'Shipment not found'
      });
    }

    res.json({
      success: true,
      data: shipment
    });
  } catch (error) {
    console.error('Error fetching shipment:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch shipment',
      message: error.message
    });
  }
});

/**
 * POST /api/shipments
 * Create a new shipment
 */
router.post('/', async (req, res) => {
  try {
    const {
      supplierName,
      origin,
      destination,
      shipmentDate,
      shipmentType
    } = req.body;

    // Validate required fields
    if (!supplierName || !origin || !destination || !shipmentDate) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        required: ['supplierName', 'origin', 'destination', 'shipmentDate']
      });
    }

    // Validate coordinates
    if (!origin.latitude || !origin.longitude || !destination.latitude || !destination.longitude) {
      return res.status(400).json({
        success: false,
        error: 'Origin and destination must have latitude and longitude'
      });
    }

    // Create new shipment
    const shipment = new Shipment({
      supplierName,
      origin,
      destination,
      shipmentDate,
      shipmentType: shipmentType || 'Sea'
    });

    // Save to database
    const savedShipment = await shipment.save();

    res.status(201).json({
      success: true,
      message: 'Shipment created successfully',
      data: savedShipment
    });
  } catch (error) {
    console.error('Error creating shipment:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create shipment',
      message: error.message
    });
  }
});

/**
 * DELETE /api/shipments/:id
 * Delete a shipment
 */
router.delete('/:id', async (req, res) => {
  try {
    const shipment = await Shipment.findByIdAndDelete(req.params.id);
    
    if (!shipment) {
      return res.status(404).json({
        success: false,
        error: 'Shipment not found'
      });
    }

    res.json({
      success: true,
      message: 'Shipment deleted successfully',
      data: shipment
    });
  } catch (error) {
    console.error('Error deleting shipment:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete shipment',
      message: error.message
    });
  }
});

module.exports = router;

