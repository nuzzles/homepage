export function unlistedDocument(html: string): string {
    return html.replace("</head>", '<meta name="robots" content="noindex, follow" data-page-metadata="true"></head>')
}

// Reuse the site's entry point, asset URLs, and profile identity for static-host errors.
export function notFoundDocument(html: string): string {
    return unlistedDocument(html.replace(/(<title[^>]*>)[^<]*(<\/title>)/, (_, open, close) => `${open}404${close}`))
}
