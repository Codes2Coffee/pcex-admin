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

### Date Filtering

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `date_preset` | string | No | Date filter preset. Default: `all` | `?date_preset=today` |
| `date_start` | string | Yes (if `date_preset=custom`) | Start date (YYYY-MM-DD) | `?date_start=2024-01-01` |
| `date_end` | string | Yes (if `date_preset=custom`) | End date (YYYY-MM-DD) | `?date_end=2024-01-31` |

**Date Preset Values:**
- `today` - Today's remittances
- `this_week` - Current week (Monday to Sunday)
- `this_month` - Current month
- `last_month` - Previous month
- `this_year` - Current year
- `all` - No date filter (default)
- `custom` - Custom date range (requires `date_start` and `date_end`)

### Total Profit Range Filtering

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `total_profit_min` | number | No | Minimum total profit amount | `?total_profit_min=1000` |
| `total_profit_max` | number | No | Maximum total profit amount | `?total_profit_max=5000` |

**Note:** You can use either `total_profit_min`, `total_profit_max`, or both together to create a range.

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

# Get today's remittances
GET /admin/remittance?date_preset=today

# Get this month's remittances
GET /admin/remittance?date_preset=this_month

# Get last month's remittances
GET /admin/remittance?date_preset=last_month

# Custom date range
GET /admin/remittance?date_preset=custom&date_start=2024-01-01&date_end=2024-01-31

# Filter by total profit range
GET /admin/remittance?total_profit_min=1000&total_profit_max=5000

# Filter by minimum total profit only
GET /admin/remittance?total_profit_min=2000

# Filter by maximum total profit only
GET /admin/remittance?total_profit_max=3000

# Combined filters: Today's pending remittances with profit between 1000-5000
GET /admin/remittance?date_preset=today&filter.status=$eq:pending&total_profit_min=1000&total_profit_max=5000

# Search for remittances with "urgent" in remarks
GET /admin/remittance?search=urgent

# Get approved remittances, sorted by date (newest first)
GET /admin/remittance?filter.status=$eq:approved&orderBy=-created_at

# Paginated request with date and profit filters
GET /admin/remittance?page=1&limit=20&date_preset=this_month&total_profit_min=1000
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

### Date Filtering

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `date_preset` | string | No | Date filter preset. Default: `all` | `?date_preset=today` |
| `date_start` | string | Yes (if `date_preset=custom`) | Start date (YYYY-MM-DD) | `?date_start=2024-01-01` |
| `date_end` | string | Yes (if `date_preset=custom`) | End date (YYYY-MM-DD) | `?date_end=2024-01-31` |

**Date Preset Values:**
- `today` - Today's remittances
- `this_week` - Current week (Monday to Sunday)
- `this_month` - Current month
- `last_month` - Previous month
- `this_year` - Current year
- `all` - No date filter (default)
- `custom` - Custom date range (requires `date_start` and `date_end`)

### Total Profit Range Filtering

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `total_profit_min` | number | No | Minimum total profit amount | `?total_profit_min=1000` |
| `total_profit_max` | number | No | Maximum total profit amount | `?total_profit_max=5000` |

**Note:** You can use either `total_profit_min`, `total_profit_max`, or both together to create a range.

### Searchable Fields

The `search` parameter searches across these fields:
- `remarks`

### Example Requests

