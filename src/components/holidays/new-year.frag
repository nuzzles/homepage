// Each burst has two shells of embers. Evaluate the closest angular sector
// of each shell so a dense spray needs no loop over individual particles.
float randomUnit(float x) {
    return fract(sin(x*37.451)*4723.32);
}

vec3 shell(vec2 q, float seed, float t, float count, float radius, vec3 dye) {
    float growth = 1. - exp(-4.6*t);
    // Older particles fall faster. The varying drop bends the tails inward.
    q.y -= 42.*t*t * smoothstep(0.,radius,length(q));
    float stepAngle = 6.2831853/count;
    float sector = floor((atan(q.y,q.x)+seed)/stepAngle+.5);
    float id = mod(sector,count) + seed*6.7;
    vec2 ray = turn(sector*stepAngle-seed) * q;
    float variation = randomUnit(id);
    float r = radius * (.69+.31*variation) * growth;
    float behind = r-ray.x;
    float extent = 3.+(.32+.36*randomUnit(id+3.))*r;
    float taper = clamp(1.-behind/extent,0.,1.);
    float distanceToTip = length(vec2(behind,ray.y));
    float flecks = smoothstep(.15,.89,sin(behind*1.36+id*9.+t*15.));
    float light = exp(-.38*distanceToTip);
    float trail = exp(-abs(ray.y)*1.25)*taper*step(0.,behind);
    float decay = 1.-smoothstep(.26+.18*variation,.65+.35*variation,t);
    vec3 sparks = mix(dye,vec3(1.,.96,.79),.39*taper);
    return smoothstep(0.,.045,t)*decay*(dye*trail*.56 + sparks*(light*1.56 + trail*flecks*.85));
}

vec3 paint(vec2 p, float strength) {
    vec3 sky = mix(vec3(.032,.046,.127),vec3(.11,.155,.286),uv.y);
    float seed;
    vec2 star = tile(p,47.,seed) + 19.*sin(vec2(seed,seed*2.7));
    sky += vec3(.95,.91,.78) * disk(length(star),1.) * (.29+.23*sin(1.6*time+seed))*strength;

    vec2 q = tile(p,282.,seed);
    float cycle = time*.235 + randomUnit(seed+2.) + .32;
    seed += floor(cycle)*9.71;
    q += vec2(24.*sin(seed*5.),12.+21.*cos(seed*8.));
    float t = fract(cycle);
    vec3 gold = vec3(1.,.58,.18);
    vec3 tint = mix(vec3(.37,.88,1.),vec3(1.,.29,.49),step(.5,randomUnit(seed+7.)));
    if (randomUnit(seed+13.) > .58) tint = gold;
    vec3 light = vec3(0.);
    if (t < .21) {
        float u = t/.21;
        float launchFade = 1.-smoothstep(90.,115.,q.y);
        q.y -= 96.*(1.-u)*(1.-.48*u);
        q.x += .11*q.y + 6.*sin(u*3.14159);
        light = gold * (1.9*exp(-.38*length(q)) + step(0.,q.y)*exp(-abs(q.x)-.065*q.y));
        light *= smoothstep(0.,.07,t) * launchFade;
    } else {
        float age = (t-.21)/.79;
        float r = length(q);
        float bloom = exp(-7.*age);
        light = tint*(.35*exp(-.018*r)*bloom + 1.6*exp(-.17*r)*bloom);
        light += shell(q,seed,age,38.,108.,tint);
        light += shell(q,seed+1.73,max(0.,age-.082),23.,64.,gold)*smoothstep(.082,.12,age);
        light *= 1.-smoothstep(91.,112.,r);
    }
    return sky + (1.-exp(-light))*strength;
}
