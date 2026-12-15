vec3 paint(vec2 p) {
    float silk = uv.y + .16 * sin(uv.x * 6. + time * .36);
    vec3 bg = mix(vec3(1.,.95,.96), vec3(1.,.72,.82), .5 + .5 * sin(silk * 9.));
    float seed;
    vec2 q = tile(p + vec2(0., time * 7.), 195., seed);
    q = turn(.22 * sin(time * .5 + seed)) * q;
    // A folded ribbon with one tail crossing in front of the other.
    float loop = abs(length(vec2(q.x,(q.y + 18.) * .83)) - 14.);
    float left = abs(q.x + .58 * (q.y - 6.));
    float right = abs(q.x - .58 * (q.y - 6.));
    float d = q.y < -18. ? loop : min(left,right);
    float edge = max(d - 4., q.y - 36. + .45 * mod(abs(q.x), 8.));
    return mix(bg, mix(vec3(.94,.39,.6), vec3(.81,.17,.46), disk(right,4.)), .55 * disk(edge,0.));
}
