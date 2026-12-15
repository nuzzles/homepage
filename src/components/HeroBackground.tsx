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
    const names = ["blue-origin.png", "nominal.svg", "rust", "mcp.svg", "bevy.svg", "linebender.svg", "wasm.svg"]
    atlas.width = tile * names.length
    atlas.height = tile
    const ctx = atlas.getContext("2d")!
    await Promise.all(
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

export function HeroBackground({ holiday, paused = false }: { holiday?: Holiday; paused?: boolean }) {
    const ref = useRef<HTMLCanvasElement>(null)
    const seconds = useRef(0)
    useEffect(() => {
        const canvas = ref.current
        if (!canvas || !window.WebGL2RenderingContext) return
        const gl = canvas.getContext("webgl2", {
            antialias: false,
            depth: false,
            alpha: true,
            premultipliedAlpha: false,
            powerPreference: "low-power",
        })
        if (!gl) return
        let cancelled = false
        let clean: (() => void) | undefined
        // Clear the previous theme before switching between light and dark copy.
        gl.clear(gl.COLOR_BUFFER_BIT)
        if (holiday) {
            void import("./holidays/shader")
                .then((module) => module.loadShader(holiday))
                .then((source) => {
                    if (!cancelled) clean = render(canvas, gl, source, paused, seconds)
                })
                .catch(() => {
                    /* Use the theme's solid fallback. */
                })
        } else clean = render(canvas, gl, fragment, paused, seconds)
        return () => {
            cancelled = true
            clean?.()
        }
    }, [holiday, paused])
    return <canvas ref={ref} className="hero-background" aria-hidden="true" />
}

function render(
    canvas: HTMLCanvasElement,
    gl: WebGL2RenderingContext,
    sourceCode: string,
    paused: boolean,
    seconds: { current: number }
) {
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
        ["gold", "--highlight"],
        ["ink", "--accent-ink"],
    ]) {
        const rgb = styles.getPropertyValue(token).trim().slice(1).match(/../g)!
        gl.uniform3fv(
            gl.getUniformLocation(program, uniform),
            rgb.map((v) => parseInt(v, 16) / 255)
        )
    }
    const texture = gl.createTexture()
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let visible = false
    let ready = false
    let disposed = false
    let frame = 0
    let last = 0
    const draw = (now: number) => {
        if (!paused && !motion.matches) frame = requestAnimationFrame(draw)
        if (now && now - last < 1000 / 24) return
        if (Number.isFinite(last) && !paused && !motion.matches) seconds.current += Math.min(now - last, 100) / 1000
        last = now
        gl.uniform1f(time, motion.matches ? 0 : seconds.current)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const update = () => {
        cancelAnimationFrame(frame)
        if (!ready || !visible || !canvas.clientWidth || !canvas.clientHeight) return
        const scale = Math.min(devicePixelRatio, 1.5, 2048 / canvas.clientWidth)
        canvas.width = Math.round(canvas.clientWidth * scale)
        canvas.height = Math.round(canvas.clientHeight * scale)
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
    }
    const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        update()
    })
    observer.observe(canvas)
    const resize = new ResizeObserver(update)
    resize.observe(canvas)
    if (copy) resize.observe(copy)
    motion.addEventListener("change", update)
    if (gl.getUniformLocation(program, "logos") === null) {
        ready = true
        update()
    } else {
        void logoTexture()
            .then((atlas) => {
                if (disposed) return
                gl.bindTexture(gl.TEXTURE_2D, texture)
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas)
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
                ready = true
                update()
            })
            .catch(() => {
                /* The hero retains its solid background if an asset is unavailable. */
            })
    }
    return () => {
        disposed = true
        cancelAnimationFrame(frame)
        resize.disconnect()
        observer.disconnect()
        motion.removeEventListener("change", update)
        gl.deleteTexture(texture)
        gl.deleteProgram(program)
    }
}
