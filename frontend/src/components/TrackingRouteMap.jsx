import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MAP_ATTRIBUTION, MAP_TILE_URL } from '../constants/mapTiles';
import { dropIcon, pickupIcon } from '../constants/mapIcons';

const RouteFitting = ({ points }) => {
  const map = useMap();
  useEffect(() => {
    if (points && points.length > 1) {
      map.fitBounds(L.latLngBounds(points), { padding: [40, 40] });
    }
  }, [points, map]);
  return null;
};

const TrackingRouteMap = ({ pickupLat, pickupLng, dropLat, dropLng }) => {
  const [route, setRoute] = useState([]);
  const center = [(pickupLat + dropLat) / 2, (pickupLng + dropLng) / 2];

  useEffect(() => {
    let cancelled = false;
    const fetchRoute = async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${pickupLng},${pickupLat};${dropLng},${dropLat}?overview=full&geometries=geojson`;
        const res = await fetch(url);
        const data = await res.json();
        if (cancelled) return;
        if (data.routes && data.routes.length > 0) {
          // OSRM returns [lng, lat], Leaflet needs [lat, lng]
          const coords = data.routes[0].geometry.coordinates.map((c) => [c[1], c[0]]);
          setRoute([[pickupLat, pickupLng], ...coords, [dropLat, dropLng]]);
        } else {
          // Fallback to straight line
          setRoute([[pickupLat, pickupLng], [dropLat, dropLng]]);
        }
      } catch (e) {
        if (!cancelled) setRoute([[pickupLat, pickupLng], [dropLat, dropLng]]);
      }
    };

    fetchRoute();
    return () => {
      cancelled = true;
    };
  }, [pickupLat, pickupLng, dropLat, dropLng]);

  return (
    <MapContainer
      center={center}
      zoom={11}
      className="relative z-0 h-64 w-full md:h-80"
      scrollWheelZoom={false}
    >
      <TileLayer url={MAP_TILE_URL} attribution={MAP_ATTRIBUTION} maxZoom={19} />
      <RouteFitting points={route} />
      {route.length > 0 && <Polyline positions={route} color="#915F08" weight={4} opacity={0.8} />}
      <Marker position={[pickupLat, pickupLng]} icon={pickupIcon} />
      <Marker position={[dropLat, dropLng]} icon={dropIcon} />
    </MapContainer>
  );
};

export default TrackingRouteMap;
