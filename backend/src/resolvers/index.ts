import { PubSub } from "graphql-subscriptions";
import { layerStore } from "../data/layerStore.js";
import { Layer, LayerInput, LayerFilters } from "../types/layer.js";

const pubsub = new PubSub();

// Subscription event names
const LAYER_VISIBILITY_CHANGED = "LAYER_VISIBILITY_CHANGED";
const LAYER_UPDATED = "LAYER_UPDATED";
const LAYER_LIST_CHANGED = "LAYER_LIST_CHANGED";

export const resolvers = {
  DateTime: {
    serialize: (date: Date) => date.toISOString(),
    parseValue: (value: string) => new Date(value),
    parseLiteral: (ast: any) => new Date(ast.value),
  },

  Query: {
    layers: async (_: any, { filters }: { filters?: LayerFilters }) => {
      const layers = layerStore.getAllLayers(filters);
      return {
        nodes: layers,
        totalCount: layers.length,
      };
    },

    layer: async (_: any, { id }: { id: string }) => {
      return layerStore.getLayerById(id);
    },

    layerStats: async () => {
      return layerStore.getStats();
    },
  },

  Mutation: {
    toggleLayerVisibility: async (_: any, { id }: { id: string }) => {
      const originalLayer = layerStore.getLayerById(id);
      if (!originalLayer) {
        throw new Error(`Layer with id ${id} not found`);
      }

      const updatedLayer = layerStore.toggleVisibility(id);
      if (!updatedLayer) {
        throw new Error(`Failed to toggle visibility for layer ${id}`);
      }

      // Publish subscription event
      pubsub.publish(LAYER_VISIBILITY_CHANGED, {
        layerVisibilityChanged: {
          layer: updatedLayer,
          previousVisible: originalLayer.visible,
          updatedAt: updatedLayer.lastModified,
        },
      });

      return updatedLayer;
    },

    createLayer: async (_: any, { input }: { input: LayerInput }) => {
      const newLayer = layerStore.createLayer(input);

      // Publish subscription event
      pubsub.publish(LAYER_LIST_CHANGED, {
        layerListChanged: {
          type: "CREATED",
          layer: newLayer,
          updatedAt: newLayer.createdAt,
        },
      });

      return newLayer;
    },

    updateLayer: async (
      _: any,
      { id, input }: { id: string; input: LayerInput }
    ) => {
      const updatedLayer = layerStore.updateLayer(id, input);
      if (!updatedLayer) {
        throw new Error(`Layer with id ${id} not found`);
      }

      // Determine what changed
      const changes: string[] = [];
      if (input.name !== undefined) changes.push("name");
      if (input.visible !== undefined) changes.push("visible");
      if (input.color !== undefined) changes.push("color");
      if (input.metadata !== undefined) changes.push("metadata");

      // Publish subscription event
      pubsub.publish(LAYER_UPDATED, {
        layerUpdated: {
          layer: updatedLayer,
          changes,
          updatedAt: updatedLayer.lastModified,
        },
      });

      return updatedLayer;
    },

    deleteLayer: async (_: any, { id }: { id: string }) => {
      const layer = layerStore.getLayerById(id);
      if (!layer) {
        throw new Error(`Layer with id ${id} not found`);
      }

      const deleted = layerStore.deleteLayer(id);

      if (deleted) {
        // Publish subscription event
        pubsub.publish(LAYER_LIST_CHANGED, {
          layerListChanged: {
            type: "DELETED",
            layer,
            updatedAt: new Date(),
          },
        });
      }

      return deleted;
    },

    bulkToggleVisibility: async (
      _: any,
      { ids, visible }: { ids: string[]; visible: boolean }
    ) => {
      const updatedLayers = layerStore.bulkToggleVisibility(ids, visible);

      // Publish events for each updated layer
      updatedLayers.forEach((layer) => {
        pubsub.publish(LAYER_VISIBILITY_CHANGED, {
          layerVisibilityChanged: {
            layer,
            previousVisible: !visible,
            updatedAt: layer.lastModified,
          },
        });
      });

      return updatedLayers;
    },

    reorderLayers: async (_: any, { layerIds }: { layerIds: string[] }) => {
      const reorderedLayers = layerStore.reorderLayers(layerIds);

      // Publish update events
      reorderedLayers.forEach((layer) => {
        pubsub.publish(LAYER_UPDATED, {
          layerUpdated: {
            layer,
            changes: ["metadata"],
            updatedAt: layer.lastModified,
          },
        });
      });

      return reorderedLayers;
    },
  },

  Subscription: {
    layerVisibilityChanged: {
      subscribe: () => pubsub.asyncIterator([LAYER_VISIBILITY_CHANGED]),
    },

    layerUpdated: {
      subscribe: () => pubsub.asyncIterator([LAYER_UPDATED]),
    },

    layerListChanged: {
      subscribe: () => pubsub.asyncIterator([LAYER_LIST_CHANGED]),
    },
  },
};
