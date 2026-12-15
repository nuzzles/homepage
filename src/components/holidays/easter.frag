vec3 paint(vec2 p, float strength) {
    vec3 sky = mix(vec3(.81,.93,1.),vec3(.99,.94,.83),uv.y);
    float seed;
    vec2 q = tile(p + vec2(time * 7., 0.), 157., seed);
    q.x += 18.*sin(seed);
    q.y += 18.*cos(seed) + sin(seed + time * .8) * 15.;
    q = turn(.35 * cos(seed + time * .4)) * q / (31. + 6.*cos(seed));
    q.x *= 1.34 - .22*q.y;
    float radius = length(q);
    vec3 normal = vec3(q,sqrt(max(0.,1.-dot(q,q))));
    vec3 dye = .71 + .26 * cos(seed * 4. + vec3(.3,2.4,4.5));
    float longitude = atan(q.x,normal.z);
    float band = q.y + .11 * cos(7. * longitude) + .1*normal.z;
    float dotRow = length(vec2(mod(longitude,.46)-.23,abs(q.y+.1*normal.z)-.49));
    float icing = max(disk(abs(band)*32.,3.),disk(dotRow*32.,3.2));
    vec3 shell = mix(dye,vec3(1.,.98,.91),icing);
    shell *= .76 + .32 * dot(normal,vec3(-.44,-.59,.67));
    shell += .28 * pow(max(0.,dot(normal,vec3(-.27,-.36,.89))),24.);
    return mix(sky,shell,strength*disk(radius*32.,32.));
}
