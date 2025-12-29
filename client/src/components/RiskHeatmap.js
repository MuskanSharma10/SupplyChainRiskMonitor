import React, { useRef, useEffect, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import "./RiskHeatmap.css";

// Set Mapbox access token (should be in environment variable)
const MAPBOX_TOKEN =
  process.env.REACT_APP_MAPBOX_TOKEN ||
  "pk.eyJ1IjoibWFwYm94IiwiYSI6ImNpejY4NXVycTA2emYycXBndHRqcmZ3N3gifQ.rJcFIG214AriISLbB6B5aw";

const RiskHeatmap = ({ shipments }) => {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    // Initialize map only once
    if (map.current) return;

    // Set Mapbox access token
    mapboxgl.accessToken = MAPBOX_TOKEN;

    // Initialize map
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/dark-v10",
      center: [0, 20],
      zoom: 2,
      minZoom: 1,
      maxZoom: 10,
    });

    map.current.on("load", () => {
      map.current.resize();
      setMapLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    // Remove existing sources and layers
    const existingLayers = ["risk-heatmap", "risk-points", "risk-labels"];
    const existingSources = ["risk-data"];

    existingLayers.forEach((layerId) => {
      if (map.current.getLayer(layerId)) {
        map.current.removeLayer(layerId);
      }
    });

    existingSources.forEach((sourceId) => {
      if (map.current.getSource(sourceId)) {
        map.current.removeSource(sourceId);
      }
    });

    if (shipments.length === 0) return;

    // Prepare GeoJSON data for heatmap
    const features = shipments
      .filter((s) => s.origin && s.destination && s.riskScore !== undefined)
      .map((shipment) => {
        const riskScore = shipment.riskScore || 0;

        // Create features for origin and destination
        return [
          {
            type: "Feature",
            geometry: {
              type: "Point",
              coordinates: [
                shipment.origin.longitude,
                shipment.origin.latitude,
              ],
            },
            properties: {
              riskScore: riskScore,
              riskLevel: shipment.riskLevel || "Low",
              supplier: shipment.supplierName,
              type: "origin",
            },
          },
          {
            type: "Feature",
            geometry: {
              type: "Point",
              coordinates: [
                shipment.destination.longitude,
                shipment.destination.latitude,
              ],
            },
            properties: {
              riskScore: riskScore,
              riskLevel: shipment.riskLevel || "Low",
              supplier: shipment.supplierName,
              type: "destination",
            },
          },
        ];
      })
      .flat();

    if (features.length === 0) return;

    // Add source
    map.current.addSource("risk-data", {
      type: "geojson",
      data: {
        type: "FeatureCollection",
        features: features,
      },
    });

    // Add heatmap layer
    map.current.addLayer({
      id: "risk-heatmap",
      type: "heatmap",
      source: "risk-data",
      maxzoom: 9,
      paint: {
        "heatmap-weight": [
          "interpolate",
          ["linear"],
          ["get", "riskScore"],
          0,
          0,
          50,
          0.5,
          100,
          1,
        ],
        "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 0, 1, 9, 3],
        "heatmap-color": [
          "interpolate",
          ["linear"],
          ["heatmap-density"],
          0,
          "rgba(76, 175, 80, 0)", // Green (Low risk)
          0.2,
          "rgba(76, 175, 80, 0.6)", // Green
          0.4,
          "rgba(255, 193, 7, 0.6)", // Yellow (Medium risk)
          0.6,
          "rgba(255, 152, 0, 0.8)", // Orange
          0.8,
          "rgba(244, 67, 54, 0.8)", // Red (High risk)
          1,
          "rgba(211, 47, 47, 1)", // Dark Red
        ],
        "heatmap-radius": [
          "interpolate",
          ["linear"],
          ["zoom"],
          0,
          20,
          5,
          30,
          9,
          50,
        ],
        "heatmap-opacity": ["interpolate", ["linear"], ["zoom"], 0, 0.8, 9, 1],
      },
    });

    // Add circle layer for points
    map.current.addLayer({
      id: "risk-points",
      type: "circle",
      source: "risk-data",
      minzoom: 5,
      paint: {
        "circle-radius": [
          "interpolate",
          ["linear"],
          ["get", "riskScore"],
          0,
          5,
          50,
          8,
          100,
          12,
        ],
        "circle-color": [
          "interpolate",
          ["linear"],
          ["get", "riskScore"],
          0,
          "#4caf50", // Green
          50,
          "#ff9800", // Orange
          100,
          "#f44336", // Red
        ],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#fff",
        "circle-opacity": 0.8,
      },
    });

    // Add labels
    map.current.addLayer({
      id: "risk-labels",
      type: "symbol",
      source: "risk-data",
      minzoom: 6,
      layout: {
        "text-field": ["get", "riskScore"],
        "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"],
        "text-offset": [0, 1.25],
        "text-anchor": "top",
        "text-size": 12,
      },
      paint: {
        "text-color": "#fff",
        "text-halo-color": "#000",
        "text-halo-width": 2,
      },
    });

    // Add click handler for points
    map.current.on("click", "risk-points", (e) => {
      const coordinates = e.features[0].geometry.coordinates.slice();
      const props = e.features[0].properties;

      // Create popup
      new mapboxgl.Popup()
        .setLngLat(coordinates)
        .setHTML(
          `
          <div class="map-popup">
            <strong>${props.supplier}</strong><br/>
            Type: ${props.type}<br/>
            Risk Score: ${props.riskScore}/100<br/>
            Risk Level: ${props.riskLevel}
          </div>
        `
        )
        .addTo(map.current);
    });

    // Change cursor on hover
    map.current.on("mouseenter", "risk-points", () => {
      map.current.getCanvas().style.cursor = "pointer";
    });

    map.current.on("mouseleave", "risk-points", () => {
      map.current.getCanvas().style.cursor = "";
    });
  }, [shipments, mapLoaded]);

  return (
    <div className="risk-heatmap-container">
      <h2>Risk Heatmap</h2>
      <div className="map-legend">
        <div className="legend-item">
          <span
            className="legend-color"
            style={{ backgroundColor: "#4caf50" }}
          ></span>
          <span>Low Risk (0-35)</span>
        </div>
        <div className="legend-item">
          <span
            className="legend-color"
            style={{ backgroundColor: "#ff9800" }}
          ></span>
          <span>Medium Risk (35-70)</span>
        </div>
        <div className="legend-item">
          <span
            className="legend-color"
            style={{ backgroundColor: "#f44336" }}
          ></span>
          <span>High Risk (70-100)</span>
        </div>
      </div>
      <div ref={mapContainer} className="map-container" />
      {!MAPBOX_TOKEN || MAPBOX_TOKEN.includes("mapbox") ? (
        <div className="map-warning">
          ⚠️ Please set REACT_APP_MAPBOX_TOKEN in your .env file for full map
          functionality
        </div>
      ) : null}
    </div>
  );
};

export default RiskHeatmap;
