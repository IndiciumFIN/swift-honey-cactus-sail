/** Exact positive PostgreSQL signed BIGINT transport; never round through JS Number. */
export const POSTGRES_BIGINT_MAX = "9223372036854775807";
export function isPositiveVersionDecimal(value:unknown):value is string {
 return typeof value==="string"&&value.length>=1&&value.length<=19&&
 /^[1-9][0-9]*$/.test(value)&&!/[\r\n]/.test(value)&&
 (value.length<19||value<=POSTGRES_BIGINT_MAX);
}
/** Legacy numeric transport remains supported only within its original int32 range.
 * Wider inputs must be canonical decimal strings. No coercion of arbitrary values.
 */
export function normalizeManifestVersion(value:unknown):string|null {
 if(isPositiveVersionDecimal(value))return value;
 if(typeof value==="number"&&Number.isInteger(value)&&value>=1&&value<=2147483647)return String(value);
 return null;
}
