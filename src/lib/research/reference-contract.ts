import type { ReferenciaContrato } from "../tools/contracts.ts";
import type { Reference, Source } from "./types.ts";

export function toReferenceContract(source: Source, reference: Reference): ReferenciaContrato {
  const row: ReferenciaContrato = {
    schema_version: "0.1.0",
    canonical_id: reference.id,
    version: source.version,
    status: "CANDIDATE",
    updated_at: reference.accessedAt,
    provenance_refs: [source.id],
    source_id: reference.sourceId,
    citation_style: reference.citationStyle,
    direct_uri: reference.directUri || source.locator.uri,
    citation_type: reference.citationType,
    locator: reference.locator || source.locator.pinpoint,
    accessed_at: reference.accessedAt,
    rights_status: reference.rightsStatus,
  };
  if (!row.schema_version || !row.canonical_id || !row.version || !row.status || !row.updated_at) {
    throw new Error("referência sem identidade");
  }
  if (!row.provenance_refs.length || !row.source_id || !row.citation_style || !row.direct_uri) {
    throw new Error("referência sem fonte");
  }
  if (!row.citation_type || !row.locator || !row.accessed_at || !row.rights_status) {
    throw new Error("referência sem localização");
  }
  if (row.status === "RELEASED") throw new Error("referência não entra em release por este leitor");
  return row;
}
