import assert from "node:assert/strict";
import test from "node:test";
import { formatInText, formatReference } from "./abnt.ts";
import type { Reference, Source } from "./types.ts";

const source: Source = {
  id: "SRC-TESTE",
  version: "1",
  status: "CANDIDATE",
  updatedAt: "2026-11-27",
  source_type: "OFFICIAL_LAW",
  title: "Lei nº 7.498, de 25 de junho de 1986",
  authority: "Diário Oficial da União",
  authors: [{ surname: "Silva", givenName: "Maria" }],
  place: "Brasília, DF",
  year: "1986",
  locator: { uri: "https://www.planalto.gov.br/ccivil_03/leis/l7498.htm", pinpoint: "art. 11" },
  rights: "UNKNOWN",
  jurisdiction: "BR",
  retrievedAt: "2026-11-27",
  language: "pt-BR",
  tags: [],
};

const reference: Reference = {
  id: "REF-TESTE",
  sourceId: source.id,
  citationStyle: "ABNT_6023_2018",
  citationType: "LEGAL",
  locator: "art. 11",
  accessedAt: "2026-11-27",
  rightsStatus: "UNKNOWN",
};

test("referência e citação carregam o pinpoint normativo", () => {
  const listed = formatReference(source, reference);
  assert.match(listed, /BRASIL/);
  assert.match(listed, /art\. 11/);
  const inText = formatInText(source, { ...reference, citationType: "PARAPHRASE" });
  assert.match(inText, /SILVA, 1986, art\. 11/);
});
