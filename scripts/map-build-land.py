"""Build the detailed land backdrop for close-up route maps from world-atlas.

The input is supplied explicitly so this script never fetches changing data silently.

    python3 scripts/map-build-land.py <countries-50m.json> <output.geojson>

Every polygon of the source is kept, with or without an ISO code, so territories that the country asset
omits (Kosovo, Northern Cyprus, Somaliland) still draw as land. Features carry geometry only: this asset
is a backdrop, never a source of country identity.

Borders follow Ukraine's internationally recognised territory, as in map-build-geometry.py. The Crimea
polygon moves from Russia into Ukraine at the topology level, where it replaces their shared Perekop arc,
so no border line is left. Rings that cross the antimeridian are split by that script's routine.

The asset is served as immutable, so any change to its content needs a new revision suffix on its name
(`-r1`, `-r2`…).
"""
import importlib.util
import json
import sys
from pathlib import Path

PRECISION = 3
RUSSIA, UKRAINE = '643', '804'

spec = importlib.util.spec_from_file_location('geometry', Path(__file__).with_name('map-build-geometry.py'))
geometry = importlib.util.module_from_spec(spec)
spec.loader.exec_module(geometry)


def assign_crimea_to_ukraine(polygons, ring):
    west, south, east, north = geometry.CRIMEA
    inside = lambda polygon: all(west <= x <= east and south <= y <= north for x, y in ring(polygon[0]))
    crimea = [polygon for polygon in polygons[RUSSIA] if inside(polygon)]
    if len(crimea) != 1 or len(crimea[0]) != 1:
        raise ValueError('unexpected Crimea geometry')
    peninsula = crimea[0][0]
    for polygon in polygons[UKRAINE]:
        mainland = polygon[0]
        shared = [arc for arc in peninsula if ~arc in mainland]
        if len(shared) != 1:
            continue
        cut, join = peninsula.index(shared[0]), mainland.index(~shared[0])
        polygon[0] = mainland[:join] + peninsula[cut + 1:] + peninsula[:cut] + mainland[join + 1:]
        polygons[RUSSIA].remove(crimea[0])
        return
    raise ValueError('Crimea shares no single arc with Ukraine')


def main(topology_path, output_path):
    topology = json.loads(Path(topology_path).read_text())
    scale, translate = topology['transform']['scale'], topology['transform']['translate']
    decoded = []
    for arc in topology['arcs']:
        x = y = 0
        points = []
        for dx, dy in arc:
            x += dx
            y += dy
            points.append([round(x * scale[0] + translate[0], PRECISION),
                           round(y * scale[1] + translate[1], PRECISION)])
        decoded.append(points)

    def ring(indices):
        points = []
        for index in indices:
            segment = decoded[index] if index >= 0 else list(reversed(decoded[~index]))
            points.extend(segment if not points else segment[1:])
        return points

    items = topology['objects']['countries']['geometries']
    polygons = {index: [item['arcs']] if item['type'] == 'Polygon' else item['arcs']
                for index, item in enumerate(items)}
    for index, item in enumerate(items):
        if item.get('id') in (RUSSIA, UKRAINE):
            polygons[item['id']] = polygons[index]
    assign_crimea_to_ukraine(polygons, ring)

    features = []
    for index in range(len(items)):
        shape = {'type': 'MultiPolygon',
                 'coordinates': [[ring(part) for part in polygon] for polygon in polygons[index]]}
        features.append({'type': 'Feature', 'properties': {}, 'geometry': geometry.split_geometry(shape)})
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    Path(output_path).write_text(json.dumps({'type': 'FeatureCollection', 'features': features},
                                            separators=(',', ':')))
    print(f'{len(features)} features, {sum(len(arc) for arc in decoded)} source points')


if __name__ == '__main__':
    main(*sys.argv[1:])
