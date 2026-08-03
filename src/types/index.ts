export interface WildlifeItem {
  id?: string;
  ID?: string;
  name?: string;
  species?: string;
  category?: string;
  status?: string;
  population?: string | number;
  habitat?: string;
  location?: string;
  image?: string;
  description?: string;
  threats?: string[];
  conservationScore?: number;
  [key: string]: any;
}

export interface ProgramItem {
  id?: string;
  ID?: string;
  title?: string;
  category?: string;
  status?: string;
  location?: string;
  impactScore?: number;
  image?: string;
  description?: string;
  duration?: string;
  target?: string;
  [key: string]: any;
}

export interface BlogPost {
  id?: string;
  ID?: string;
  title?: string;
  author?: string;
  date?: string;
  category?: string;
  readTime?: string;
  image?: string;
  excerpt?: string;
  content?: string;
  tags?: string[];
  [key: string]: any;
}

export interface SliceState<T> {
  data: T[];
  loading: boolean;
  error: string | null | undefined;
}
