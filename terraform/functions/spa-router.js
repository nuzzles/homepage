function handler(event) {
    var request = event.request;
    var pages = ${paths};
    var unlisted = ${unlisted_paths};
    var languages = ${language_prefixes};
    var readingList = ${reading_list_path};
    var path = request.uri.replace(/\/$/, "") || "/";
    var firstSegment = "/" + path.split("/")[1];
    var prefix = languages.indexOf(firstSegment) >= 0 ? firstSegment : "";
    var page = path.slice(prefix.length) || "/";

    if (readingList && page === "/reading-list") {
        return {
            statusCode: 308,
            statusDescription: "Permanent Redirect",
            headers: { location: { value: prefix + readingList } }
        };
    }
    if (pages.indexOf(page) >= 0) {
        request.uri = unlisted.indexOf(page) >= 0 ? "/unlisted.html" : "/index.html";
    }
    return request;
}
