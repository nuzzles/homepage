import "@/i18n/i18n"
import React from "react"
import ReactDOM from "react-dom/client"
import "./index.css"
import "./navigation"
import App from "./App.tsx"

// React can adopt matching head elements on mount. Remove the static fallbacks before it takes ownership.
document.head.querySelectorAll("[data-page-metadata]").forEach((node) => node.remove())

ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
)
