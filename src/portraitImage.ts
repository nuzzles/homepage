// Keep the preloaded candidate and the rendered image identical at every density.
export const portraitSizes = "(max-width: 767px) min(87.5vw, 448px), 1200px"
export const portraitSources = (src: string) => `${src.replace(".webp", "-720.webp")} 720w, ${src} 1200w`
