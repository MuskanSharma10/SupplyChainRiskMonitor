/**
 * Risk Analysis Routes
 * Handles AI-powered risk analysis for shipments
 */

const express = require('express');
const router = express.Router();
const Shipment = require('../models/Shipment');
const { analyzeShipmentRisk } = require('../services/openaiService');

/**
 * POST /api/risk/analyze/:id
 * Analyze risk for a specific shipment using AI
 */
router.post('/analyze/:id', async (req, res) => {
  try {
    // Find the shipment
    const shipment = await Shipment.findById(req.params.id);
    
    if (!shipment) {
      return res.status(404).json({
        success: false,
        error: 'Shipment not found'
      });
    }

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        success: false,
        error: 'OpenAI API key not configured',
        message: 'Please set OPENAI_API_KEY in your environment variables'
      });
    }

    // Perform AI risk analysis
    const analysisResult = await analyzeShipmentRisk({
      supplierName: shipment.supplierName,
      origin: shipment.origin,
      destination: shipment.destination,
      shipmentDate: shipment.shipmentDate,
      shipmentType: shipment.shipmentType
    });

    // Update shipment with analysis results
    shipment.riskScore = analysisResult.riskScore;
    shipment.riskLevel = analysisResult.riskLevel;
    shipment.predictedDelay = analysisResult.predictedDelay;
    shipment.aiAnalysis = analysisResult.aiAnalysis;
    shipment.updatedAt = Date.now();

    // Save updated shipment
    const updatedShipment = await shipment.save();

    res.json({
      success: true,
      message: 'Risk analysis completed',
      data: updatedShipment
    });
  } catch (error) {
    console.error('Error analyzing risk:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze risk',
      message: error.message
    });
  }
});

/**
 * POST /api/risk/analyze
 * Analyze risk for a new shipment (without saving)
 */
router.post('/analyze', async (req, res) => {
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
        error: 'Missing required fields'
      });
    }

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        success: false,
        error: 'OpenAI API key not configured'
      });
    }

    // Perform AI risk analysis
    const analysisResult = await analyzeShipmentRisk({
      supplierName,
      origin,
      destination,
      shipmentDate,
      shipmentType: shipmentType || 'Sea'
    });

    res.json({
      success: true,
      message: 'Risk analysis completed',
      data: analysisResult
    });
  } catch (error) {
    console.error('Error analyzing risk:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze risk',
      message: error.message
    });
  }
});

module.exports = router;

