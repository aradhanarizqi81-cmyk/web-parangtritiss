import { forwardToLaravel, readJsonBody } from "@/lib/api/bff";
import type { Promo } from "@/lib/reports/types";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, context: Context) {
  const { id } = await context.params;
  const body = await readJsonBody(request);

  if (!body) {
    return Response.json({ message: "Format permintaan tidak valid." }, { status: 400 });
  }

  return forwardToLaravel<{ data: Promo }>(
    request,
    `/api/v1/admin/promos/${encodeURIComponent(id)}`,
    { method: "PUT", body },
  );
}

export async function DELETE(request: Request, context: Context) {
  const { id } = await context.params;

  return forwardToLaravel<{ message: string }>(
    request,
    `/api/v1/admin/promos/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}