```bash
# Get pending remittances for the hub
GET /hub/remittance?filter.status=$eq:pending

# Get overdue remittances
GET /hub/remittance?filter.overdue=$eq:true

# Get today's remittances
GET /hub/remittance?date_preset=today

# Get this week's remittances
GET /hub/remittance?date_preset=this_week

# Get this month's remittances
GET /hub/remittance?date_preset=this_month

# Custom date range
GET /hub/remittance?date_preset=custom&date_start=2024-01-01&date_end=2024-01-31

# Filter by total profit range
GET /hub/remittance?total_profit_min=1000&total_profit_max=5000

# Combined: Today's pending remittances with profit >= 2000
GET /hub/remittance?date_preset=today&filter.status=$eq:pending&total_profit_min=2000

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
| `hub_id` | string (ObjectId) | `$eq` | `?filter.hub_id=$eq:507f1f77bcf86cd799439011` |

**Status Values:**
- `generated`
- `disbursed`

### Date Filtering

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `date_preset` | string | No | Date filter preset. Default: `all` | `?date_preset=today` |
| `date_start` | string | Yes (if `date_preset=custom`) | Start date (YYYY-MM-DD) | `?date_start=2024-01-01` |
| `date_end` | string | Yes (if `date_preset=custom`) | End date (YYYY-MM-DD) | `?date_end=2024-01-31` |

**Date Preset Values:**
- `today` - Today's payouts
- `this_week` - Current week (Monday to Sunday)
- `this_month` - Current month
- `last_month` - Previous month
- `this_year` - Current year
- `all` - No date filter (default)
- `custom` - Custom date range (requires `date_start` and `date_end`)

### Amount Range Filtering

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `amount_min` | number | No | Minimum payout amount | `?amount_min=1000` |
| `amount_max` | number | No | Maximum payout amount | `?amount_max=5000` |

**Note:** You can use either `amount_min`, `amount_max`, or both together to create a range.

### Disbursed Amount Range Filtering

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `disbursed_amount_min` | number | No | Minimum disbursed amount | `?disbursed_amount_min=800` |
| `disbursed_amount_max` | number | No | Maximum disbursed amount | `?disbursed_amount_max=4500` |

**Note:** You can use either `disbursed_amount_min`, `disbursed_amount_max`, or both together to create a range.

### Total Deduction Range Filtering

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `total_deduction_min` | number | No | Minimum total deduction amount | `?total_deduction_min=100` |
| `total_deduction_max` | number | No | Maximum total deduction amount | `?total_deduction_max=500` |

**Note:** You can use either `total_deduction_min`, `total_deduction_max`, or both together to create a range.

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

# Filter by hub
GET /admin/payout?filter.hub_id=$eq:507f1f77bcf86cd799439011

# Get today's payouts
GET /admin/payout?date_preset=today

# Get this month's payouts
GET /admin/payout?date_preset=this_month

# Custom date range
GET /admin/payout?date_preset=custom&date_start=2024-01-01&date_end=2024-01-31

# Filter by amount range
GET /admin/payout?amount_min=1000&amount_max=5000

# Filter by disbursed amount range
GET /admin/payout?disbursed_amount_min=800&disbursed_amount_max=4500

# Filter by total deduction range
GET /admin/payout?total_deduction_min=100&total_deduction_max=500

# Combined filters: Today's generated payouts with amount between 1000-5000
GET /admin/payout?date_preset=today&filter.status=$eq:generated&amount_min=1000&amount_max=5000

# Search by batch ID
GET /admin/payout?search=BATCH123

# Search by hub name
GET /admin/payout?search=Manila

# Get generated payouts with pagination
GET /admin/payout?filter.status=$eq:generated&page=1&limit=20&orderBy=-created_at

# Complex query: This month's disbursed payouts with amount >= 2000 and deduction <= 300
GET /admin/payout?date_preset=this_month&filter.status=$eq:disbursed&amount_min=2000&total_deduction_max=300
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

### Date Filtering

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `date_preset` | string | No | Date filter preset. Default: `all` | `?date_preset=today` |
| `date_start` | string | Yes (if `date_preset=custom`) | Start date (YYYY-MM-DD) | `?date_start=2024-01-01` |
| `date_end` | string | Yes (if `date_preset=custom`) | End date (YYYY-MM-DD) | `?date_end=2024-01-31` |

**Date Preset Values:**
- `today` - Today's payouts
- `this_week` - Current week (Monday to Sunday)
- `this_month` - Current month
- `last_month` - Previous month
- `this_year` - Current year
- `all` - No date filter (default)
- `custom` - Custom date range (requires `date_start` and `date_end`)

### Amount Range Filtering

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `amount_min` | number | No | Minimum payout amount | `?amount_min=1000` |
| `amount_max` | number | No | Maximum payout amount | `?amount_max=5000` |

**Note:** You can use either `amount_min`, `amount_max`, or both together to create a range.

### Disbursed Amount Range Filtering

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `disbursed_amount_min` | number | No | Minimum disbursed amount | `?disbursed_amount_min=800` |
| `disbursed_amount_max` | number | No | Maximum disbursed amount | `?disbursed_amount_max=4500` |

**Note:** You can use either `disbursed_amount_min`, `disbursed_amount_max`, or both together to create a range.

### Total Deduction Range Filtering

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `total_deduction_min` | number | No | Minimum total deduction amount | `?total_deduction_min=100` |
| `total_deduction_max` | number | No | Maximum total deduction amount | `?total_deduction_max=500` |

**Note:** You can use either `total_deduction_min`, `total_deduction_max`, or both together to create a range.

### Searchable Fields

The `search` parameter searches across these fields:
- `batch_id`

### Example Requests

```bash
# Get generated payouts for the hub
GET /hub/payout?filter.status=$eq:generated

