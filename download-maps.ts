import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

async function loadCounties(): Promise<{ id: number, name: string }[]> {
    const data = await readFile("./counties.json", "utf-8");
    return JSON.parse(data);
}

const BASE_URL = "https://rezultatevot-map-files.s3.eu-central-1.amazonaws.com";
const OUTPUT_DIR = "./geojson";

async function download(id: number) {
    const url = `${BASE_URL}/localities_${id}.geojson`;
    const filePath = path.join(OUTPUT_DIR, `${id}.geojson`);

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed ${id}`);

    const json = await res.json();

    await writeFile(
        filePath,
        JSON.stringify(json, null, 2)
    );

    console.log(`✓ ${id}`);
}

async function main() {
    await mkdir(OUTPUT_DIR, { recursive: true });
    const counties = await loadCounties();
    await Promise.allSettled(counties.map(c => c.id).map(download));

    console.log("Done.");
}

main();