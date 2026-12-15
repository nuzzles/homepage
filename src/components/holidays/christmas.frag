vec3 paint(vec2 p) {
    vec3 bg = mix(vec3(.73,.87,.9),vec3(.96,.99,.97),uv.y);
    float seed;
    vec2 fir = vec2(mod(p.x,107.) - 53.5, p.y - size.y + 38.);
    seed = floor(p.x / 107.) * 1.7;
    fir.y += 7. * sin(seed);
    float tree = abs(fir.x);
    for (int i=0; i<3; i++) {
        float y = fir.y + 38. - float(i) * 16.;
        float d = max(tree - .7 * y, y - 29. - float(i) * 5.);
        if (p.y > size.y - 100.) bg = mix(bg,vec3(.53,.74,.67),.67 * disk(d,0.));
    }
    vec2 q = tile(p - vec2(time * 6.,time * 21.),121.,seed);
    q.x += sin(time + seed) * 17.;
    float a = atan(q.y,q.x) + time * .28;
    float r = length(q);
    float line = abs(sin(3. * a)) * r / 3.;
    float branch = abs(line - (10. - r));
    float snow = disk(min(line,branch),1.1) * disk(r,15.);
    vec2 dust = tile(p - vec2(-time * 4.,time * 12.),54.,seed);
    return mix(bg,vec3(1.),max(snow,disk(length(dust),1.7 + sin(seed))));
}
