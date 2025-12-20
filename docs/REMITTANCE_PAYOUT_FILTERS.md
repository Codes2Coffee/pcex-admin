# Remittance and Payout API Filters

This document outlines all available filters, search fields, and query parameters for the Remittance and Payout list APIs.

## Filter Operators

All filter operators follow the format: `?filter.<field>=<operator>:<value>`

| Operator | Description | Example |
|----------|-------------|---------|
| `$eq` | Equal | `?filter.status=$eq:pending` |
| `$ne` | Not Equal | `?filter.status=$ne:pending` |
| `$gt` | Greater Than | `?filter.amount=$gt:1000` |
| `$gte` | Greater Than or Equal | `?filter.amount=$gte:1000` |
| `$lt` | Less Than | `?filter.amount=$lt:5000` |
| `$lte` | Less Than or Equal | `?filter.amount=$lte:5000` |
| `$contain` | Contains (case-insensitive regex) | `?filter.remarks=$contain:urgent` |

## Common Query Parameters

| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `page` | number | Page number (pagination) | `?page=1` |
| `limit` | number | Items per page | `?limit=10` |
| `orderBy` | string | Sort field (prefix with `-` for descending) | `?orderBy=-created_at` |
| `search` | string | Search across searchable fields | `?search=test` |
| `select` | string | Comma-separated fields to return | `?select=id,status,amount` |

---

## Admin Remittance API

**Endpoint:** `GET /admin/remittance`

### Filterable Fields

| Field | Type | Operators | Example |
|-------|------|-----------|---------|
| `status` | string | `$eq`, `$ne`, `$contain` | `?filter.status=$eq:pending` |
| `overdue` | boolean | `$eq` | `?filter.overdue=$eq:true` |

**Status Values:**
- `pending`
- `for_approval`
- `approved`
- `rejected`

### Searchable Fields

The `search` parameter searches across these fields:
- `hub` (hub name)
- `remarks`

### Example Requests

```bash
# Get pending remittances
GET /admin/remittance?filter.status=$eq:pending

# Get overdue remittances
GET /admin/remittance?filter.overdue=$eq:true

# Search for remittances with "urgent" in remarks
GET /admin/remittance?search=urgent

# Get approved remittances, sorted by date (newest first)
GET /admin/remittance?filter.status=$eq:approved&orderBy=-created_at

# Paginated request
GET /admin/remittance?page=1&limit=20&filter.status=$eq:pending
```

---

## Hub Remittance API

**Endpoint:** `GET /hub/remittance`

**Note:** This API automatically filters by the authenticated hub user's `hub_id`.

### Filterable Fields

| Field | Type | Operators | Example |
|-------|------|-----------|---------|
| `status` | string | `$eq`, `$ne`, `$contain` | `?filter.status=$eq:pending` |
| `overdue` | boolean | `$eq` | `?filter.overdue=$eq:true` |

**Status Values:**
- `pending`
- `for_approval`
- `approved`
- `rejected`

### Searchable Fields

The `search` parameter searches across these fields:
- `remarks`

### Example Requests

```bash
# Get pending remittances for the hub
GET /hub/remittance?filter.status=$eq:pending

# Get overdue remittances
GET /hub/remittance?filter.overdue=$eq:true

# Search in remarks
GET /hub/remittance?search=urgent

# Get approved remittances with pagination
GET /hub/remittance?filter.status=$eq:approved&page=1&limit=10
```

---

## Admin Payout API

**Endpoint:** `GET /admin/payout`

### Filterable Fields

| Field | Type | Operators | Example |
|-------|------|-----------|---------|
| `status` | string | `$eq`, `$ne`, `$contain` | `?filter.status=$eq:generated` |

**Status Values:**
- `generated`
- `disbursed`

### Searchable Fields

The `search` parameter searches across these fields:
- `batch_id`
- `hub` (hub name)

### Example Requests

```bash
# Get generated payouts
GET /admin/payout?filter.status=$eq:generated

# Get disbursed payouts
GET /admin/payout?filter.status=$eq:disbursed

# Search by batch ID
GET /admin/payout?search=BATCH123

# Search by hub name
GET /admin/payout?search=Manila

# Get generated payouts with pagination
GET /admin/payout?filter.status=$eq:generated&page=1&limit=20&orderBy=-created_at
```

---

## Hub Payout API

**Endpoint:** `GET /hub/payout`

**Note:** This API automatically filters by the authenticated hub user's `hub_id`.

