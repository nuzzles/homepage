// Satin bands with a rolled highlight, a darker selvedge and square-cut tails.
vec3 satin(float across, float along) {
    float shine = .48 + .24 * cos(along * .17) + .18 * cos(across*.49 + along*.08);
    shine -= .24 * smoothstep(4.,6.,abs(across));
    return mix(vec3(.80,.22,.46), vec3(1.,.70,.82), shine);
}

vec3 paint(vec2 p, float strength) {
    float opacity = .29 * strength;
    float silk = uv.y + .11 * sin(uv.x * 6. + time * .36);
    vec3 bg = mix(vec3(1.,.966,.968), vec3(1.,.87,.915), .5 + .5 * sin(silk * 6.));
    float seed;
    vec2 q = tile(p + vec2(0., time * 7.), 184., seed);
    q += vec2(19.*sin(seed),24.*cos(seed));
    q = turn(.2 * sin(time * .5 + seed)) * q / (1. + .17*cos(seed));
    q.y -= 3.;
    // The two straight tails meet the loop at its tangents.
    vec2 v = q + vec2(0.,18.);
    float radial = length(v) - 15.;
    float loop = abs(radial) - 5.8;
    if (v.y < 7.5) return mix(bg,satin(radial,v.y-7.5),opacity*disk(loop,0.));
    vec2 tangentPoint = vec2(12.99,7.5);
    for (int i=0; i<2; i++) {
        vec2 tail = turn(.523599) * (v - tangentPoint);
        float d = max(abs(tail.x) - 5.8, tail.y - 54.);
        vec3 cloth = satin(tail.x,tail.y);
        if (i==0) cloth *= .83 + .17*smoothstep(4.,15.,abs(tail.y-29.));
        bg = mix(bg,cloth,opacity*disk(d,0.));
        v.x = -v.x;
    }
    return bg;
}
