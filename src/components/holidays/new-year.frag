// Staggered gold and mint fireworks with falling tips and tapering trails.
vec3 paint(vec2 p, float strength) {
    vec3 sky = mix(vec3(.042,.068,.15),vec3(.095,.19,.265),uv.y);
    float seed;
    vec2 star = tile(p, 53., seed) + 19. * sin(vec2(seed,seed*2.7));
    float twinkle = .5 + .5 * sin(time * 1.6 + seed * 3.);
    sky += vec3(.94,.84,.62) * disk(length(star),1.2) * twinkle * .56 * strength;

    vec2 q = tile(p, 228., seed);
    q += vec2(17.*sin(seed),14.*cos(seed));
    float t = fract(time * .24 + seed * .47 + .25);
    q.y -= 25. * t * t;
    float angle = atan(q.y,q.x) + seed;
    float ray = floor(angle * 3.81972 + .5);
    float jitter = cos(ray * 13. + seed);
    vec2 local = turn(ray * .2617994 - seed) * q;
    float radius = (76. + 12. * jitter) * (1. - exp(-4. * t));
    float trail = max(radius - 34. * sin(t * 3.14159), 0.);
    float line = length(local - vec2(clamp(local.x,trail,radius),0.));
    float tip = length(local - vec2(radius,0.));
    float light = .52 * disk(line,1.15) + .65 * disk(tip,2.) + .25 * exp(-.24 * tip);
    float fade = smoothstep(0.,.12,t) * (1. - smoothstep(.43,.93,t));
    vec3 spark = mix(vec3(1.,.69,.29),vec3(.44,.96,.91),step(.0,sin(seed)));
    return sky + spark * light * fade * strength;
}
