# Install dependencies
```bash
pnpm install
```

# Meging localities
```bash
npm install -g geojson-merge
geojson-merge geojson/*.geojson > merged-romania.geojson
```


# Convert geojson to topojson
```bash
npm install -g topojson-server
geo2topo merged-romania.geojson > romania.topojson
```