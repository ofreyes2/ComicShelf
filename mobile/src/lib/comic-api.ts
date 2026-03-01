import type { Comic, ComicVineIssue, ComicVineResponse } from './types';

const COMIC_VINE_BASE_URL = 'https://comicvine.gamespot.com/api';

// Helper to strip HTML tags from description
function stripHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .trim();
}

// Transform Comic Vine response to our Comic type
function transformToComic(issue: ComicVineIssue, barcode: string): Comic {
  const writers = issue.person_credits
    ?.filter((p) => p.role.toLowerCase().includes('writer'))
    .map((p) => p.name) || [];

  const artists = issue.person_credits
    ?.filter((p) =>
      p.role.toLowerCase().includes('artist') ||
      p.role.toLowerCase().includes('penciler') ||
      p.role.toLowerCase().includes('inker')
    )
    .map((p) => p.name) || [];

  const characters = issue.character_credits?.map((c) => c.name) || [];

  return {
    id: `cv-${issue.id}`,
    barcode,
    title: issue.volume?.name || issue.name || 'Unknown Title',
    issueNumber: issue.issue_number || '1',
    coverImage: issue.image?.medium_url || issue.image?.original_url || '',
    synopsis: stripHtml(issue.description || 'No description available.'),
    publisher: '', // Comic Vine requires additional API call for publisher
    releaseDate: issue.cover_date || '',
    creators: { writers, artists },
    characters,
    addedAt: new Date().toISOString(),
  };
}

export async function searchComicByBarcode(
  barcode: string,
  apiKey: string
): Promise<Comic | null> {
  try {
    // Search by UPC barcode
    const searchUrl = `${COMIC_VINE_BASE_URL}/issues/?api_key=${apiKey}&format=json&filter=upc:${barcode}&field_list=id,name,issue_number,description,image,cover_date,volume,person_credits,character_credits`;

    const response = await fetch(searchUrl);
    const data: ComicVineResponse = await response.json();

    if (data.status_code !== 1 || !data.results) {
      console.log('Comic Vine API error:', data.error);
      return null;
    }

    const results = Array.isArray(data.results) ? data.results : [data.results];

    if (results.length === 0) {
      return null;
    }

    return transformToComic(results[0], barcode);
  } catch (error) {
    console.error('Error fetching from Comic Vine:', error);
    return null;
  }
}

export async function searchComicByQuery(
  query: string,
  apiKey: string
): Promise<Comic[]> {
  try {
    const searchUrl = `${COMIC_VINE_BASE_URL}/search/?api_key=${apiKey}&format=json&resources=issue&query=${encodeURIComponent(query)}&field_list=id,name,issue_number,description,image,cover_date,volume,person_credits,character_credits&limit=10`;

    const response = await fetch(searchUrl);
    const data: ComicVineResponse = await response.json();

    if (data.status_code !== 1 || !data.results) {
      return [];
    }

    const results = Array.isArray(data.results) ? data.results : [data.results];

    return results.map((issue) => transformToComic(issue, ''));
  } catch (error) {
    console.error('Error searching Comic Vine:', error);
    return [];
  }
}

// Create a manual comic entry when API doesn't find it
export function createManualComic(
  barcode: string,
  title: string,
  issueNumber: string
): Comic {
  return {
    id: `manual-${Date.now()}`,
    barcode,
    title,
    issueNumber,
    coverImage: '',
    synopsis: '',
    publisher: '',
    releaseDate: '',
    creators: { writers: [], artists: [] },
    characters: [],
    addedAt: new Date().toISOString(),
  };
}
