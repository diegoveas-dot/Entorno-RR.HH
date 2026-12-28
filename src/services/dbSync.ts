const SUPABASE_URL = 'https://lqimvztfsculufrjpkog.supabase.co';
const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxxaW12enRmc2N1bHVmcmpwa29nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg0NTY1MDEsImV4cCI6MjExNDAzMjUwMX0.VX0d42CRugUAWWewAY5alHcbOfJbMVtFQ4bvbCzUM9o';

const APP_PREFIX = 'admin:';
const REST_ENDPOINT = `${SUPABASE_URL}/rest/v1/app_storage`;

const SUPABASE_HEADERS = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  'Content-Type': 'application/json',
};

export async function fetchAllFromDB(): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(
      `${REST_ENDPOINT}?select=clave,valor&clave=like.${APP_PREFIX}*`,
      {
        method: 'GET',
        headers: SUPABASE_HEADERS,
      }
    );
    if (!res.ok) {
      console.error('Error leyendo Supabase:', res.status, await res.text());
      return null;
    }

    const rows = (await res.json()) as Array<{ clave: string; valor: unknown }>;
    const result: Record<string, unknown> = {};

    for (const row of rows) {
      const cleanKey = row.clave.startsWith(APP_PREFIX)
        ? row.clave.slice(APP_PREFIX.length)
        : row.clave;
      result[cleanKey] = row.valor;
      try {
        localStorage.setItem(cleanKey, JSON.stringify(row.valor));
      } catch {
        // Ignorar errores de cuota local
      }
    }

    return result;
  } catch (err) {
    console.error('Error de red con Supabase:', err);
    return null;
  }
}

export async function syncKeyToDB(
  key: string,
  value: unknown,
  action: 'merge' | 'replace' = 'merge'
): Promise<unknown> {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignorar errores de cuota
  }

  const dbKey = `${APP_PREFIX}${key}`;
  let finalValue = value;

  try {
    if (Array.isArray(value) && action !== 'replace') {
      const getRes = await fetch(
        `${REST_ENDPOINT}?select=valor&clave=eq.${encodeURIComponent(dbKey)}`,
        {
          method: 'GET',
          headers: SUPABASE_HEADERS,
        }
      );

      if (getRes.ok) {
        const existingRows = (await getRes.json()) as Array<{ valor: unknown }>;
        const existingArray = existingRows[0]?.valor;

        if (Array.isArray(existingArray)) {
          const mapById = new Map<unknown, unknown>();
          for (const item of existingArray) {
            if (item && typeof item === 'object' && 'id' in item) {
              mapById.set((item as { id: unknown }).id, item);
            }
          }
          for (const item of value) {
            if (item && typeof item === 'object' && 'id' in item) {
              mapById.set((item as { id: unknown }).id, item);
            }
          }
          finalValue = Array.from(mapById.values());
        }
      }
    }

    const upsertRes = await fetch(`${REST_ENDPOINT}?on_conflict=clave`, {
      method: 'POST',
      headers: {
        ...SUPABASE_HEADERS,
        Prefer: 'resolution=merge-duplicates,return=representation',
      },
      body: JSON.stringify([
        {
          clave: dbKey,
          valor: finalValue,
          actualizado_en: new Date().toISOString(),
        },
      ]),
    });

    if (!upsertRes.ok) {
      console.error('Error guardando en Supabase:', upsertRes.status, await upsertRes.text());
    } else {
      try {
        localStorage.setItem(key, JSON.stringify(finalValue));
      } catch {
        // Ignorar
      }
      return finalValue;
    }
  } catch (err) {
    console.error('Error de red al guardar en Supabase:', err);
  }

  return finalValue;
}
