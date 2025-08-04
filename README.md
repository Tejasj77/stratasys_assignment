# Layer Metadata Service

A professional GraphQL service for managing CAD layer metadata with real-time subscriptions.

## 🚀 Features

### Core Functionality

- **Complete GraphQL Schema** with SDL-first approach
- **Type-safe TypeScript** implementation
- **In-memory data store** with full CRUD operations
- **Real-time subscriptions** for live updates
- **Advanced filtering** and search capabilities
- **Bulk operations** for efficiency

### GraphQL Operations

#### Queries

- `layers(filters)` - Get all layers with optional filtering
- `layer(id)` - Get single layer by ID
- `layerStats` - Get layer statistics

#### Mutations

- `toggleLayerVisibility(id)` - Toggle layer visibility
- `createLayer(input)` - Create new layer
- `updateLayer(id, input)` - Update layer properties
- `deleteLayer(id)` - Delete layer
- `bulkToggleVisibility(ids, visible)` - Bulk visibility toggle
- `reorderLayers(layerIds)` - Reorder layers

#### Subscriptions

- `layerVisibilityChanged` - Real-time visibility updates
- `layerUpdated` - Layer property changes
- `layerListChanged` - Layer creation/deletion events

## 🛠️ Setup & Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Type checking
npm run type-check
```

## 📡 GraphQL Playground

Once running, visit `http://localhost:4000/graphql` for the interactive GraphQL Playground.

### Example Queries

**Get all layers:**

```graphql
query GetLayers {
  layers {
    nodes {
      id
      name
      visible
      color
      lastModified
      metadata {
        description
        locked
        opacity
        order
        tags
      }
    }
    totalCount
  }
}
```

**Toggle layer visibility:**

```graphql
mutation ToggleVisibility($id: ID!) {
  toggleLayerVisibility(id: $id) {
    id
    name
    visible
    lastModified
  }
}
```

**Subscribe to visibility changes:**

```graphql
subscription LayerVisibilityUpdates {
  layerVisibilityChanged {
    layer {
      id
      name
      visible
    }
    previousVisible
    updatedAt
  }
}
```

**Search and filter layers:**

```graphql
query SearchLayers($filters: LayerFilters) {
  layers(filters: $filters) {
    nodes {
      id
      name
      visible
      metadata {
        tags
        description
      }
    }
    totalCount
  }
}

Variables:
{
  "filters": {
    "search": "electrical",
    "visible": true,
    "tags": ["power"]
  }
}
```

## 🏗️ Architecture

### Design Decisions

1. **In-Memory Store**: Uses a Map-based store for fast lookups and simplicity
2. **Type Safety**: Full TypeScript coverage with strict typing
3. **Subscription Support**: Real-time updates using graphql-subscriptions
4. **Modular Structure**: Clean separation of concerns
5. **Production Ready**: Error handling, logging, and health checks

### File Structure

```
src/
├── types/layer.ts          # TypeScript interfaces
├── schema/typeDefs.ts      # GraphQL schema definition
├── resolvers/index.ts      # GraphQL resolvers
├── data/layerStore.ts      # In-memory data store
└── index.ts               # Server setup and configuration
```

## 🧪 Testing Examples

Test the service with these GraphQL operations:

1. **Create a new layer**
2. **Toggle visibility and watch subscriptions**
3. **Search layers by name or tags**
4. **Bulk operations on multiple layers**
5. **Real-time updates via WebSocket subscriptions**

## 🔌 Integration

This service is designed to work seamlessly with the React Layer Panel component. The GraphQL schema matches the frontend expectations perfectly.

## 📊 Performance

- Efficient in-memory operations
- Optimized queries with filtering
- Real-time subscriptions without polling
- Type-safe operations preventing runtime errors

## 🚀 Production Considerations

- Add database persistence (PostgreSQL, MongoDB)
- Implement authentication & authorization
- Add request validation and sanitization
- Set up monitoring and metrics
- Configure rate limiting
- Add comprehensive test suite
