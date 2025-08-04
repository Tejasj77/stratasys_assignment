import { v4 as uuidv4 } from "uuid";
import { Layer, LayerInput, LayerFilters } from "../types/layer.js";

class LayerStore {
  private layers: Map<string, Layer> = new Map();

  constructor() {
    this.initializeMockData();
  }

  private initializeMockData(): void {
    const mockLayers: Omit<Layer, "id">[] = [
      {
        name: "Structural Elements",
        visible: true,
        color: "#e74c3c",
        lastModified: new Date("2024-01-15T10:30:00Z"),
        createdAt: new Date("2024-01-01T08:00:00Z"),
        metadata: {
          description:
            "Main structural components including beams, columns, and foundations",
          locked: false,
          opacity: 1.0,
          order: 1,
          tags: ["structural", "primary", "load-bearing"],
        },
      },
      {
        name: "Mechanical Systems",
        visible: true,
        color: "#3498db",
        lastModified: new Date("2024-01-14T14:20:00Z"),
        createdAt: new Date("2024-01-02T09:15:00Z"),
        metadata: {
          description: "HVAC, pumps, and mechanical equipment",
          locked: false,
          opacity: 0.9,
          order: 2,
          tags: ["mechanical", "hvac", "equipment"],
        },
      },
      {
        name: "Electrical Wiring",
        visible: false,
        color: "#f39c12",
        lastModified: new Date("2024-01-13T16:45:00Z"),
        createdAt: new Date("2024-01-03T10:30:00Z"),
        metadata: {
          description: "Power distribution, lighting, and control circuits",
          locked: true,
          opacity: 0.8,
          order: 3,
          tags: ["electrical", "power", "lighting"],
        },
      },
      {
        name: "Plumbing",
        visible: true,
        color: "#2ecc71",
        lastModified: new Date("2024-01-12T11:15:00Z"),
        createdAt: new Date("2024-01-04T13:45:00Z"),
        metadata: {
          description: "Water supply, drainage, and plumbing fixtures",
          locked: false,
          opacity: 0.85,
          order: 4,
          tags: ["plumbing", "water", "drainage"],
        },
      },
      {
        name: "Fire Safety",
        visible: true,
        color: "#e67e22",
        lastModified: new Date("2024-01-10T09:30:00Z"),
        createdAt: new Date("2024-01-05T11:20:00Z"),
        metadata: {
          description: "Fire suppression systems, alarms, and exits",
          locked: false,
          opacity: 1.0,
          order: 5,
          tags: ["fire-safety", "emergency", "compliance"],
        },
      },
      {
        name: "Annotations",
        visible: true,
        color: "#34495e",
        lastModified: new Date("2024-01-09T15:00:00Z"),
        createdAt: new Date("2024-01-06T14:10:00Z"),
        metadata: {
          description: "Text labels, callouts, and drawing notes",
          locked: false,
          opacity: 1.0,
          order: 6,
          tags: ["annotations", "text", "notes"],
        },
      },
    ];

    mockLayers.forEach((layerData) => {
      const layer: Layer = {
        ...layerData,
        id: uuidv4(),
      };
      this.layers.set(layer.id, layer);
    });
  }

  getAllLayers(filters?: LayerFilters): Layer[] {
    let layers = Array.from(this.layers.values());

    if (filters) {
      if (filters.visible !== undefined) {
        layers = layers.filter((layer) => layer.visible === filters.visible);
      }

      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        layers = layers.filter(
          (layer) =>
            layer.name.toLowerCase().includes(searchLower) ||
            layer.metadata?.description?.toLowerCase().includes(searchLower) ||
            layer.metadata?.tags.some((tag) =>
              tag.toLowerCase().includes(searchLower)
            )
        );
      }

      if (filters.tags && filters.tags.length > 0) {
        layers = layers.filter((layer) =>
          filters.tags!.some((tag) => layer.metadata?.tags.includes(tag))
        );
      }
    }

    return layers.sort(
      (a, b) => (a.metadata?.order || 0) - (b.metadata?.order || 0)
    );
  }

  getLayerById(id: string): Layer | undefined {
    return this.layers.get(id);
  }

  createLayer(input: LayerInput): Layer {
    const layer: Layer = {
      id: uuidv4(),
      name: input.name,
      visible: input.visible ?? true,
      color: input.color,
      lastModified: new Date(),
      createdAt: new Date(),
      metadata: {
        description: input.metadata?.description,
        locked: input.metadata?.locked ?? false,
        opacity: input.metadata?.opacity ?? 1.0,
        order: input.metadata?.order ?? this.layers.size,
        tags: input.metadata?.tags ?? [],
      },
    };

    this.layers.set(layer.id, layer);
    return layer;
  }

  updateLayer(id: string, input: Partial<LayerInput>): Layer | null {
    const existingLayer = this.layers.get(id);
    if (!existingLayer) return null;

    const updatedLayer: Layer = {
      ...existingLayer,
      ...input,
      id, // Ensure ID doesn't change
      lastModified: new Date(),
      metadata: input.metadata
        ? {
            ...existingLayer.metadata,
            ...input.metadata,
          }
        : existingLayer.metadata,
    };

    this.layers.set(id, updatedLayer);
    return updatedLayer;
  }

  deleteLayer(id: string): boolean {
    return this.layers.delete(id);
  }

  toggleVisibility(id: string): Layer | null {
    const layer = this.layers.get(id);
    if (!layer) return null;

    const updatedLayer: Layer = {
      ...layer,
      visible: !layer.visible,
      lastModified: new Date(),
    };

    this.layers.set(id, updatedLayer);
    return updatedLayer;
  }

  bulkToggleVisibility(ids: string[], visible: boolean): Layer[] {
    const updatedLayers: Layer[] = [];

    ids.forEach((id) => {
      const layer = this.layers.get(id);
      if (layer) {
        const updatedLayer: Layer = {
          ...layer,
          visible,
          lastModified: new Date(),
        };
        this.layers.set(id, updatedLayer);
        updatedLayers.push(updatedLayer);
      }
    });

    return updatedLayers;
  }

  reorderLayers(layerIds: string[]): Layer[] {
    const layers: Layer[] = [];

    layerIds.forEach((id, index) => {
      const layer = this.layers.get(id);
      if (layer) {
        const updatedLayer: Layer = {
          ...layer,
          lastModified: new Date(),
          metadata: {
            ...layer.metadata!,
            order: index,
          },
        };
        this.layers.set(id, updatedLayer);
        layers.push(updatedLayer);
      }
    });

    return layers;
  }

  getStats() {
    const layers = Array.from(this.layers.values());
    const visibleLayers = layers.filter((l) => l.visible).length;
    const lastModified = layers.reduce(
      (latest, layer) =>
        layer.lastModified > latest ? layer.lastModified : latest,
      new Date(0)
    );

    return {
      totalLayers: layers.length,
      visibleLayers,
      hiddenLayers: layers.length - visibleLayers,
      lastModified: lastModified.getTime() === 0 ? null : lastModified,
    };
  }
}

export const layerStore = new LayerStore();
