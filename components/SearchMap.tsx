'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { icon, type LatLngTuple } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// Leaflet's default icon paths don't survive bundling, so set them explicitly.
const pin = icon({
  iconUrl: markerIcon.src,
  iconRetinaUrl: markerIcon2x.src,
  shadowUrl: markerShadow.src,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

type L = {
  id: string;
  title: string;
  latitude: number | null;
  longitude: number | null;
  city: string | null;
  price: number | null;
};

export default function SearchMap({ listings }: { listings: L[] }) {
  // Chicago center
  const center: LatLngTuple = [41.8781, -87.6298];

  // Keep only listings that have coordinates
  const withCoords = (listings || []).filter(
    (l) => typeof l.latitude === 'number' && typeof l.longitude === 'number'
  );

  return (
    <>
    {withCoords.length === 0 && (
      <p className="text-slate-400">None of these listings has a map location yet.</p>
    )}
    <div className="h-[70vh] w-full relative z-0 rounded-xl overflow-hidden border">
      <MapContainer center={center} zoom={10} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {withCoords.map((l) => {
          const pos: LatLngTuple = [l.latitude as number, l.longitude as number];
          return (
            <Marker key={l.id} position={pos} icon={pin}>
              <Popup>
                <div className="text-sm">
                  <div className="font-medium">{l.title}</div>
                  <div>
                    {l.city ?? 'Chicagoland'} • {l.price == null ? '—' : `$${l.price}`}
                  </div>
                  <a className="underline" href={`/listing/${l.id}`}>Open</a>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
    </>
  );
}
