uniform sampler2D logos;
vec3 prism(vec2 p) {
    vec2 grid = (p + vec2(11., -5.) * time) / 125.;
    grid.x += grid.y * .5;
    vec2 q = fract(grid);
    float facet = dot(floor(grid), vec2(1.7,.8)) + step(1., q.x + q.y);
    return .906 + .073 * cos(facet + vec3(.2,2.,4.) + time * .221);
}

vec3 paint(vec2 p, float strength) {
    vec3 bg = prism(p);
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
    return rgb;
}
