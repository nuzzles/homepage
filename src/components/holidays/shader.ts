import type { Holiday } from "@/holidays"
import common from "./common.glsl?raw"

export async function loadShader(name: Holiday) {
    const { default: paint } = await import(`./${name}.frag?raw`)
    return common + "\n" + paint
}
