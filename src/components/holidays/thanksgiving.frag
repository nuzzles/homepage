vec3 paint(vec2 p) {
    vec3 bg = mix(vec3(1.,.96,.82),vec3(.96,.77,.57),uv.y);
    float seed;
    vec2 q = tile(p - vec2(time * 11.,time * 19.), 153.,seed);
    q.x += 19. * sin(time * .78 + seed);
    q = turn(seed + time * .41) * q;
    float angle = atan(q.x,-q.y);
    float edge = 16. + 6. * cos(5. * angle) + 2. * cos(10. * angle) + 5. * cos(angle) + 1.6 * cos(19. * angle);
    vec3 leaf = mix(vec3(.96,.63,.19),vec3(.77,.29,.11),.5 + .5 * cos(seed));
    float stem = max(abs(q.x) - 1.35, abs(q.y - 13.) - 17.);
    float veins = abs(mod(q.y + abs(q.x) * .65, 8.) - 4.);
    leaf += .14 * disk(veins,.55);
    return mix(bg,leaf,.68 * disk(min(length(q) - edge,stem),0.));
}
