import L from 'leaflet';

const pin = (color, letter) =>
  L.divIcon({
    className: '',
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    html: `<svg width="30" height="40" viewBox="0 0 30 40" aria-hidden="true"><path d="M15 0C6.7 0 0 6.7 0 15c0 10.5 15 25 15 25s15-14.500 15-25C30 6.700 23.300 0 15 0z" fill="${color}" stroke="#fff"/><text x="15" y="20" text-anchor="middle" font-family="Inter,sans-serif" font-size="14" font-weight="700" fill="#fff">${letter}</text></svg>`
  });

export const pickupIcon = pin('#915F08', 'P');
export const dropIcon = pin('#0d9488', 'D');
