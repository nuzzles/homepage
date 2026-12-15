#version 300 es
precision highp float;
uniform sampler2D logos;
uniform vec2 size;
uniform float time;
uniform vec4 copyBounds;
in vec2 uv;
out vec4 color;

vec3 paint(vec2 p);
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

void main() {
    vec2 p = uv * size;
    vec3 bg = paint(p);
    float seed;
    vec2 q = tile(p + vec2(time * 7., 0.), 156., seed);
    q.y += 22. * sin(seed + time * .4);
    vec2 local = clamp(q / 39. + .5, 0., 1.);
    float index = mod(floor(seed), 7.);
    float logo = texture(logos, vec2((index + local.x) / 7., local.y)).a;
    vec2 center = .5 * (copyBounds.xy + copyBounds.zw);
    vec2 offset = (p - center) / (.6 * (copyBounds.zw - copyBounds.xy) + 80.);
    float wash = exp(-dot(offset, offset));
    vec3 rgb = mix(bg, vec3(.18,.19,.29), logo * (.23 - .19 * wash));
    rgb = mix(rgb, vec3(.97,.96,.93), .18 * wash);
    // Keep even the darkest overlapping marks light enough for foreground text.
    rgb += max(.60 - dot(rgb, vec3(.2126,.7152,.0722)), 0.);
    color = vec4(rgb, 1.);
}
