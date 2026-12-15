vec3 paint(vec2 p) {
    vec3 bg = mix(vec3(.79,.73,.92),vec3(1.,.81,.55),smoothstep(.05,.95,uv.y));
    bg += vec3(.21,.22,.11) * disk(length(p - size * vec2(.69,.27)), 90.);
    float seed;
    vec2 q = tile(p + vec2(time * 20., 0.), 184., seed);
    q.y += 24. * sin(seed + time);
    q = turn(.26 * sin(seed + time * .6)) * q;
    q.x = abs(q.x);
    q.y += q.x * .18 * sin(4. * time + seed);
    float wing = max(length(q - vec2(13.,14.)) - 24., q.x - 33.);
    float scallop = length(vec2(mod(q.x,11.) - 5.5,q.y - 9.));
    wing = max(wing, max(8. - scallop, q.y - 6.));
    float ears = max(abs(q.x - 4.) + .35 * (-q.y) - 5., -q.y - 14.);
    float bat = min(wing, min(max(ears,q.y + 4.),length(q * vec2(1.4,.78)) - 7.));
    return mix(bg, vec3(.27,.19,.4), .45 * disk(bat,0.));
}
