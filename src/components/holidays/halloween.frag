// Integrate translucent banks at different depths, lit from below.
vec3 groundFog(vec3 sky, vec2 p, float strength) {
    float height = (size.y - p.y) / min(172., size.y * .34);
    if (height >= 1.) return sky;
    float density = 0.;
    for (int i = 0; i < 5; i++) {
        float layer = float(i);
        float x = p.x * (.009 + .002 * layer) + 4.7 * layer - time * (.22 + .064 * layer);
        float y = height * 5. + layer + .48 * sin(x * 1.3 + time * .31);
        float roll = sin(x + cos(y)) + .52 * sin(x * 2.6 + y + time * .42)
                   + .23 * cos(x * 5. + 2. * y - time * .27);
        float bank = 1. - smoothstep(.04, .82, height - .14 * roll + .044 * layer);
        density += (1. - density) * bank * .27;
    }
    return mix(sky, vec3(.53,.49,.69), density * (.54 + .46 * strength));
}

vec3 paint(vec2 p, float strength) {
    vec3 night = mix(vec3(.092,.077,.154),vec3(.158,.139,.245),uv.y);
    float seed;
    vec2 q = tile(p + vec2(time * 25., 0.), 181., seed);
    q.y += 27. * sin(seed + time);
    q = turn(.28 * sin(seed + time * .6)) * q * (.94 + .16 * sin(seed));
    q.x = abs(q.x);
    q.y += q.x * (.22 + .37 * sin(5. * time + seed));
    float wing = length((q - vec2(20.,7.)) * vec2(.83,1.)) - 17.;
    float scallop = length(vec2(mod(q.x-4.,13.) - 6.5,q.y - 9.));
    wing = max(wing,max(8.8 - scallop,q.y - 4.));
    float ears = max(abs(q.x-3.) + .29 * (-q.y) - 4., -q.y - 13.);
    float bat = min(wing,min(max(ears,q.y+4.),length(q * vec2(1.4,.78)) - 7.));
    // Moonlit rim keeps the silhouettes distinct against a dark sky.
    float rim = disk(abs(bat),1.25);
    vec3 velvet = mix(vec3(.015,.009,.04),vec3(.62,.55,.82),.72 * rim);
    night = mix(night,velvet,(.24 + .76 * strength) * disk(bat,1.2));
    return groundFog(night,p,strength);
}
