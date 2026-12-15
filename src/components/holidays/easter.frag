vec3 paint(vec2 p) {
    vec3 bg = mix(vec3(.86,.94,1.),vec3(.98,.96,.81),uv.y);
    float seed;
    vec2 q = tile(p + vec2(time * 7., 0.), 159., seed);
    q.y += sin(seed + time * .8) * 11.;
    q = turn(.35 * cos(seed + time * .4)) * q;
    float egg = length(vec2(q.x * (1.35 - .009 * q.y), q.y));
    vec3 shell = .78 + .16 * cos(seed * 4. + vec3(.3,2.4,4.5));
    float stripe = abs(q.y + 3. * cos(.43 * q.x));
    float dots = length(vec2(mod(q.x, 9.) - 4.5, abs(q.y) - 12.));
    shell = mix(shell,vec3(1.),.86 * max(disk(stripe,2.),disk(dots,2.)));
    return mix(bg,shell,disk(egg,25.));
}
