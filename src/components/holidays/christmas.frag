// Round the six branches and their tips with a bevel lit from the upper left.
float crystal(vec2 q) {
    float a = floor(atan(q.y,q.x) / 1.047198 + .5) * 1.047198;
    vec2 v = turn(a) * q;
    v.y = abs(v.y);
    vec2 twig = v - vec2(7.,0.);
    twig -= clamp(dot(twig,vec2(.707)),0.,6.) * vec2(.707);
    return min(length(v - vec2(min(v.x,15.),0.)) - 2.1, length(twig) - 1.6);
}

vec3 paint(vec2 p, float strength) {
    vec3 sky = mix(vec3(.58,.78,.91),vec3(.89,.95,.99),uv.y);
    vec3 base = sky;
    float seed;
    vec2 q = tile(p - vec2(time * 6.,time * 21.),129.,seed);
    q.x += sin(time + seed) * 21.;
    q = turn(seed + time * .28) * q * (1.1 + .35 * cos(seed));
    float d = crystal(q);
    vec3 ice = mix(vec3(.58,.76,.89),vec3(1.),smoothstep(-.5,1.6,-d));
    ice += .16 * (crystal(q - vec2(.7)) - d);
    sky = mix(sky, ice, disk(d,0.));
    vec2 dust = tile(p - vec2(-time * 4.,time * 12.),54.,seed);
    vec2 flake = dust / (3. + 1.6 * sin(seed));
    sky = mix(sky,vec3(.97,.99,1.) - .13 * (flake.y + flake.x),disk(length(flake)*4.,4.));

    // Fixed overlapping drifts with blue contact shadows and bright crests.
    for (int i=0; i<3; i++) {
        float layer = float(i);
        float x = p.x * (.012 + .003 * layer) + 4. * layer;
        float depth = p.y - size.y + 72. - 22. * layer + 12. * sin(x) + 7. * sin(x*2.4);
        vec3 snow = mix(vec3(1.), vec3(.64,.81,.94), smoothstep(2.,43.,depth));
        sky = mix(sky * (1. - .09 * exp(-abs(depth)*.09)), snow, smoothstep(-1.,1.,depth));
    }
    return mix(base,sky,strength);
}
