float mist(vec2 p) {
    return sin(p.y + sin(p.x)) + .55 * sin(p.y*1.9 + 1.6*cos(p.x*1.4)) + .24 * cos(p.y*4. + sin(p.x*3.));
}

vec3 paint(vec2 p, float strength) {
    float fog = mist(p * vec2(.009,.024) + vec2(time*.24,0.));
    fog += .5 * mist(p * vec2(.014,.036) - vec2(time*.37,time*.09));
    vec3 night = mix(vec3(.092,.067,.18),vec3(.43,.33,.55),smoothstep(-2.,3.,fog + uv.y));
    float seed;
    vec2 q = tile(p + vec2(time * 25., 0.), 181., seed);
    q.y += 27. * sin(seed + time);
    q = turn(.28 * sin(seed + time * .6)) * q * (1.1 + .25 * sin(seed));
    q.x = abs(q.x);
    q.y += q.x * (.22 + .37 * sin(5. * time + seed));
    float wing = length((q - vec2(20.,7.)) * vec2(.83,1.)) - 17.;
    float scallop = length(vec2(mod(q.x-4.,13.) - 6.5,q.y - 9.));
    wing = max(wing,max(8.8 - scallop,q.y - 4.));
    float ears = max(abs(q.x-3.) + .29 * (-q.y) - 4., -q.y - 13.);
    float bat = min(wing,min(max(ears,q.y+4.),length(q * vec2(1.4,.78)) - 7.));
    night = min(night,vec3(.34 + .19 * strength));
    return mix(night,vec3(.043,.026,.082),strength * disk(bat,0.));
}
