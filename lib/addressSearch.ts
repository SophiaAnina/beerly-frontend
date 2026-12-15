// DAWA-compatible address autocomplete from Dansk Adresse API; the key comes from .env.
const TOKEN = process.env.EXPO_PUBLIC_DATAFORSYNINGEN_TOKEN;

export type AddressSuggestion = { text: string; latitude: number; longitude: number };

export async function searchAddresses(input: string): Promise<AddressSuggestion[]> {
  if (!TOKEN || input.trim().length < 3) return [];
  const query = new URLSearchParams({ q: input, type: 'adgangsadresse', per_side: '5' });
  const response = await fetch(`https://api.danskadresseapi.dk/dawa/autocomplete?${query}`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  if (!response.ok) {
    console.warn(`Address search failed: ${response.status}`);
    return [];
  }
  const results: { forslagstekst: string; data: { x: number; y: number } }[] = await response.json();
  return results.map(({ forslagstekst, data }) => ({
    text: forslagstekst,
    latitude: data.y,
    longitude: data.x,
  }));
}
