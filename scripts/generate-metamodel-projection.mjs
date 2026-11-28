#!/usr/bin/env node
/** Run after npm ci: node --experimental-strip-types scripts/generate-metamodel-projection.mjs
 * Prints exact JSON projection; no source rewrite or production connection.
 */
import {openMigrated} from "./lib/migrated-pglite.mjs";
import {deriveMetamodelProjection} from "./lib/metamodel-projection.mjs";
import {metamodel} from "../src/lib/metamodel.ts";
const names=Object.entries(metamodel).filter(([k])=>k!=="notStored"&&k!=="catalogProjection").flatMap(([,rows])=>rows.map(r=>r.entity));
const {db}=await openMigrated();
try {
 const result=await deriveMetamodelProjection(db,names);
 process.stdout.write(JSON.stringify({schemaVersion:1,scope:"LOCAL_ROOT_MIGRATION_PROJECTION",status:"CANDIDATE_HOLD",...result},null,2)+"\n");
} finally {await db.close();}
