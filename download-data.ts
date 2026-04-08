import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

async function loadCounties(): Promise<{ id: number, name: string }[]> {
    const data = await readFile("./counties.json", "utf-8");
    return JSON.parse(data);
}

const BASE_URL = "https://api.rezultatevot.ro/api/ballot";
const ballotId = 116;

const OUTPUT_DIR = "./rezults";

async function download(id: number) {
    const url = `${BASE_URL}/?BallotId=116&Division=county&CountyId=${id}`;
    const filePath = path.join(OUTPUT_DIR, `${id}.json`);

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
    console.log(`Downloading results for ballot ${ballotId}`);
    await mkdir(OUTPUT_DIR, { recursive: true });
    const counties = await loadCounties();
    await Promise.allSettled(counties.map(c => c.id).map(download));

    console.log("Done.");
}

main();