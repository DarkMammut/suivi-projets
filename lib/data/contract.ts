import { notFound } from "next/navigation";
import { getDatabase } from ".";

export async function getContract(params: Promise<{ id: string }>) {
  const { id } = await params;
  const db = await getDatabase();
  const contract = db.marches.find((m) => String(m.id) === id);
  if (!contract) notFound();
  return { db, contract };
}