# Get disbursed payouts
GET /hub/payout?filter.status=$eq:disbursed

# Get today's payouts
GET /hub/payout?date_preset=today

# Get this week's payouts
GET /hub/payout?date_preset=this_week

# Get this month's payouts
GET /hub/payout?date_preset=this_month

# Custom date range
GET /hub/payout?date_preset=custom&date_start=2024-01-01&date_end=2024-01-31

# Filter by amount range
GET /hub/payout?amount_min=1000&amount_max=5000

# Filter by disbursed amount range
GET /hub/payout?disbursed_amount_min=800&disbursed_amount_max=4500

# Filter by total deduction range
GET /hub/payout?total_deduction_min=100&total_deduction_max=500

# Combined: Today's generated payouts with amount >= 2000
GET /hub/payout?date_preset=today&filter.status=$eq:generated&amount_min=2000

# Search by batch ID
GET /hub/payout?search=BATCH123

# Get generated payouts with pagination
GET /hub/payout?filter.status=$eq:generated&page=1&limit=10&orderBy=-created_at

# Complex query: This month's disbursed payouts with amount >= 2000 and deduction <= 300
GET /hub/payout?date_preset=this_month&filter.status=$eq:disbursed&amount_min=2000&total_deduction_max=300
```

---

## Frontend Usage Examples

### React + TypeScript + TanStack Query

```typescript
// Remittance filters
interface RemittanceFilters {
  status?: 'pending' | 'for_approval' | 'approved' | 'rejected';
  overdue?: boolean;
  datePreset?: 'today' | 'this_week' | 'this_month' | 'last_month' | 'this_year' | 'all' | 'custom';
  dateStart?: string; // YYYY-MM-DD format, required when datePreset is 'custom'
  dateEnd?: string; // YYYY-MM-DD format, required when datePreset is 'custom'
  totalProfitMin?: number;
  totalProfitMax?: number;
  search?: string;
  page?: number;
  limit?: number;
  orderBy?: string;
}

// Payout filters
interface PayoutFilters {
  status?: 'generated' | 'disbursed';
  hubId?: string; // Admin API only
  datePreset?: 'today' | 'this_week' | 'this_month' | 'last_month' | 'this_year' | 'all' | 'custom';
  dateStart?: string; // YYYY-MM-DD format, required when datePreset is 'custom'
  dateEnd?: string; // YYYY-MM-DD format, required when datePreset is 'custom'
  amountMin?: number;
  amountMax?: number;
  disbursedAmountMin?: number;
  disbursedAmountMax?: number;
  totalDeductionMin?: number;
  totalDeductionMax?: number;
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
  
  // Hub ID filtering (for admin payout API only)
  if ('hubId' in filters && filters.hubId) {
    params.append('filter.hub_id', `$eq:${filters.hubId}`);
  }
  
  // Date filtering (for remittances and payouts)
  if ('datePreset' in filters && filters.datePreset) {
    params.append('date_preset', filters.datePreset);
    
    if (filters.datePreset === 'custom') {
      if (filters.dateStart) {
        params.append('date_start', filters.dateStart);
      }
      if (filters.dateEnd) {
        params.append('date_end', filters.dateEnd);
      }
    }
  }
  
  // Total profit range filtering (for remittances)
  if ('totalProfitMin' in filters && filters.totalProfitMin !== undefined) {
    params.append('total_profit_min', filters.totalProfitMin.toString());
  }
  
  if ('totalProfitMax' in filters && filters.totalProfitMax !== undefined) {
    params.append('total_profit_max', filters.totalProfitMax.toString());
  }
  
  // Amount range filtering (for payouts)
  if ('amountMin' in filters && filters.amountMin !== undefined) {
    params.append('amount_min', filters.amountMin.toString());
  }
  
