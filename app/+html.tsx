import React from 'react';
import { ScrollViewStyleReset } from 'expo-router/html';
import brand from '../src/brand/config.json';

export default function Root({ children }: React.PropsWithChildren) {
  return <html lang="ru"><head>
    <meta charSet="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>{brand.name} — {brand.subtitle}</title>
    <meta name="description" content={brand.description} />
    <meta name="theme-color" content={brand.accent} />
    <ScrollViewStyleReset />
  </head><body>{children}</body></html>;
}
