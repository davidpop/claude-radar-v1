import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { distance, bearing, destination } from './geo.js';

const near = (x, y, tol) => assert.ok(Math.abs(x - y) <= tol, `${x} != ${y} (±${tol})`);
const paris = { lat: 48.8566, lon: 2.3522 }, lyon = { lat: 45.764, lon: 4.8357 };

near(distance(paris, lyon), 391500, 1500);
assert.equal(distance(paris, paris), 0);
near(bearing({ lat: 0, lon: 0 }, { lat: 0, lon: 1 }), 90, 1e-6);
near(bearing({ lat: 0, lon: 0 }, { lat: -1, lon: 0 }), 180, 1e-6);

for (const from of [paris, { lat: -17, lon: 179.999 }]) // le second franchit l'antiméridien
  for (const brg of [10, 100, 190, 280]) {
    const p = destination(from, brg, 750);
    near(distance(from, p), 750, 0.01);
    near(bearing(from, p), brg, 0.01);
    assert.ok(p.lon >= -180 && p.lon < 180);
  }
// parseCoords vit dans index.html
const src = readFileSync(new URL('./index.html', import.meta.url), 'utf8').match(/function parseCoords[\s\S]*?\n}/)[0];
const parseCoords = new Function(src + '; return parseCoords;')();
for (const ok of ['48.8584, 2.2945', '48.8584,2.2945', '(48.8584, 2.2945)', '48,8584 2,2945', '48,8584, 2,2945', '48.8584 ; 2.2945', `48°51'30.24"N 2°17'40.2"E`]) {
  const p = parseCoords(ok);
  near(p.lat, 48.8584, 1e-6); near(p.lon, 2.2945, 1e-6);
}
assert.deepEqual(parseCoords('-33.9, -70.5'), { lat: -33.9, lon: -70.5 });
near(parseCoords(`33°54'S 70°30'O`).lon, -70.5, 1e-9);
for (const bad of ['', '48.85', '48,85', '91.5, 2', '48.5, 181', 'Paris', '48.8584, 2.2945, 3', 'https://maps.app.goo.gl/x']) assert.equal(parseCoords(bad), null, bad);
console.log('geo OK');
