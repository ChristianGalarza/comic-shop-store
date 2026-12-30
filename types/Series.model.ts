export interface SeriesRef {
  id: number;
  name: string;
  publisherName: string;
}

export interface SeriesSummary extends SeriesRef {
  next: {
    issueNumber: string | null;
    releaseDate: string | null;
    imageUrl: string | null;
  } | null;
}
