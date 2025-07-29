import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
    return (
        <Html lang="en">
            <Head>
                <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
                <meta name="apple-mobile-web-app-capable" content="yes" />
                <meta name="theme-color" content="#f3f4f6" />
                <link rel="apple-touch-icon" href="/icon-192.png" />
                <link rel="manifest" href="/manifest.json" />
            </Head>
            <body>
            <Main />
            <NextScript />
            </body>
        </Html>
    )
}
