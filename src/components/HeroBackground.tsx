import type { Holiday } from "@/holidays"
import { useEffect, useRef } from "react"
import { faRust } from "@fortawesome/free-brands-svg-icons"
import fragment from "./hero.frag?raw"

const vertex = `#version 300 es
out vec2 uv;
void main() {
    vec2 p = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
    uv = vec2(p.x, 1. - p.y);
    gl_Position = vec4(p * 2. - 1., 0., 1.);
}`

async function logoTexture() {
    const tile = 128
    const atlas = document.createElement("canvas")
    // Match the biography, including its WebAssembly mark for Trunk.
    const names = ["blue-origin.png", "rust", "mcp.svg", "bevy.svg", "linebender.svg", "wasm.svg"]
    atlas.width = tile * names.length
    atlas.height = tile
    const ctx = atlas.getContext("2d")!
    // A failed image leaves just its own tile transparent.
    await Promise.allSettled(
        names.map(async (name, i) => {
            const image = new Image()
            if (name === "rust") {
                const [width, height, , , path] = faRust.icon
                image.src =
                    "data:image/svg+xml," +
                    encodeURIComponent(
                        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><path d="${path}"/></svg>`
                    )
            } else image.src = "/images/affiliations/" + name
            await image.decode()
            const scale = (tile - 8) / Math.max(image.naturalWidth, image.naturalHeight)
            const w = image.naturalWidth * scale
            const h = image.naturalHeight * scale
            ctx.drawImage(image, i * tile + (tile - w) / 2, (tile - h) / 2, w, h)
        })
    )
    return atlas
}

export function HeroBackground({ holiday }: { holiday?: Holiday }) {
    const ref = useRef<HTMLCanvasElement>(null)
    useEffect(() => {
        const canvas = ref.current
        if (!canvas || !window.WebGL2RenderingContext) return
        const gl = canvas.getContext("webgl2", {
            antialias: false,
            depth: false,
            alpha: true,
            powerPreference: "low-power",
        })
        if (!gl) return
        let cancelled = false
        let source = holiday ? undefined : fragment
        let clean: (() => void) | undefined
        const start = () => {
            if (source && !gl.isContextLost()) clean = render(canvas, gl, source)
        }
        const onLost = (event: Event) => {
            // Opt into restoration when the browser reclaims a background tab's GPU resources.
            event.preventDefault()
            clean?.()
            clean = undefined
        }
        canvas.addEventListener("webglcontextlost", onLost)
        canvas.addEventListener("webglcontextrestored", start)
        // Clear the previous theme before switching between light and dark copy.
        gl.clear(gl.COLOR_BUFFER_BIT)
        if (holiday) {
            void import("./holidays/shader")
                .then((module) => module.loadShader(holiday))
                .then((shader) => {
                    if (cancelled) return
                    source = shader
                    start()
                })
                .catch(() => {
                    /* Keep the CSS sky if the shader cannot load. */
                })
        } else start()
        return () => {
            cancelled = true
            canvas.removeEventListener("webglcontextlost", onLost)
            canvas.removeEventListener("webglcontextrestored", start)
            clean?.()
        }
    }, [holiday])
    return <canvas ref={ref} className="hero-background" aria-hidden="true" />
}

function render(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, sourceCode: string) {
    const program = gl.createProgram()
    if (!program) return
    for (const [type, source] of [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, sourceCode],
    ] as const) {
        const shader = gl.createShader(type)!
        gl.shaderSource(shader, source)
        gl.compileShader(shader)
        gl.attachShader(program, shader)
        gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program)
        return
    }
    gl.useProgram(program)
    const copy = canvas.parentElement?.querySelector(".hero-copy")
    const copyBounds = gl.getUniformLocation(program, "copyBounds")
    const size = gl.getUniformLocation(program, "size")
    const time = gl.getUniformLocation(program, "time")
    const styles = getComputedStyle(canvas)
    for (const [uniform, token] of [
        ["paper", "--card"],
        ["gold", "--highlight"],
        ["ink", "--accent-ink"],
        ["skyStart", "--sky-start"],
        ["skyEnd", "--sky-end"],
    ]) {
        const location = gl.getUniformLocation(program, uniform)
        if (location === null) continue
        const rgb = styles.getPropertyValue(token).trim().slice(1).match(/../g)!
        gl.uniform3fv(
            location,
            rgb.map((v) => parseInt(v, 16) / 255)
        )
    }
    const texture = gl.createTexture()
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false
    let disposed = false
    let frame = 0
    let seconds = 0
    let last = 0
    const draw = (now: number) => {
        if (!motion.matches) frame = requestAnimationFrame(draw)
        if (now && now - last < 1000 / 24) return
        if (Number.isFinite(last) && !motion.matches) seconds += Math.min(now - last, 100) / 1000
        last = now
        gl.uniform1f(time, motion.matches ? 0 : seconds)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const update = () => {
        cancelAnimationFrame(frame)
        if (disposed || document.hidden || !visible || !canvas.clientWidth || !canvas.clientHeight) return
        const scale = Math.min(devicePixelRatio, 1.5, 2048 / canvas.clientWidth)
        const width = Math.round(canvas.clientWidth * scale)
        const height = Math.round(canvas.clientHeight * scale)
        if (canvas.width !== width) canvas.width = width
        if (canvas.height !== height) canvas.height = height
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.uniform2f(size, canvas.clientWidth, canvas.clientHeight)
        if (copy) {
            const hero = canvas.getBoundingClientRect()
            const box = copy.getBoundingClientRect()
            gl.uniform4f(
                copyBounds,
                box.left - hero.left,
                box.top - hero.top,
                box.right - hero.left,
                box.bottom - hero.top
            )
        }
        last = -Infinity
        draw(motion.matches ? 0 : performance.now())
        canvas.dataset.ready = ""
    }
    const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        update()
    })
    observer.observe(canvas)
    const resize = new ResizeObserver(update)
    resize.observe(canvas)
    if (copy) resize.observe(copy)
    // A resumed tab may have discarded its last frame without losing the context.
    document.addEventListener("visibilitychange", update)
    motion.addEventListener("change", update)
    if (gl.getUniformLocation(program, "logos") !== null) {
        // Draw the contours immediately, even when a logo is slow or the atlas cannot upload.
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        void logoTexture()
            .then((atlas) => {
                if (disposed) return
                gl.bindTexture(gl.TEXTURE_2D, texture)
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas)
                if (motion.matches) update()
            })
            .catch(() => {
                /* Keep the contours if the browser rejects the canvas texture. */
            })
    }
    return () => {
        disposed = true
        delete canvas.dataset.ready
        cancelAnimationFrame(frame)
        resize.disconnect()
        observer.disconnect()
        document.removeEventListener("visibilitychange", update)
        motion.removeEventListener("change", update)
        gl.deleteTexture(texture)
        gl.deleteProgram(program)
    }
}
