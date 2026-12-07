// DAWA-compatible address autocomplete from Dansk Data API; the key comes from .env.local.
const TOKEN = process.env.EXPO_PUBLIC_DATAFORSYNINGEN_TOKEN;

export type AddressSuggestion = { text: string; latitude: number; longitude: number };

export async function searchAddresses(input: string): Promise<AddressSuggestion[]> {
  if (!TOKEN || input.trim().length < 3) return [];
  const query = new URLSearchParams({ q: input, per_side: '5' });
  const response = await fetch(`https://api.danskdataapi.dk/api/dar/v1/adresser?${query}`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  if (!response.ok) return [];
  const results: { tekst: string; data: { x: number; y: number } }[] = await response.json();
  return results.map(({ tekst, data }) => ({ text: tekst, latitude: data.y, longitude: data.x }));
}
