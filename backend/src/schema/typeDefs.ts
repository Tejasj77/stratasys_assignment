import { gql } from "apollo-server-express";

export const typeDefs = gql`
  scalar DateTime

  type LayerMetadata {
    description: String
    locked: Boolean!
    opacity: Float!
    order: Int!
    tags: [String!]!
  }

  type Layer {
    id: ID!
    name: String!
    visible: Boolean!
    color: String
    lastModified: DateTime!
    createdAt: DateTime!
    metadata: LayerMetadata
  }

  input LayerMetadataInput {
    description: String
    locked: Boolean = false
    opacity: Float = 1.0
    order: Int = 0
    tags: [String!] = []
  }

  input LayerInput {
    name: String!
    visible: Boolean = true
    color: String
    metadata: LayerMetadataInput
  }

  input LayerFilters {
    visible: Boolean
    search: String
    tags: [String!]
  }

  type LayerConnection {
    nodes: [Layer!]!
    totalCount: Int!
  }

  type Query {
    """
    Get all layers with optional filtering
    """
    layers(filters: LayerFilters): LayerConnection!

    """
    Get a single layer by ID
    """
    layer(id: ID!): Layer

    """
    Get layer statistics
    """
    layerStats: LayerStats!
  }

  type LayerStats {
    totalLayers: Int!
    visibleLayers: Int!
    hiddenLayers: Int!
    lastModified: DateTime
  }

  type Mutation {
    """
    Toggle layer visibility
    """
    toggleLayerVisibility(id: ID!): Layer!

    """
    Create a new layer
    """
    createLayer(input: LayerInput!): Layer!

    """
    Update layer properties
    """
    updateLayer(id: ID!, input: LayerInput!): Layer!

    """
    Delete a layer
    """
    deleteLayer(id: ID!): Boolean!

    """
    Bulk update layer visibility
    """
    bulkToggleVisibility(ids: [ID!]!, visible: Boolean!): [Layer!]!

    """
    Reorder layers
    """
    reorderLayers(layerIds: [ID!]!): [Layer!]!
  }

  type Subscription {
    """
    Subscribe to layer visibility changes
    """
    layerVisibilityChanged: LayerVisibilityEvent!

    """
    Subscribe to layer updates
    """
    layerUpdated: LayerUpdateEvent!

    """
    Subscribe to layer creation/deletion
    """
    layerListChanged: LayerListEvent!
  }

  type LayerVisibilityEvent {
    layer: Layer!
    previousVisible: Boolean!
    updatedAt: DateTime!
  }

  type LayerUpdateEvent {
    layer: Layer!
    changes: [String!]!
    updatedAt: DateTime!
  }

  type LayerListEvent {
    type: LayerListEventType!
    layer: Layer!
    updatedAt: DateTime!
  }

  enum LayerListEventType {
    CREATED
    DELETED
  }
`;
