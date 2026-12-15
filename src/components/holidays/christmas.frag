// Round the six branches and their tips with a bevel lit from the upper left.
float crystal(vec2 q) {
    float a = floor(atan(q.y,q.x) / 1.047198 + .5) * 1.047198;
    vec2 v = turn(a) * q;
    v.y = abs(v.y);
    vec2 twig = v - vec2(7.,0.);
    twig -= clamp(dot(twig,vec2(.707)),0.,6.) * vec2(.707);
    return min(length(v - vec2(min(v.x,15.),0.)) - 2.85, length(twig) - 2.1);
}

vec3 paint(vec2 p, float strength) {
    vec3 sky = mix(vec3(.58,.78,.91),vec3(.89,.95,.99),uv.y);
    vec3 base = sky;
    float seed;
    vec2 q = tile(p - vec2(time * 6.,time * 21.),129.,seed);
    q += vec2(sin(time + seed) * 21., 30. * sin(seed * 5.1));
    q = turn(seed + time * .28) * q * (1.1 + .35 * cos(seed));
    float d = crystal(q);
    vec3 ice = mix(vec3(.70,.83,.95),vec3(1.),smoothstep(-.5,1.1,-d));
    ice += .16 * (crystal(q - vec2(.7)) - d);
    sky = mix(sky, ice, disk(d,0.));
    vec2 dust = tile(p - vec2(-time * 4.,time * 12.),54.,seed);
    dust += 17. * sin(vec2(seed * 2.5, seed * 4.7));
    vec2 flake = dust / (3.8 + 1.7 * sin(seed));
    vec3 normal = vec3(flake, sqrt(max(0., 1. - dot(flake,flake))));
    float light = max(0., dot(normal, vec3(-.36,-.56,.74)));
    sky = mix(sky, vec3(.82,.89,.97) + .22 * light, disk(length(flake)*4.,4.));

    return mix(base,sky,strength);
}
