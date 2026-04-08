import fs from "fs";

/**
 * Generates an HTML file for the electoral map and writes it to disk.
 * @param ballotId - The ballot ID to include in the folder name
 * @param fileName - The name of the HTML file to create
 */
export function generateHtmlFile(ballotId: string | number, fileName: string) {
    // HTML content
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Electoral map</title>
<style>
* { margin:0; padding:0; box-sizing:border-box; }
body { display:grid; place-items:center; height:100vh; }
#svg_container { width:80vw; height:100%; }
.romania { width:100%; height:100%; }
.merged-romania { fill: gray; }
</style>
</head>
<body>
<div id="buttons">
    <button id="downloadSVG">Download SVG</button>
    <button id="downloadTopo">Download TopoJSON</button>
    <button id="downloadWinners">Download Winners JSON</button>
</div>
<div id="svg_container"></div>
<script type="module">
import "./lib/d3.v7.js";
import "./lib/topojson-client.js";

const canvas = { w:10000, h:10000 };

async function init() {
    const romanian = await d3.json('./romania.topojson');
    const winners = await d3.json('./results/ballot-${ballotId}/winners.json');
    const winnersMap = winners.reduce((acc, curr) => { acc[curr.localityId] = curr.winner.partyColor; return acc; }, {});
    console.log(winnersMap);

    const geoData = {};
    Object.keys(romanian.objects).forEach(key => geoData[key] = topojson.feature(romanian, key));

    const d3Projection = d3.geoIdentity()
        .reflectY(true)
        .fitSize([canvas.w, canvas.h], geoData['merged-romania']);

    const d3Path = d3.geoPath(d3Projection);

    const svgContainer = d3.select('#svg_container')
        .append('svg')
        .attr('viewBox', \`0 0 \${canvas.w} \${canvas.h}\`)
        .classed('romania', true)
        .on('click', downloadSVG);

    Object.keys(geoData).forEach(key => {
        const group = svgContainer.append('g').attr('class', key);
        group.selectAll('path')
            .data(geoData[key].features)
            .enter()
            .append('path')
            .attr('d', d3Path)
            .attr('fill', f => winnersMap[f.properties.id])
            .attr('stroke', '#333');
    });

    function downloadSVG() {
        const svg = document.querySelector('#svg_container svg');
        const serializer = new XMLSerializer();
        let source = serializer.serializeToString(svg);
        if (!source.match(/^<\?xml/)) {
            source = '<?xml version="1.0" standalone="no"?>' + source;
        }
        const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'romania-map.svg';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    function downloadFile(url, filename) {
        fetch(url)
            .then(response => response.blob())
            .then(blob => {
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            });
    }

    document.getElementById('downloadTopo').addEventListener('click', () => downloadFile(topoUrl, 'romania.topojson'));
    document.getElementById('downloadSVG').addEventListener('click', downloadSVG);
    document.getElementById('downloadWinners').addEventListener('click', () => downloadFile(winnersUrl, 'winners.json'));
}

init();
</script>
</body>
</html>`;

    // Write the HTML file
    fs.writeFileSync(fileName, htmlContent, { encoding: "utf-8" });
    console.log(`HTML file generated: ${fileName}`);
}

const ballotId = 114;
generateHtmlFile(ballotId, `election-map-${ballotId}.html`);