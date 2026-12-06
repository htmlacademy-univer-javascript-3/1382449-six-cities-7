import { useEffect, useRef } from 'react';
import { icon, layerGroup, Map as LeafletMap, Marker, marker, tileLayer } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Offer } from '../../types/offer';

type MapProps = {
  offers: Offer[];
  activeOfferId: string | null;
  latitude: number;
  longitude: number;
  zoom: number;
  variant?: 'cities' | 'offer';
};

const defaultIcon = icon({
  iconUrl: '/img/pin.svg',
  iconSize: [27, 39],
  iconAnchor: [13, 39],
});

const activeIcon = icon({
  iconUrl: '/img/pin-active.svg',
  iconSize: [27, 39],
  iconAnchor: [13, 39],
});

export default function Map({ offers, activeOfferId, latitude, longitude, zoom, variant = 'cities' }: MapProps): JSX.Element {
  const mapElement = useRef<HTMLElement | null>(null);
  const map = useRef<LeafletMap | null>(null);
  const markersById = useRef(new globalThis.Map<string, Marker>());

  useEffect(() => {
    if (!mapElement.current) {
      return;
    }

    const leafletMap = new LeafletMap(mapElement.current, {
      center: [latitude, longitude],
      zoom,
    });

    tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(leafletMap);

    map.current = leafletMap;

    return () => {
      leafletMap.remove();
      map.current = null;
    };
  }, [latitude, longitude, zoom]);

  useEffect(() => {
    if (!map.current) {
      return;
    }

    const markers = layerGroup().addTo(map.current);
    const markerLookup = markersById.current;

    offers.forEach((offer) => {
      const offerMarker = marker([offer.location.latitude, offer.location.longitude], {
        icon: defaultIcon,
        title: offer.title,
      }).addTo(markers);
      markerLookup.set(offer.id, offerMarker);
    });

    return () => {
      markers.remove();
      markerLookup.clear();
    };
  }, [offers, latitude, longitude, zoom]);

  useEffect(() => {
    markersById.current.forEach((offerMarker, id) => {
      offerMarker.setIcon(id === activeOfferId ? activeIcon : defaultIcon);
    });
  }, [offers, activeOfferId, latitude, longitude, zoom]);

  return <section className={`${variant}__map map`} ref={mapElement} />;
}
