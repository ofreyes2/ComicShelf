// Comic book data types

export interface Comic {
  id: string;
  barcode: string;
  title: string;
  issueNumber: string;
  coverImage: string;
  synopsis: string;
  publisher: string;
  releaseDate: string;
  creators: {
    writers: string[];
    artists: string[];
  };
  characters: string[];
  addedAt: string;
  notes?: string;
  isFavorite?: boolean;
}

export interface ComicVineIssue {
  id: number;
  name: string;
  issue_number: string;
  description: string;
  image: {
    original_url: string;
    medium_url: string;
    thumb_url: string;
  };
  cover_date: string;
  volume: {
    id: number;
    name: string;
  };
  person_credits: Array<{
    name: string;
    role: string;
  }>;
  character_credits: Array<{
    name: string;
  }>;
}

export interface ComicVineResponse {
  error: string;
  limit: number;
  offset: number;
  number_of_page_results: number;
  number_of_total_results: number;
  status_code: number;
  results: ComicVineIssue | ComicVineIssue[];
}
