export interface Layer {
  id: string;
  name: string;
  visible: boolean;
  color?: string;
  lastModified: Date;
  createdAt: Date;
  metadata?: LayerMetadata;
}

export interface LayerMetadata {
  description?: string;
  locked: boolean;
  opacity: number;
  order: number;
  tags: string[];
}

export interface LayerInput {
  name: string;
  visible?: boolean;
  color?: string;
  metadata?: LayerMetadataInput;
}

export interface LayerMetadataInput {
  description?: string;
  locked?: boolean;
  opacity?: number;
  order?: number;
  tags?: string[];
}

export interface LayerFilters {
  visible?: boolean;
  search?: string;
  tags?: string[];
}
