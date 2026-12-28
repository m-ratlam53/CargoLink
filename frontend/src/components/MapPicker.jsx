import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { formatCoords, forwardGeocode, reverseGeocode } from '../utils/geocoding';
import { MAP_ATTRIBUTION, MAP_TILE_URL } from '../constants/mapTiles';
import { dropIcon, pickupIcon } from '../constants/mapIcons';

const DEFAULT_CENTER = [18.5204, 73.8567];

const ClickHandler = ({ onClick }) => {
  useMapEvents({ click: (e) => onClick(e.latlng) });
  return null;
};

const FitToPoints = ({ pickup, drop }) => {
  const map = useMap();
  // Depend on coordinates only, so an address arriving later doesn't move the map again
  const key = [pickup?.lat, pickup?.lng, drop?.lat, drop?.lng].join();

  useEffect(() => {
    if (pickup && drop) {
      map.fitBounds(L.latLngBounds([pickup.lat, pickup.lng], [drop.lat, drop.lng]), { padding: [50, 50], maxZoom: 15 });
    } else if (pickup || drop) {
      const p = pickup || drop;
      map.setView([p.lat, p.lng]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);

  return null;
};

const AddressSearch = ({ id, label, address, onSelect, onFocus }) => {
  const [query, setQuery] = useState(address || '');
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | searching | empty | failed

  useEffect(() => {
    setQuery(address || '');
  }, [address]);

  useEffect(() => {
    const q = query.trim();
    setResults([]);
    if (q.length < 3 || q === (address || '').trim()) {
      setStatus('idle');
      return undefined;
    }

    const controller = new AbortController();
    setStatus('searching');
    const timer = setTimeout(async () => {
      try {
        const found = await forwardGeocode(q, controller.signal);
        if (controller.signal.aborted) return;
        setResults(found);
        setStatus(found.length ? 'idle' : 'empty');
      } catch (e) {
        if (!controller.signal.aborted) setStatus('failed');
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, address]);

  const hint = {
    searching: 'Searching…',
    empty: 'No places found. Try a nearby landmark, or click the map.',
    failed: 'Search is unavailable. Click the map instead.'
  }[status];

  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <input
        id={id}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={onFocus}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault(); // don't submit the booking form
            if (results[0]) onSelect(results[0]);
          }
        }}
        placeholder="Search for a place"
        autoComplete="off"
        className="input"
      />
      {hint && <p className="muted mt-1">{hint}</p>}
      {results.length > 0 && (
        <ul className="mt-1 max-h-48 overflow-auto rounded-lg border border-stone-200 bg-white p-1 dark:border-stone-700 dark:bg-stone-800">
          {results.map((r) => (
            <li key={`${r.lat},${r.lng},${r.address}`}>
              <button
                type="button"
                onClick={() => onSelect(r)}
                className="block w-full rounded px-2 py-2 text-left text-sm text-navy hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-700"
              >
                {r.address}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/**
 * Controlled map picker. `onChange` receives an updater function (like setState), so
 * address lookups finishing out of order can never undo a newer choice.
 */
const MapPicker = ({ value, onChange }) => {
  const { pickup, drop } = value;
  const [activePoint, setActivePointState] = useState('pickup');
  const [notice, setNotice] = useState(null);
  const activeRef = useRef('pickup');

  const setActivePoint = (field) => {
    activeRef.current = field; // read by map clicks, which may come before a re-render
    setActivePointState(field);
  };

  const setPoint = (field, point) => onChange((prev) => ({ ...prev, [field]: point }));

  // Place the pin at once, then fill in its address if the pin hasn't moved since
  const placePin = async (field, { lat, lng }) => {
    setPoint(field, { lat, lng, address: formatCoords(lat, lng) });
    const address = await reverseGeocode(lat, lng);
    onChange((prev) => {
      const p = prev[field];
      return p && p.lat === lat && p.lng === lng ? { ...prev, [field]: { ...p, address } } : prev;
    });
  };

  const handleMapClick = (latlng) => {
    const field = activeRef.current;
    setActivePoint(field === 'pickup' ? 'drop' : 'pickup');
    placePin(field, latlng.wrap());
  };

  const selectPlace = (field, place) => {
    setPoint(field, place);
    setActivePoint(field === 'pickup' ? 'drop' : 'pickup');
  };

  const handleLocateMe = () => {
    setNotice(null);
    const field = activeRef.current;
    if (!navigator.geolocation) {
      setNotice('Your browser does not support location. Search or click the map instead.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => placePin(field, { lat: coords.latitude, lng: coords.longitude }),
      () => setNotice('Could not get your location. Search or click the map instead.'),
      { timeout: 10000 }
    );
  };

  const initialCenter = useMemo(() => (pickup ? [pickup.lat, pickup.lng] : DEFAULT_CENTER), []); // eslint-disable-line react-hooks/exhaustive-deps

  const marker = (field, point, icon) =>
    point && (
      <Marker
        position={[point.lat, point.lng]}
        icon={icon}
        draggable
        eventHandlers={{ dragend: (e) => placePin(field, e.target.getLatLng().wrap()) }}
      />
    );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <AddressSearch
          id="pickup-search"
          label="Pickup"
          address={pickup?.address}
          onFocus={() => setActivePoint('pickup')}
          onSelect={(p) => selectPlace('pickup', p)}
        />
        <AddressSearch
          id="drop-search"
          label="Drop-off"
          address={drop?.address}
          onFocus={() => setActivePoint('drop')}
          onSelect={(p) => selectPlace('drop', p)}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="tabs" role="group" aria-label="Pin placed by clicking the map">
          <button type="button" className="tab" aria-pressed={activePoint === 'pickup'} onClick={() => setActivePoint('pickup')}>
            Place pickup
          </button>
          <button type="button" className="tab" aria-pressed={activePoint === 'drop'} onClick={() => setActivePoint('drop')}>
            Place drop-off
          </button>
        </div>
        <button type="button" onClick={handleLocateMe} className="link text-sm">
          Use my location
        </button>
      </div>
      {notice && <p className="muted">{notice}</p>}

      <MapContainer center={initialCenter} zoom={12} className="relative z-0 h-80 w-full rounded-xl lg:h-[440px]" scrollWheelZoom>
        <FitToPoints pickup={pickup} drop={drop} />
        <TileLayer url={MAP_TILE_URL} attribution={MAP_ATTRIBUTION} maxZoom={19} />
        <ClickHandler onClick={handleMapClick} />
        {marker('pickup', pickup, pickupIcon)}
        {marker('drop', drop, dropIcon)}
      </MapContainer>
    </div>
  );
};

export default MapPicker;
