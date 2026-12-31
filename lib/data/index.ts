import { connection } from "next/server";
import { mockDatabase } from "./mock";
import type { Database } from "./types";

// Point d'accès unique aux données : à remplacer par les requêtes SQLite.
export async function getDatabase(): Promise<Database> {
  return mockDatabase;
}

// Les statuts et alertes dépendent du jour : la date est lue à chaque requête.
export async function getToday(): Promise<string> {
  await connection();
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
}
