import { writeFile } from "fs/promises";

const BASE_URL = "https://api.rezultatevot.ro/api/counties";
const ballotId = 116;

async function downloadCounties() {
    const url = `${BASE_URL}/?BallotId=${ballotId}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed downloading counties`);

    const json = await res.json();

    await writeFile(
        "counties.json",
        JSON.stringify(json, null, 2)
    );

    console.log(`✓ Downloaded counties`);
}

async function main() {
    console.log(`Downloading counties for ballot ${ballotId}`);
    await downloadCounties();

    console.log("Done.");
}

main();