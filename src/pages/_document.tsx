import { Html, Head, Main, NextScript } from 'next/document';

// Icon links live here rather than in next/head so the animated favicon
// (src/utils/animatedFavicon.ts) can update them without React resetting them.
const Document = () => (
  <Html>
    <Head>
      <link rel="icon" href="/favicon.ico" sizes="32x32" />
      <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      <link
        rel="preload"
        href="/assets/fonts/Hack-NF-subset.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
    </Head>
    <body>
      <Main />
      <NextScript />
    </body>
  </Html>
);

export default Document;
