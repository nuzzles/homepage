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
    vec3 night = mix(vec3(.152,.132,.226),vec3(.203,.179,.29),uv.y);
    float seed;
    vec2 q = tile(p + vec2(time * 25., 0.), 193., seed);
    q.y += 26. * sin(seed + time);
    q = turn(.24 * sin(seed + time * .6)) * q * (.95 + .15 * sin(seed));
    if (dot(q,q) > 2401.) return groundFog(night,p,strength);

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

    vec2 ear = turn(.36) * (v - vec2(6.,-10.));
    float taper = max(.1,3.5 + .36*ear.y);
    float ears = length(ear/vec2(taper,7.)) * 5. - 5.;
    float body = length((q - vec2(0.,4.))*vec2(1.36,1.)) - 9.;
    float head = length((q + vec2(0.,3.))*vec2(.89,1.)) - 8.;
    float silhouette = min(min(edge,ears),min(body,head));
    vec3 bat = mix(night,vec3(.014,.009,.028),disk(silhouette,0.));

    // A warm halo falls off around each amber eye.
    vec2 eye = v - vec2(3.7,-3.);
    bat += vec3(.92,.25,.025) * exp(-dot(eye,eye) * .105);
    bat = mix(bat,vec3(1.,.87,.46),disk(length(eye),1.55));
    return groundFog(mix(night,bat,strength),p,strength);
}
