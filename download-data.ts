import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { stringify } from "csv-stringify/sync";

const BASE_URL = "https://api.rezultatevot.ro";
const ballotId = 114;
const OUTPUT_DIR = `./results/ballot-${ballotId}`;

async function loadCounties(): Promise<{ id: number, name: string }[]> {
    const data = await readFile(path.join(OUTPUT_DIR, "counties.json"), "utf-8");
    return JSON.parse(data);
}

async function download(id: number): Promise<any[]> {
    const url = `${BASE_URL}/api/winners/localities?BallotId=${ballotId}&CountyId=${id}`;
    const filePath = path.join(OUTPUT_DIR, `${id}.json`);

    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed ${id}`);

    const json = await res.json(); // already parsed

    await writeFile(filePath, JSON.stringify(json, null, 2));
    console.log(`✓ ${id}`);

    return json;
}

async function writeCSV(data: any[]) {
    const output = stringify(
        data.map((w, index) => ({
            localityId: w.localityId,
            id: w.id,
            validVotes: w.validVotes,

            winner_name: w.winner.name,
            winner_shortName: w.winner.shortName,
            winner_partyColor: w.winner.partyColor,
            winner_votes: w.winner.votes,
            winner_party_id: w.winner?.party?.id,
            winner_party_name: w.winner?.party?.name,
            winner_party_shortName: w.winner?.party?.shortName,
            winner_party_logoUrl: w.winner?.party?.logoUrl,
            winner_party_color: w.winner?.party?.color,
            winner_party_alias: w.winner?.party?.alias,
        })),
        {
            header: true,
            quoted: true,
            columns: {
                localityId: "localityId",
                id: "candidate_id",
                validVotes: "validVotes",
                winner_name: "winner_name",
                winner_shortName: "winner_shortName",
                winner_partyColor: "winner_partyColor",
                winner_votes: "winner_votes",
                winner_party_id: "winner_party_id",
                winner_party_name: "winner_party_name",
                winner_party_shortName: "winner_party_shortName",
                winner_party_logoUrl: "winner_party_logoUrl",
                winner_party_color: "winner_party_color",
                winner_party_alias: "winner_party_alias",
            },
        }
    );
    const filePath = path.join(OUTPUT_DIR, "winners.csv");

    await writeFile(filePath, output, "utf8");
}

// Example usage

async function main() {
    console.log(`Downloading results for ballot ${ballotId}`);
    await mkdir(OUTPUT_DIR, { recursive: true });
    const counties = await loadCounties();

    const results = await Promise.allSettled(counties.map(c => download(c.id)));

    // Only take fulfilled results
    const winners = results
        .filter(r => r.status === "fulfilled")
        .flatMap(r => (r as PromiseFulfilledResult<any[]>).value)
        .map(winner => ({ localityId: winner.id, ...winner }));

    await writeFile(path.join(OUTPUT_DIR, "winners.json"), JSON.stringify(winners, null, 2));

    await writeCSV(winners);

    console.log("Done.");
}

main();