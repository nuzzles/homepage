// A folded blade with a raised midrib, curving secondary veins and lobed edges.
vec3 paint(vec2 p, float strength) {
    vec3 bg = mix(vec3(1.,.96,.84),vec3(.97,.79,.62),uv.y);
    vec3 sky = bg;
    float seed;
    vec2 q = tile(p - vec2(time * 11.,time * 19.), 151.,seed);
    q.x += 21. * sin(time * .78 + seed);
    q = turn(seed + time * .41) * q / (1. + .22 * cos(seed));
    float t = clamp((q.y + 35.) / 55., 0., 1.);
    q.x -= 4. * sin(t * 3.14);
    float width = 20. * pow(max(sin(t*3.14159),0.),.8);
    float across = abs(q.x);
    float vein = q.y + .73 * across + .008 * across * across;
    float ridge = cos(.61 * vein);
    float edge = max(across - width * (.87 + .14*ridge),abs(q.y+7.5)-27.5);
    float stem = max(abs(q.x-.13*(q.y-20.)) - 1.5,abs(q.y-26.)-9.);
    vec3 amber = mix(vec3(1.,.63,.08),vec3(.82,.245,.082),.5+.5*cos(seed*3.));
    float fold = .16 * tanh(-q.x*.7) + .14 * sin(.61 * vein);
    vec3 leaf = amber * (.97 + fold - .28*pow(across / max(width,1.),2.));
    leaf += vec3(.29,.20,.08) * max(disk(across,1.),disk(abs(mod(vein+5.15,10.3)-5.15),.55));
    leaf += .15 * smoothstep(-2.,0.,edge);
    bg = mix(bg,vec3(.55,.28,.09),disk(stem,0.));
    return mix(sky,clamp(mix(bg,leaf,disk(edge,0.)),0.,1.),strength);
}
