"""Build optional city walking paths from a local Kazakhstan OSM PBF extract.
Run from the repository root with Python 3.12 + osmium, networkx and shapely.
Usage: python scripts/build-city-network.py /path/to/kazakhstan.osm.pbf
"""
import argparse
import json
import math
from pathlib import Path

import networkx as nx
import osmium
from shapely.geometry import LineString

ROOT = Path(__file__).resolve().parents[1] / 'src' / 'city'
ALLOWED = {'footway','pedestrian','path','steps','living_street','residential','unclassified','service','tertiary','secondary','primary','tertiary_link','secondary_link','primary_link','track'}
RESTRICTED = {'private','no','customers','delivery','permit','military'}
FOOT = {'footway','pedestrian','path','steps','living_street'}

def distance(a,b):
    lat1,lon1=a; lat2,lon2=b
    dy=math.radians(lat2-lat1); dx=math.radians(lon2-lon1)
    h=math.sin(dy/2)**2+math.cos(math.radians(lat1))*math.cos(math.radians(lat2))*math.sin(dx/2)**2
    return 12742000*math.asin(min(1,math.sqrt(h)))

def screen(point):
    lat,lon=point
    return (((lon+180)/360*16384-11441)*256,((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*16384-5474)*256)

class Region(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.nodes={}; self.graph=nx.DiGraph(); self.pedestrian=set()
    def node(self,node):
        lat=node.location.lat; lon=node.location.lon
        if not (50.98<lat<51.26 and 71.25<lon<71.64):return
        if node.tags.get('foot',node.tags.get('access','')) in RESTRICTED:return
        if node.tags.get('barrier') in {'wall','fence','retaining_wall'}:return
        self.nodes[node.id]=(lat,lon)
    def way(self,way):
        tags=way.tags; h=tags.get('highway')
        if h not in ALLOWED or tags.get('area')=='yes' or tags.get('foot',tags.get('access','')) in RESTRICTED:return
        if tags.get('service')=='driveway' or (h in {'primary','secondary','tertiary'} and tags.get('sidewalk') in {'separate','no','none'}):return
        prev=None; direction=tags.get('oneway:foot')
        for ref in way.nodes:
            n=ref.ref
            if n not in self.nodes:
                prev=None; continue
            if h in FOOT:self.pedestrian.add(n)
            if prev is not None:
                meters=distance(self.nodes[prev],self.nodes[n])
                if meters<=0:
                    prev=n; continue
                if direction!='-1':self.graph.add_edge(prev,n,weight=meters)
                if direction not in {'yes','true','1'}:self.graph.add_edge(n,prev,weight=meters)
            prev=n

def build(pbf):
    r=Region();r.apply_file(str(pbf))
    allowed=max(nx.strongly_connected_components(r.graph),key=len)
    candidates=sorted(allowed&r.pedestrian)
    catalog=json.loads((ROOT/'catalog.json').read_text())
    old=json.loads((ROOT/'walks.json').read_text())
    locations={};approaches={};snap={}
    for v in catalog:
        pos=(v['lat'],v['lng']);vid=v['id']
        n0=old['approaches'].get(vid,{}).get('node')
        n=n0 if n0 in allowed and distance(pos,r.nodes[n0])<220 else min(candidates,key=lambda n:distance(pos,r.nodes[n]))
        d=distance(pos,r.nodes[n])
        if d>220:continue
        snap[vid]=n; locations[vid]={'lat':pos[0],'lon':pos[1]}
        approaches[vid]={'node':n,'lat':r.nodes[n][0],'lon':r.nodes[n][1],'offsetMeters':round(d)}
    paths={}
    for vid,start in snap.items():
        pred,dist=nx.dijkstra_predecessor_and_distance(r.graph,start)
        for dest,end in snap.items():
            key=vid+'>'+dest
            if vid==dest or key in old['paths'] or end not in dist:continue
            route=[end]
            while route[-1]!=start:route.append(min(pred[route[-1]]))
            coords=[screen(r.nodes[n]) for n in reversed(route)]
            if len(coords)<2:coords=coords*2
            simple=LineString(coords).simplify(0.85)
            paths[key]={'meters':max(0,round(dist[end])),'geometry':[[round(x,1),round(y,1)] for x,y in simple.coords]}
    data={'locations':locations,'approaches':approaches,'paths':paths}
    (ROOT/'network-extra.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
    print('Road graph',len(r.graph),'nodes;',len(snap),'approaches;',len(paths),'extra directed paths.')

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('pbf',type=Path);build(parser.parse_args().pbf)
