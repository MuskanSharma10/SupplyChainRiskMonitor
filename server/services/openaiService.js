/**
 * OpenAI Service
 * Handles AI-powered risk analysis for shipments
 */

const OpenAI = require('openai');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Analyze shipment risk using OpenAI
 * @param {Object} shipmentData - Shipment information
 * @returns {Promise<Object>} Risk analysis results
 */
async function analyzeShipmentRisk(shipmentData) {
  try {
    const { supplierName, origin, destination, shipmentDate, shipmentType } = shipmentData;

    // Format the date for the prompt
    const dateStr = new Date(shipmentDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    // Construct the prompt for OpenAI
    const prompt = `You are a supply chain risk analyst. Analyze the following shipment and provide a comprehensive risk assessment.

Shipment Details:
- Supplier: ${supplierName}
- Origin: ${origin.name || `Lat: ${origin.latitude}, Lon: ${origin.longitude}`}
- Destination: ${destination.name || `Lat: ${destination.latitude}, Lon: ${destination.longitude}`}
- Shipment Date: ${dateStr}
- Shipment Type: ${shipmentType}

Please analyze and provide:
1. Weather risks (storms, hurricanes, extreme temperatures)
2. Geo-political risks (conflicts, sanctions, border issues)
3. Logistics disruption probability (port congestion, infrastructure issues)
4. Overall risk score (0-100, where 0 is no risk and 100 is extreme risk)
5. Risk category (Low, Medium, or High)
6. Predicted delay in days (0-30 days)

Respond in the following JSON format:
{
  "riskScore": <number 0-100>,
  "riskCategory": "<Low|Medium|High>",
  "predictedDelay": <number 0-30>,
  "analysis": "<detailed explanation of risks>",
  "weatherRisks": "<weather-related risks>",
  "geopoliticalRisks": "<geo-political risks>",
  "logisticsRisks": "<logistics disruption risks>"
}`;

    // Call OpenAI API
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: "You are an expert supply chain risk analyst. Always respond with valid JSON format."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    });

    // Extract the response
    const responseText = completion.choices[0].message.content.trim();

    // Parse JSON response (handle cases where response might have markdown code blocks)
    let analysisData;
    try {
      // Remove markdown code blocks if present
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysisData = JSON.parse(jsonMatch[0]);
      } else {
        analysisData = JSON.parse(responseText);
      }
    } catch (parseError) {
      console.error('Error parsing OpenAI response:', parseError);
      // Fallback response if JSON parsing fails
      analysisData = {
        riskScore: 50,
        riskCategory: 'Medium',
        predictedDelay: 5,
        analysis: responseText,
        weatherRisks: 'Unable to parse',
        geopoliticalRisks: 'Unable to parse',
        logisticsRisks: 'Unable to parse'
      };
    }

    // Ensure values are within expected ranges
    const riskScore = Math.max(0, Math.min(100, parseInt(analysisData.riskScore) || 50));
    const predictedDelay = Math.max(0, Math.min(30, parseInt(analysisData.predictedDelay) || 0));
    
    // Normalize risk category
    let riskCategory = analysisData.riskCategory || 'Medium';
    if (!['Low', 'Medium', 'High'].includes(riskCategory)) {
      if (riskScore < 35) riskCategory = 'Low';
      else if (riskScore < 70) riskCategory = 'Medium';
      else riskCategory = 'High';
    }

    // Format the full analysis text
    const fullAnalysis = `Weather Risks: ${analysisData.weatherRisks || 'N/A'}\n\n` +
                        `Geo-political Risks: ${analysisData.geopoliticalRisks || 'N/A'}\n\n` +
                        `Logistics Risks: ${analysisData.logisticsRisks || 'N/A'}\n\n` +
                        `Overall Analysis: ${analysisData.analysis || 'N/A'}`;

    return {
      riskScore,
      riskLevel: riskCategory,
      predictedDelay,
      aiAnalysis: fullAnalysis
    };

  } catch (error) {
    console.error('OpenAI API Error:', error);
    
    // Return default values if API call fails
    return {
      riskScore: 50,
      riskLevel: 'Medium',
      predictedDelay: 5,
      aiAnalysis: `Error analyzing risk: ${error.message}. Using default risk assessment.`
    };
  }
}

module.exports = {
  analyzeShipmentRisk
};

