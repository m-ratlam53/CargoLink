import React, { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { forwardGeocode, reverseGeocode } from '../utils/geocoding';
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

const ClickHandler = ({ onClick }) => {
  useMapEvents({
    click(e) {
      onClick(e.latlng);
    }
  });
  return null;
};

const RecenterOnSelection = ({ center, bounds }) => {
  const map = useMap();

  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
      return;
    }
    if (!center) return;
    map.setView(center);
  }, [center, bounds, map]);

  return null;
};

const MapPicker = ({ value, onChange, mapClassName = 'h-64 w-full rounded-md border border-gray-200 dark:border-gray-700', hideBottomSummary = false }) => {
  const [pickup, setPickup] = useState(value?.pickup || null);
  const [drop, setDrop] = useState(value?.drop || null);
  const [activePoint, setActivePoint] = useState('pickup'); // which field map clicks edit

  const [pickupQuery, setPickupQuery] = useState('');
  const [dropQuery, setDropQuery] = useState('');
  const [pickupResults, setPickupResults] = useState([]);
  const [dropResults, setDropResults] = useState([]);
  const [pickupSearching, setPickupSearching] = useState(false);
  const [dropSearching, setDropSearching] = useState(false);

  useEffect(() => {
    if (value?.pickup) setPickup(value.pickup);
    if (value?.drop) setDrop(value.drop);
  }, [value]);

  useEffect(() => {
    if (pickup?.address) setPickupQuery(pickup.address);
  }, [pickup?.address]);

  useEffect(() => {
    if (drop?.address) setDropQuery(drop.address);
  }, [drop?.address]);

  useEffect(() => {
    const q = pickupQuery.trim();
    if (pickup?.address && q === pickup.address.trim()) {
      setPickupResults([]);
      return;
    }
    if (q.length < 3) {
      setPickupResults([]);
      return;
    }

    setPickupSearching(true);
    const t = setTimeout(async () => {
      const results = await forwardGeocode(q);
      setPickupResults(results);
      setPickupSearching(false);
    }, 500); // Increased debounce to 500ms for more stable searching

    return () => clearTimeout(t);
  }, [pickupQuery, pickup?.address]);

  useEffect(() => {
    const q = dropQuery.trim();
    if (drop?.address && q === drop.address.trim()) {
      setDropResults([]);
      return;
    }
    if (q.length < 3) {
      setDropResults([]);
      return;
    }

    setDropSearching(true);
    const t = setTimeout(async () => {
      const results = await forwardGeocode(q);
      setDropResults(results);
      setDropSearching(false);
    }, 500); // Increased debounce to 500ms for more stable searching

    return () => clearTimeout(t);
  }, [dropQuery, drop?.address]);

  const mapCenter = useMemo(() => {
    if (pickup) return [pickup.lat, pickup.lng];
    if (drop) return [drop.lat, drop.lng];
    return [18.5204, 73.8567];
  }, [pickup, drop]);

  const mapBounds = useMemo(() => {
    if (pickup && drop) {
      return L.latLngBounds([pickup.lat, pickup.lng], [drop.lat, drop.lng]);
    }
    return null;
  }, [pickup, drop]);

  const updatePickup = (nextPickup) => {
    setPickup(nextPickup);
    onChange?.({ pickup: nextPickup, drop });
  };

  const updateDrop = (nextDrop) => {
    setDrop(nextDrop);
    onChange?.({ pickup, drop: nextDrop });
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const address = await reverseGeocode(latitude, longitude);
        const newPoint = { lat: latitude, lng: longitude, address };

        if (activePoint === 'pickup') {
          updatePickup(newPoint);
          setPickupQuery(address);
        } else {
          updateDrop(newPoint);
          setDropQuery(address);
        }
      },
      () => {
        alert('Unable to retrieve your location');
      }
    );
  };

  const handleMapClick = async (latlng) => {
    const address = await reverseGeocode(latlng.lat, latlng.lng);

    if (activePoint === 'pickup') {
      const newPickup = { lat: latlng.lat, lng: latlng.lng, address };
      updatePickup(newPickup);
      setPickupResults([]);
      setActivePoint('drop'); // nudge user to select drop next
      return;
    }

    const newDrop = { lat: latlng.lat, lng: latlng.lng, address };
    updateDrop(newDrop);
    setDropResults([]);
    setActivePoint('pickup');
  };

  const selectPlace = (field, place) => {
    if (field === 'pickup') {
      updatePickup({ lat: place.lat, lng: place.lng, address: place.address });
      setPickupResults([]);
      setPickupQuery(place.address);
      setActivePoint('drop');
      return;
    }

    updateDrop({ lat: place.lat, lng: place.lng, address: place.address });
    setDropResults([]);
    setDropQuery(place.address);
    setActivePoint('pickup');
  };

  return (
    <div className="space-y-2 rounded-t-2xl bg-stone-100/90 p-3">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setActivePoint('pickup')}
          className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
            activePoint === 'pickup'
              ? 'border-brand bg-white text-brand shadow-sm'
              : 'border-stone-200 bg-white/70 text-stone-600 hover:bg-white'
          }`}
        >
          Pickup pin
        </button>
        <button
          type="button"
          onClick={() => setActivePoint('drop')}
          className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
            activePoint === 'drop'
              ? 'border-brand bg-white text-brand shadow-sm'
              : 'border-stone-200 bg-white/70 text-stone-600 hover:bg-white'
          }`}
        >
          Drop pin
        </button>
        <button
          type="button"
          onClick={handleLocateMe}
          className="flex items-center gap-1 rounded-lg border border-stone-200 bg-white/70 px-3 py-2 text-sm font-medium text-stone-600 hover:bg-white"
          title="Use current location"
        >
          📍
        </button>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="text-xs font-medium text-stone-600">Pickup address</label>
          <input
            value={pickupQuery}
            onChange={(e) => setPickupQuery(e.target.value)}
            placeholder="Search pickup address"
            className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-navy placeholder:text-stone-400"
          />
          {pickupSearching && <div className="text-xs text-gray-500">Searching...</div>}
          {pickupResults.length > 0 && (
            <div className="max-h-40 overflow-auto rounded-lg border border-stone-200 bg-white p-1">
              {pickupResults.map((r, idx) => (
                <button
                  key={`${r.lat}-${r.lng}-${idx}`}
                  type="button"
                  onClick={() => selectPlace('pickup', r)}
                  className="block w-full rounded px-2 py-1 text-left text-xs text-navy hover:bg-stone-50"
                >
                  {r.address}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-stone-600">Drop address</label>
          <input
            value={dropQuery}
            onChange={(e) => setDropQuery(e.target.value)}
            placeholder="Search drop address"
            className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-navy placeholder:text-stone-400"
          />
          {dropSearching && <div className="text-xs text-gray-500">Searching...</div>}
          {dropResults.length > 0 && (
            <div className="max-h-40 overflow-auto rounded-lg border border-stone-200 bg-white p-1">
              {dropResults.map((r, idx) => (
                <button
                  key={`${r.lat}-${r.lng}-${idx}`}
                  type="button"
                  onClick={() => selectPlace('drop', r)}
                  className="block w-full rounded px-2 py-1 text-left text-xs text-navy hover:bg-stone-50"
                >
                  {r.address}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <MapContainer
        center={mapCenter}
        zoom={12}
        className={mapClassName}
        scrollWheelZoom
        zoomControl
      >
        <RecenterOnSelection center={mapCenter} bounds={mapBounds} />
        <TileLayer url={MAP_TILE_URL} attribution={MAP_ATTRIBUTION} subdomains="abcd" maxZoom={20} />
        <ClickHandler onClick={handleMapClick} />
        {pickup && (
          <Marker
            position={[pickup.lat, pickup.lng]}
            icon={pickupIcon}
            draggable
            eventHandlers={{
              dragend: async (e) => {
                const latlng = e.target.getLatLng();
                const address = await reverseGeocode(latlng.lat, latlng.lng);
                updatePickup({ lat: latlng.lat, lng: latlng.lng, address });
              }
            }}
          />
        )}
        {drop && (
          <Marker
            position={[drop.lat, drop.lng]}
            icon={dropIcon}
            draggable
            eventHandlers={{
              dragend: async (e) => {
                const latlng = e.target.getLatLng();
                const address = await reverseGeocode(latlng.lat, latlng.lng);
                updateDrop({ lat: latlng.lat, lng: latlng.lng, address });
              }
            }}
          />
        )}
      </MapContainer>

      {!hideBottomSummary && (
        <div className="text-sm text-gray-700 space-y-1 dark:text-gray-200">
          <div>
            <span className="font-medium">Pickup:</span> {pickup ? pickup.address : 'Click to select (Pickup pin mode)'}
          </div>
          <div>
            <span className="font-medium">Drop:</span> {drop ? drop.address : 'Click to select (Drop pin mode)'}
          </div>
        </div>
      )}
    </div>
  );
};

export default MapPicker;

