import { mkdir, writeFile } from "fs/promises";
import path from "path";

const BASE_URL = "https://api.rezultatevot.ro/api/counties";

const ballotId = 114;
const OUTPUT_DIR = `./results/ballot-${ballotId}`;

async function downloadCounties() {
    const url = `${BASE_URL}/?BallotId=${ballotId}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed downloading counties`);

    const json = await res.json();

    await writeFile(
        path.join(OUTPUT_DIR, "counties.json"),
        JSON.stringify(json, null, 2)
    );

    console.log(`✓ Downloaded counties`);
}

async function main() {
    console.log(`Downloading counties for ballot ${ballotId}`);
    await mkdir(OUTPUT_DIR, { recursive: true });
    await downloadCounties();

    console.log("Done.");
}

main();