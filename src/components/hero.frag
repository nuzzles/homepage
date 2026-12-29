#version 300 es
precision highp float;

uniform highp sampler2D logos;
uniform vec2 size;
uniform float time;
uniform vec4 copyBounds;
uniform vec3 paper;
uniform vec3 ink;
uniform vec3 gold;
in vec2 uv;
out vec4 color;

void main() {
    // Keep each mark square while the rows drift along the same rolling contours.
    vec2 p = uv * size;
    float pitch = clamp(size.x / 10.0, 96.0, 160.0);
    float phase = p.x * .006 + time * .4;
    float bend = sin(phase + p.y * .004) + .45 * sin(phase * 1.8 - time * .7);
    vec2 grid = (p + vec2(time * 5., 0.)) / pitch;
    grid.x += .5 * mod(floor(grid.y), 2.);
    vec2 cell = floor(grid);
    // The atlas packs square logos in a single row.
    ivec2 atlas = textureSize(logos, 0);
    float count = float(atlas.x / atlas.y);
    float index = mod(cell.x + 3. * cell.y, count);
    float pulse = .5 + .5 * cos(dot(cell, vec2(.85, 1.2)) - time);
    float drift = .17 * sin(cell.x * 1.2 + cell.y * .6 + time * .48);
    vec2 local = (fract(grid) - .5 - vec2(0.,drift)) / (.25 + pulse * .065) + .5;
    float mark = texture(logos, vec2((index + clamp(local.x,0.,1.)) / count, clamp(local.y,0.,1.))).a;

    // Thin contour lines follow a broader wash of the site's marker colour.
    float wave = uv.y + bend * .12 + .05 * sin(time * .65 + p.x * .01);
    float glow = exp(-18. * pow(abs(wave - .36), 2.));
    float ridge = abs(fract(wave * 15.) - .5);
    float line = 1. - smoothstep(0., .036, ridge);
    float alpha = glow * (.16 + line * .24);
    float logo = mark * (.05 + .095 * pulse);
    // A broad falloff keeps the pattern continuous behind the introduction.
    vec2 center = (copyBounds.xy + copyBounds.zw) * .5;
    vec2 radius = (copyBounds.zw - copyBounds.xy) * .6 + 80.;
    vec2 offset = (p - center) / radius;
    float wash = exp(-dot(offset, offset));
    alpha *= 1. - .22 * wash;
    logo *= 1. - .72 * wash;
    // On phones the introduction covers almost the entire pattern.
    float compact = 1. - smoothstep(400., 768., size.x);
    alpha *= 1. + .65 * compact;
    logo *= 1. + .45 * compact;
    // Cover the CSS fallback with an opaque frame, even where the wash fades out.
    color = vec4(paper + (gold - paper) * alpha + (ink - paper) * logo, 1.);
}
