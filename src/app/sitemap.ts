import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: 'https://nightcast.app', lastModified: new Date(), priority: 1 },
    { url: 'https://nightcast.app/forecast', lastModified: new Date(), priority: 0.8 },
    { url: 'https://nightcast.app/auth/login', lastModified: new Date(), priority: 0.3 },
    { url: 'https://nightcast.app/auth/signup', lastModified: new Date(), priority: 0.3 },
  ];
}