  if ('amountMax' in filters && filters.amountMax !== undefined) {
    params.append('amount_max', filters.amountMax.toString());
  }
  
  // Disbursed amount range filtering (for payouts)
  if ('disbursedAmountMin' in filters && filters.disbursedAmountMin !== undefined) {
    params.append('disbursed_amount_min', filters.disbursedAmountMin.toString());
  }
  
  if ('disbursedAmountMax' in filters && filters.disbursedAmountMax !== undefined) {
    params.append('disbursed_amount_max', filters.disbursedAmountMax.toString());
  }
  
  // Total deduction range filtering (for payouts)
  if ('totalDeductionMin' in filters && filters.totalDeductionMin !== undefined) {
    params.append('total_deduction_min', filters.totalDeductionMin.toString());
  }
  
  if ('totalDeductionMax' in filters && filters.totalDeductionMax !== undefined) {
    params.append('total_deduction_max', filters.totalDeductionMax.toString());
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
  datePreset?: 'today' | 'this_week' | 'this_month' | 'last_month' | 'this_year' | 'all' | 'custom';
  dateStart?: string;
  dateEnd?: string;
  totalProfitMin?: number;
  totalProfitMax?: number;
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
  
  // Date filtering
  if (filters.datePreset) {
    params.date_preset = filters.datePreset;
    
    if (filters.datePreset === 'custom') {
      if (filters.dateStart) {
        params.date_start = filters.dateStart;
      }
      if (filters.dateEnd) {
        params.date_end = filters.dateEnd;
      }
    }
  }
  
  // Total profit range filtering
  if (filters.totalProfitMin !== undefined) {
    params.total_profit_min = filters.totalProfitMin.toString();
  }
  
  if (filters.totalProfitMax !== undefined) {
    params.total_profit_max = filters.totalProfitMax.toString();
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

// Usage Examples
const filters1 = buildRemittanceFilters({
  status: 'pending',
  overdue: true,
  datePreset: 'today',
  totalProfitMin: 1000,
  totalProfitMax: 5000,
  search: 'urgent',
  page: 1,
  limit: 20,
  orderBy: '-created_at'
});

const filters2 = buildRemittanceFilters({
  datePreset: 'custom',
  dateStart: '2024-01-01',
  dateEnd: '2024-01-31',
  totalProfitMin: 2000
});

const queryString1 = new URLSearchParams(filters1).toString();
// Result: "filter.status=$eq:pending&filter.overdue=$eq:true&date_preset=today&total_profit_min=1000&total_profit_max=5000&search=urgent&page=1&limit=20&orderBy=-created_at"

const queryString2 = new URLSearchParams(filters2).toString();
// Result: "date_preset=custom&date_start=2024-01-01&date_end=2024-01-31&total_profit_min=2000"
```

### Payout Filters Helper Function

```typescript
function buildPayoutFilters(filters: {
  status?: string;
  hubId?: string; // Admin API only
  datePreset?: 'today' | 'this_week' | 'this_month' | 'last_month' | 'this_year' | 'all' | 'custom';
  dateStart?: string;
  dateEnd?: string;
  amountMin?: number;
  amountMax?: number;
  disbursedAmountMin?: number;
  disbursedAmountMax?: number;
  totalDeductionMin?: number;
  totalDeductionMax?: number;
  search?: string;
  page?: number;
  limit?: number;
  orderBy?: string;
}): Record<string, string> {
  const params: Record<string, string> = {};
  
  if (filters.status) {
    params['filter.status'] = `$eq:${filters.status}`;
  }
  
  if (filters.hubId) {
    params['filter.hub_id'] = `$eq:${filters.hubId}`;
  }
  
  // Date filtering
  if (filters.datePreset) {
    params.date_preset = filters.datePreset;
    
    if (filters.datePreset === 'custom') {
      if (filters.dateStart) {
        params.date_start = filters.dateStart;
      }
      if (filters.dateEnd) {
        params.date_end = filters.dateEnd;
      }
    }
  }
  
  // Amount range filtering
  if (filters.amountMin !== undefined) {
    params.amount_min = filters.amountMin.toString();
  }
  
  if (filters.amountMax !== undefined) {
    params.amount_max = filters.amountMax.toString();
  }
  
  // Disbursed amount range filtering
  if (filters.disbursedAmountMin !== undefined) {
    params.disbursed_amount_min = filters.disbursedAmountMin.toString();
  }
  
  if (filters.disbursedAmountMax !== undefined) {
    params.disbursed_amount_max = filters.disbursedAmountMax.toString();
  }
  
  // Total deduction range filtering
  if (filters.totalDeductionMin !== undefined) {
    params.total_deduction_min = filters.totalDeductionMin.toString();
  }
  
  if (filters.totalDeductionMax !== undefined) {
    params.total_deduction_max = filters.totalDeductionMax.toString();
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

// Usage Examples
const payoutFilters1 = buildPayoutFilters({
  status: 'disbursed',
  datePreset: 'this_month',
  amountMin: 1000,
  amountMax: 5000,
  totalDeductionMax: 300,
  page: 1,
  limit: 20,
  orderBy: '-created_at'
});

const payoutFilters2 = buildPayoutFilters({
  status: 'generated',
  datePreset: 'custom',
  dateStart: '2024-01-01',
  dateEnd: '2024-01-31',
  amountMin: 2000
});

const payoutFilters3 = buildPayoutFilters({
  hubId: '507f1f77bcf86cd799439011', // Admin API only
  datePreset: 'today',
  disbursedAmountMin: 800,
  disbursedAmountMax: 4500
});

const queryString1 = new URLSearchParams(payoutFilters1).toString();
// Result: "filter.status=$eq:disbursed&date_preset=this_month&amount_min=1000&amount_max=5000&total_deduction_max=300&page=1&limit=20&orderBy=-created_at"

const queryString2 = new URLSearchParams(payoutFilters2).toString();
// Result: "filter.status=$eq:generated&date_preset=custom&date_start=2024-01-01&date_end=2024-01-31&amount_min=2000"

const queryString3 = new URLSearchParams(payoutFilters3).toString();
// Result: "filter.hub_id=$eq:507f1f77bcf86cd799439011&date_preset=today&disbursed_amount_min=800&disbursed_amount_max=4500"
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

7. **Date Filtering**:
   - Date calculations use **Asia/Manila** timezone for consistent date boundaries
   - When using `date_preset=custom`, both `date_start` and `date_end` are required
   - Date format must be `YYYY-MM-DD` (e.g., `2024-01-15`)
   - If `date_preset` is not provided or set to `all`, no date filtering is applied
   - Date ranges are inclusive of the start date and exclusive of the end date (end date is treated as start of next day)

8. **Total Profit Range Filtering** (Remittances):
   - You can use `total_profit_min` alone to filter for remittances with profit >= minimum
   - You can use `total_profit_max` alone to filter for remittances with profit <= maximum
   - Use both together to create a range (min <= profit <= max)
   - Values should be numbers (no currency symbols or formatting)

9. **Amount Range Filtering** (Payouts):
   - You can use `amount_min` alone to filter for payouts with amount >= minimum
   - You can use `amount_max` alone to filter for payouts with amount <= maximum
   - Use both together to create a range (min <= amount <= max)
   - Values should be numbers (no currency symbols or formatting)

10. **Disbursed Amount Range Filtering** (Payouts):
    - You can use `disbursed_amount_min` alone to filter for payouts with disbursed amount >= minimum
    - You can use `disbursed_amount_max` alone to filter for payouts with disbursed amount <= maximum
    - Use both together to create a range (min <= disbursed amount <= max)
    - Values should be numbers (no currency symbols or formatting)
    - Note: Only applies to payouts that have been disbursed

11. **Total Deduction Range Filtering** (Payouts):
    - You can use `total_deduction_min` alone to filter for payouts with total deduction >= minimum
    - You can use `total_deduction_max` alone to filter for payouts with total deduction <= maximum
    - Use both together to create a range (min <= total deduction <= max)
    - Values should be numbers (no currency symbols or formatting)

12. **Combining Filters**: All filters can be combined together:
    ```
    # Remittance example
    ?date_preset=this_month&filter.status=$eq:pending&total_profit_min=1000&total_profit_max=5000&search=urgent&page=1&limit=20
    
    # Payout example
    ?date_preset=this_month&filter.status=$eq:disbursed&amount_min=1000&amount_max=5000&total_deduction_max=300&page=1&limit=20
    ```

