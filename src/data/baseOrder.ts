import rawOrderJson from "./order.json";
import type { RawOrderPayload } from "@/domain";

export const BASE_ORDER: RawOrderPayload = rawOrderJson as RawOrderPayload;

export function resolvePublicAssetUrl(assetPath: string, baseUrl: string = import.meta.env.BASE_URL): string {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  const normalizedPath = assetPath.startsWith("/") ? assetPath.slice(1) : assetPath;
  return `${normalizedBase}${normalizedPath}`;
}
