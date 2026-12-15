vec3 paint(vec2 p) {
    vec2 grid = (p + vec2(11., -5.) * time) / 125.;
    grid.x += grid.y * .5;
    vec2 q = fract(grid);
    float facet = dot(floor(grid), vec2(1.7,.8)) + step(1., q.x + q.y);
    return .906 + .073 * cos(facet + vec3(.2,2.,4.) + time * .221);
}
