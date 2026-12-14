import { forwardToLaravel, readJsonBody } from "@/lib/api/bff";
import type { Promo } from "@/lib/reports/types";

export async function GET(request: Request) {
  return forwardToLaravel<{ data: Promo[] }>(
    request,
    "/api/v1/admin/promos",
  );
}

export async function POST(request: Request) {
  const body = await readJsonBody(request);

  if (!body) {
    return Response.json({ message: "Format permintaan tidak valid." }, { status: 400 });
  }

  return forwardToLaravel<{ data: Promo }>(
    request,
    "/api/v1/admin/promos",
    { method: "POST", body },
  );
}
