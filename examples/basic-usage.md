# Examples - Basic Usage

## Example 1: Capture All Requests

Capture all network requests from a website:

```bash
node index.js https://github.com
```

**Output:**
- All HTTP/HTTPS requests captured
- Saved to `captures/all-requests-*.json`

## Example 2: Find API Endpoints

Search for API-related requests:

```bash
node index.js https://example.com "api,graphql,rest"
```

**Use Case:**
- Discover hidden API endpoints
- Understand data fetching patterns
- Find GraphQL schemas

## Example 3: Cryptocurrency Trading Analysis

Analyze trading platform requests:

```bash
node index.js https://hypurrscan.io/address/0x8e096995... "perps,perpetual,position"
```

**What You'll Find:**
- API endpoints for fetching positions
- Real-time price updates
- WebSocket connections

## Example 4: Search for Specific Data

Find requests containing specific values:

```bash
node index.js https://example.com "6754160"
```

**Use Case:**
- Track specific transaction amounts
- Find data related to specific IDs
- Debug data flow

## Example 5: Social Media API Discovery

Find how social media platforms load data:

```bash
node index.js https://twitter.com/username "timeline,tweets,user"
```

**Discoveries:**
- Timeline API endpoints
- User profile data sources
- Tweet loading mechanisms

## Tips for Better Results

### 1. Use Specific Keywords

Instead of:
```bash
node index.js https://example.com "data"
```

Use:
```bash
node index.js https://example.com "userData,userProfile,userSettings"
```

### 2. Multiple Related Keywords

```bash
node index.js https://api.example.com "token,auth,session,jwt"
```

### 3. Numeric Searches

Search for IDs, amounts, or other numbers:

```bash
node index.js https://example.com "123456,price,amount"
```

## Analyzing Results

### Step 1: Check Console Output

Look for matched requests in the terminal output.

### Step 2: Open matched-requests-*.json

```bash
cat captures/matched-requests-*.json | jq
```

### Step 3: Extract API Information

From the matched requests, note:
- URL patterns
- Request methods (GET, POST)
- Request parameters
- Response structure

### Step 4: Build Your Crawler

Use the discovered API endpoints to build a proper data crawler:

```javascript
// Example based on discovered API
const response = await fetch('https://api.example.com/data', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    type: 'getData',
    params: {...}
  })
});
```

## Common Patterns

### Pattern 1: REST API

```bash
node index.js https://example.com "api/v1,api/v2,/users,/posts"
```

### Pattern 2: GraphQL

```bash
node index.js https://example.com "graphql,query,mutation"
```

### Pattern 3: WebSocket

```bash
node index.js https://example.com "ws://,wss://,socket"
```

### Pattern 4: Authentication

```bash
node index.js https://example.com "auth,login,token,bearer"
```

## Next Steps

After capturing packets:

1. Analyze the request/response structure
2. Identify required headers and parameters
3. Test API calls with curl or Postman
4. Build a proper API client or crawler
5. Implement rate limiting and error handling
