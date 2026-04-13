import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MAP_ATTRIBUTION, MAP_TILE_URL } from '../constants/mapTiles';

const pickupIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

const dropIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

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
    const fetchRoute = async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${pickupLng},${pickupLat};${dropLng},${dropLat}?overview=full&geometries=geojson`;
        const res = await fetch(url);
        const data = await res.json();
        if (data.routes && data.routes.length > 0) {
          // OSRM returns [lng, lat], Leaflet needs [lat, lng]
          const coords = data.routes[0].geometry.coordinates.map((c) => [c[1], c[0]]);
          setRoute(coords);
        } else {
          // Fallback to straight line
          setRoute([[pickupLat, pickupLng], [dropLat, dropLng]]);
        }
      } catch (e) {
        console.error('Routing error:', e);
        setRoute([[pickupLat, pickupLng], [dropLat, dropLng]]);
      }
    };

    if (pickupLat && pickupLng && dropLat && dropLng) {
      fetchRoute();
    }
  }, [pickupLat, pickupLng, dropLat, dropLng]);

  return (
    <MapContainer
      center={center}
      zoom={11}
      className="h-56 w-full rounded-xl md:h-72"
      scrollWheelZoom={false}
    >
      <TileLayer url={MAP_TILE_URL} attribution={MAP_ATTRIBUTION} subdomains="abcd" maxZoom={20} />
      <RouteFitting points={route.length > 0 ? route : [[pickupLat, pickupLng], [dropLat, dropLng]]} />
      {route.length > 0 && <Polyline positions={route} color="#915F08" weight={4} opacity={0.7} dashArray="1, 8" />}
      <Marker position={[pickupLat, pickupLng]} icon={pickupIcon} />
      <Marker position={[dropLat, dropLng]} icon={dropIcon} />
    </MapContainer>
  );
};

export default TrackingRouteMap;
