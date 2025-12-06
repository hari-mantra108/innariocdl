export interface Song {
  id: string;
  fileName: string;
  title: string;
  author: string;
  lyrics: string;
  tags: string[];
  pdfDataUrl: string; // Base64 representation of the PDF for viewing
  addedAt: number;
}

export interface SongAnalysisResult {
  title: string;
  author: string;
}

export type ViewMode = 'list' | 'grid';
export type SortOption = 'title' | 'date';