### Filterable Fields

| Field | Type | Operators | Example |
|-------|------|-----------|---------|
| `status` | string | `$eq`, `$ne`, `$contain` | `?filter.status=$eq:generated` |

**Status Values:**
- `generated`
- `disbursed`

### Searchable Fields

The `search` parameter searches across these fields:
- `batch_id`

### Example Requests

```bash
# Get generated payouts for the hub
GET /hub/payout?filter.status=$eq:generated

# Get disbursed payouts
GET /hub/payout?filter.status=$eq:disbursed

# Search by batch ID
GET /hub/payout?search=BATCH123

# Get generated payouts with pagination
GET /hub/payout?filter.status=$eq:generated&page=1&limit=10&orderBy=-created_at
```

---

## Frontend Usage Examples

### React + TypeScript + TanStack Query

```typescript
// Remittance filters
interface RemittanceFilters {
  status?: 'pending' | 'for_approval' | 'approved' | 'rejected';
  overdue?: boolean;
  search?: string;
  page?: number;
  limit?: number;
  orderBy?: string;
}

// Payout filters
interface PayoutFilters {
  status?: 'generated' | 'disbursed';
  search?: string;
  page?: number;
  limit?: number;
  orderBy?: string;
}

// Build query string
function buildQueryString(filters: RemittanceFilters | PayoutFilters): string {
  const params = new URLSearchParams();
  
  if (filters.status) {
    params.append('filter.status', `$eq:${filters.status}`);
  }
  
  if ('overdue' in filters && filters.overdue !== undefined) {
    params.append('filter.overdue', `$eq:${filters.overdue}`);
  }
  
  if (filters.search) {
    params.append('search', filters.search);
  }
  
  if (filters.page) {
    params.append('page', filters.page.toString());
  }
  
  if (filters.limit) {
    params.append('limit', filters.limit.toString());
  }
  
  if (filters.orderBy) {
    params.append('orderBy', filters.orderBy);
  }
  
  return params.toString();
}

// Usage with TanStack Query
const { data, isLoading } = useQuery({
  queryKey: ['remittances', filters],
  queryFn: async () => {
    const queryString = buildQueryString(filters);
    const response = await axios.get(`/api/admin/remittance?${queryString}`);
    return response.data;
  },
});
```

### JavaScript/TypeScript Helper Function

```typescript
function buildRemittanceFilters(filters: {
  status?: string;
  overdue?: boolean;
  search?: string;
  page?: number;
  limit?: number;
  orderBy?: string;
}): Record<string, string> {
  const params: Record<string, string> = {};
  
  if (filters.status) {
    params['filter.status'] = `$eq:${filters.status}`;
  }
  
  if (filters.overdue !== undefined) {
    params['filter.overdue'] = `$eq:${filters.overdue}`;
  }
  
  if (filters.search) {
    params.search = filters.search;
  }
  
  if (filters.page) {
    params.page = filters.page.toString();
  }
  
  if (filters.limit) {
    params.limit = filters.limit.toString();
  }
  
  if (filters.orderBy) {
    params.orderBy = filters.orderBy;
  }
  
  return params;
}

// Usage
const filters = buildRemittanceFilters({
  status: 'pending',
  overdue: true,
  search: 'urgent',
  page: 1,
  limit: 20,
  orderBy: '-created_at'
});

const queryString = new URLSearchParams(filters).toString();
// Result: "filter.status=$eq:pending&filter.overdue=$eq:true&search=urgent&page=1&limit=20&orderBy=-created_at"
```

---

## Response Format

All list APIs return paginated responses in the following format:

```typescript
{
  data: Array<Remittance | Payout>,
  pagination: {
    page: number,
    limit: number,
    total: number,
    totalPages: number
  }
}
```

---

## Notes

1. **Hub APIs**: Hub remittance and payout APIs automatically filter by the authenticated user's `hub_id`. You don't need to pass this as a filter.

2. **Boolean Filters**: For boolean fields like `overdue`, use `$eq:true` or `$eq:false`.

3. **Search**: The `search` parameter performs a case-insensitive search across all searchable fields.

4. **Ordering**: Use `-` prefix for descending order (e.g., `-created_at` for newest first).

5. **Pagination**: Default page is usually 1, and default limit varies by API. Check the API response for pagination metadata.

6. **Multiple Filters**: You can combine multiple filters in a single request:
   ```
   ?filter.status=$eq:pending&filter.overdue=$eq:true&search=urgent
   ```

