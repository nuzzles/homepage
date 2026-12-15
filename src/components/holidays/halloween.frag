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

// Wrap a soft key light and a violet rim around a rounded cross section.
vec3 velvet(vec2 p, vec2 radius, vec3 dye) {
    vec2 xy = p / radius;
    vec3 n = normalize(vec3(xy, sqrt(max(.001, 1. - dot(xy,xy)))));
    float diffuse = max(0., dot(n,vec3(-.48,-.68,.55)));
    float gloss = pow(max(0., dot(n,vec3(-.28,-.42,.86))), 12.);
    return dye * (.47 + .91 * diffuse) + vec3(.48,.39,.68) * (.38 * gloss + .6 * pow(1.-n.z, 3.));
}

vec3 paint(vec2 p, float strength) {
    vec3 night = mix(vec3(.092,.077,.154),vec3(.158,.139,.245),uv.y);
    float seed;
    vec2 q = tile(p + vec2(time * 25., 0.), 193., seed);
    q.y += 26. * sin(seed + time);
    q = turn(.24 * sin(seed + time * .6)) * q * (.95 + .15 * sin(seed));
    if (dot(q,q) > 2401.) return groundFog(night,p,strength);

    vec3 bat = night;
    vec2 v = vec2(abs(q.x),q.y);
    // Fold three scalloped panels about the shoulder on each downstroke.
    float beat = sin(5. * time + seed);
    vec2 w = turn(-.27 - .43 * beat) * (v - vec2(6.,0.));
    w.x /= .94 - .09 * beat;
    float reach = clamp(w.x/34.,0.,1.);
    float top = 1. - 14. * sqrt(max(0.,1.-pow(abs(2.*reach-1.),2.)));
    float panel = fract(reach * 3.);
    float bottom = 12. - 11. * reach - 5. * sqrt(max(0.,4.*panel*(1.-panel)));
    float edge = max(max(top-w.y,w.y-bottom),max(-w.x,w.x-34.));
    float across = (w.y-top)/max(1.,bottom-top);
    vec3 membrane = velvet(vec2(panel-.5,across-.5),vec2(.65,.58),vec3(.31,.22,.53));
    membrane += vec3(.4,.31,.54) * disk(abs(top-w.y),1.3);
    bat = mix(bat,membrane,disk(edge,0.));

    vec3 fur = vec3(.24,.18,.38);
    vec2 ear = turn(.36) * (v - vec2(6.,-10.));
    float taper = max(.1,3.5 + .36*ear.y);
    float tip = length(ear/vec2(taper,7.));
    bat = mix(bat,velvet(ear,vec2(taper,7.),fur),disk(tip*5.,5.));
    bat = mix(bat,vec3(.76,.44,.6),disk(length(ear/vec2(taper*.52,4.))*3.,3.));
    vec2 body = q - vec2(0.,4.);
    bat = mix(bat,velvet(body,vec2(6.6,9.),fur),disk(length(body*vec2(1.36,1.)),9.));
    vec2 head = q + vec2(0.,3.);
    bat = mix(bat,velvet(head,vec2(9.,8.),fur),disk(length(head*vec2(.89,1.)),8.));
    bat = mix(bat,vec3(1.,.79,.42),disk(length(v-vec2(3.7,-3.)),1.48));
    return groundFog(mix(night,bat,.12+.88*strength),p,strength);
}
