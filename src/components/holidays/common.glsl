#version 300 es
precision highp float;
uniform vec2 size;
uniform vec3 skyStart;
uniform vec3 skyEnd;
uniform float time;
uniform vec4 copyBounds;
in vec2 uv;
out vec4 color;

vec3 skyGradient() {
    return mix(skyStart, skyEnd, uv.y);
}

float disk(float distance, float radius) {
    return 1. - smoothstep(radius - .8, radius + .8, distance);
}
mat2 turn(float angle) {
    float c = cos(angle), s = sin(angle);
    return mat2(c, -s, s, c);
}
// Stagger the rows so motifs don't line up in columns.
vec2 tile(vec2 p, float pitch, out float seed) {
    vec2 g = p / pitch;
    g.x += .5 * mod(floor(g.y), 2.);
    seed = dot(floor(g), vec2(1.7, 3.1));
    return (fract(g) - .5) * pitch;
}

vec3 paint(vec2 p, float strength);
void main() {
    vec2 p = uv * size;
    // Keep animated motifs faint beneath the copy and keyboard focus outlines.
    vec2 edge = max(copyBounds.xy - p, p - copyBounds.zw);
    float strength = mix(.16, 1., smoothstep(16., 120., max(edge.x, edge.y)));
    color = vec4(paint(p, strength), 1.);
}
