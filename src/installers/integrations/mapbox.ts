import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const mapboxInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'mapbox'));

  envEntries.push(
    { key: 'MAPBOX_ACCESS_TOKEN', value: '', category: 'Mapbox', comment: 'Obtenha em https://mapbox.com' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'mapbox', 'mapbox.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import MapboxSdk from '@mapbox/mapbox-sdk';
import MapboxGeocoding from '@mapbox/mapbox-sdk/services/geocoding';
import MapboxDirections from '@mapbox/mapbox-sdk/services/directions';

@Injectable()
export class MapboxService {
  private geocodingClient: ReturnType<typeof MapboxGeocoding>;
  private directionsClient: ReturnType<typeof MapboxDirections>;

  constructor(private configService: ConfigService) {
    const baseClient = MapboxSdk({
      accessToken: this.configService.get('MAPBOX_ACCESS_TOKEN', ''),
    });

    this.geocodingClient = MapboxGeocoding(baseClient);
    this.directionsClient = MapboxDirections(baseClient);
  }

  /**
   * Geocodifica um endereco e retorna as coordenadas.
   */
  async geocode(address: string) {
    const response = await this.geocodingClient
      .forwardGeocode({ query: address, limit: 1 })
      .send();

    const feature = response.body.features[0];
    if (!feature) return null;

    return {
      latitude: feature.center[1],
      longitude: feature.center[0],
      placeName: feature.place_name,
    };
  }

  /**
   * Geocodificacao reversa: coordenadas para endereco.
   */
  async reverseGeocode(lat: number, lng: number) {
    const response = await this.geocodingClient
      .reverseGeocode({ query: [lng, lat], limit: 1 })
      .send();

    const feature = response.body.features[0];
    if (!feature) return null;

    return {
      placeName: feature.place_name,
      latitude: lat,
      longitude: lng,
    };
  }

  /**
   * Obtem direcoes entre dois pontos.
   * origin e destination devem ser no formato [longitude, latitude].
   */
  async getDirections(origin: [number, number], destination: [number, number]) {
    const response = await this.directionsClient
      .getDirections({
        profile: 'driving',
        waypoints: [
          { coordinates: origin },
          { coordinates: destination },
        ],
        geometries: 'geojson',
      })
      .send();

    const route = response.body.routes[0];
    if (!route) return null;

    return {
      distance: route.distance,
      duration: route.duration,
      geometry: route.geometry,
    };
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'mapbox', 'mapbox.service.ts'), `import MapboxSdk from '@mapbox/mapbox-sdk';
import MapboxGeocoding from '@mapbox/mapbox-sdk/services/geocoding';
import MapboxDirections from '@mapbox/mapbox-sdk/services/directions';

const baseClient = MapboxSdk({
  accessToken: process.env.MAPBOX_ACCESS_TOKEN || '',
});

const geocodingClient = MapboxGeocoding(baseClient);
const directionsClient = MapboxDirections(baseClient);

/**
 * Geocodifica um endereco e retorna as coordenadas.
 */
export async function geocode(address: string) {
  const response = await geocodingClient
    .forwardGeocode({ query: address, limit: 1 })
    .send();

  const feature = response.body.features[0];
  if (!feature) return null;

  return {
    latitude: feature.center[1],
    longitude: feature.center[0],
    placeName: feature.place_name,
  };
}

/**
 * Geocodificacao reversa: coordenadas para endereco.
 */
export async function reverseGeocode(lat: number, lng: number) {
  const response = await geocodingClient
    .reverseGeocode({ query: [lng, lat], limit: 1 })
    .send();

  const feature = response.body.features[0];
  if (!feature) return null;

  return {
    placeName: feature.place_name,
    latitude: lat,
    longitude: lng,
  };
}

/**
 * Obtem direcoes entre dois pontos.
 * origin e destination devem ser no formato [longitude, latitude].
 */
export async function getDirections(origin: [number, number], destination: [number, number]) {
  const response = await directionsClient
    .getDirections({
      profile: 'driving',
      waypoints: [
        { coordinates: origin },
        { coordinates: destination },
      ],
      geometries: 'geojson',
    })
    .send();

  const route = response.body.routes[0];
  if (!route) return null;

  return {
    distance: route.distance,
    duration: route.duration,
    geometry: route.geometry,
  };
}
`);
  }

  dependencies['@mapbox/mapbox-sdk'] = deps['@mapbox/mapbox-sdk'];
};
