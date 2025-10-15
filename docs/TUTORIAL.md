# Complete Tutorial: From Packet Capture to Web Crawler

This tutorial will teach you how to use packet capture to discover APIs and build web crawlers.

## Table of Contents

1. [Understanding Packet Capture](#understanding-packet-capture)
2. [Using the Tool](#using-the-tool)
3. [Analyzing Results](#analyzing-results)
4. [Building a Crawler](#building-a-crawler)
5. [Real-World Example](#real-world-example)

## Understanding Packet Capture

### What is Packet Capture?

Packet capture (or network sniffing) is the process of intercepting and logging network traffic. For web development, this means:

- Capturing HTTP/HTTPS requests
- Recording API calls
- Analyzing request/response data
- Understanding data flow

### Why Use Packet Capture?

- **API Discovery**: Find hidden or undocumented APIs
- **Reverse Engineering**: Understand how web apps work
- **Data Collection**: Identify data sources for scraping
- **Debugging**: Analyze network issues

### Traditional vs. Automated

**Traditional Method:**
1. Open browser DevTools (F12)
2. Go to Network tab
3. Refresh page
4. Manually search through hundreds of requests
5. Copy API details by hand

**Automated Method (This Tool):**
1. Run: `node index.js <URL> <keywords>`
2. Get matched requests automatically
3. Results saved to JSON files

## Using the Tool

### Installation

```bash
git clone https://github.com/your-username/web-packet-capture.git
cd web-packet-capture
npm install
```

### Basic Command

```bash
node index.js <URL> [keywords]
```

### Step-by-Step Guide

#### Step 1: Identify Your Target

Choose the website you want to analyze:
```
https://example.com/user/profile
```

#### Step 2: Identify Keywords

Think about what data you're looking for:
- API-related: `api`, `graphql`, `rest`
- User data: `user`, `profile`, `account`
- Specific values: `123456`, `email`, `token`

#### Step 3: Run the Tool

```bash
node index.js https://example.com/user/profile "api,user,profile"
```

#### Step 4: Check Output

The tool will display:
- Number of requests captured
- Matched requests with keywords
- Preview of response data

#### Step 5: Analyze Files

Open the generated files:
```bash
# View matched requests
cat captures/matched-requests-*.json | jq

# View all requests
cat captures/all-requests-*.json | jq
```

## Analyzing Results

### Understanding the Output Files

#### all-requests-*.json Structure

```json
[
  {
    "type": "request",
    "method": "POST",
    "url": "https://api.example.com/user",
    "headers": {
      "content-type": "application/json",
      "authorization": "Bearer ..."
    },
    "postData": "{\"userId\":\"123\"}",
    "timestamp": "2025-10-15T..."
  },
  {
    "type": "response",
    "status": 200,
    "url": "https://api.example.com/user",
    "body": "{\"user\":{...}}",
    "contentType": "application/json",
    "timestamp": "2025-10-15T..."
  }
]
```

#### matched-requests-*.json Structure

```json
[
  {
    "url": "https://api.example.com/user",
    "status": 200,
    "matchedKeywords": ["api", "user"],
    "body": "{\"user\":{...}}",
    "timestamp": "2025-10-15T..."
  }
]
```

### Key Information to Extract

From the captured data, identify:

1. **API Endpoint**: The URL of the API
2. **Method**: GET, POST, PUT, DELETE, etc.
3. **Headers**: Required headers (Content-Type, Authorization)
4. **Parameters**: Query params or request body
5. **Response Format**: JSON structure of the response

### Example Analysis

Let's say you found this request:

```json
{
  "method": "POST",
  "url": "https://api.example.com/getUserData",
  "headers": {
    "content-type": "application/json"
  },
  "postData": "{\"type\":\"fullProfile\",\"userId\":\"123\"}"
}
```

**Extracted Information:**
- **Endpoint**: `https://api.example.com/getUserData`
- **Method**: `POST`
- **Content-Type**: `application/json`
- **Parameters**:
  - `type`: "fullProfile"
  - `userId`: "123"

## Building a Crawler

Now that you've identified the API, build a crawler to fetch data programmatically.

### Step 1: Test the API

Use `curl` to verify:

```bash
curl -X POST https://api.example.com/getUserData \
  -H "Content-Type: application/json" \
  -d '{"type":"fullProfile","userId":"123"}'
```

### Step 2: Write a Simple Script

```javascript
// crawler.js
const https = require('https');

function apiRequest(userId) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      type: 'fullProfile',
      userId: userId
    });

    const options = {
      hostname: 'api.example.com',
      path: '/getUserData',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// Usage
apiRequest('123').then(data => {
  console.log('User Data:', data);
});
```

### Step 3: Add Error Handling

```javascript
async function safeApiRequest(userId) {
  try {
    const data = await apiRequest(userId);
    return data;
  } catch (error) {
    console.error('API Error:', error.message);
    return null;
  }
}
```

### Step 4: Add Data Processing

```javascript
function processUserData(data) {
  return {
    name: data.user.name,
    email: data.user.email,
    profile: data.user.profile,
    // ... extract needed fields
  };
}
```

### Step 5: Save to File

```javascript
const fs = require('fs');

function saveData(data, filename) {
  fs.writeFileSync(
    filename,
    JSON.stringify(data, null, 2)
  );
  console.log(`Data saved to ${filename}`);
}
```

## Real-World Example

Let's build a complete crawler for a cryptocurrency platform.

### Goal

Fetch user position data from Hyperliquid.

### Step 1: Capture Packets

```bash
node index.js https://hypurrscan.io/address/0x8e096995... "position,perps"
```

### Step 2: Analyze Results

Found API call:
```json
{
  "method": "POST",
  "url": "https://api.hyperliquid.xyz/info",
  "postData": "{\"type\":\"clearinghouseState\",\"user\":\"0x8e096995...\"}"
}
```

### Step 3: Build Crawler

```javascript
const https = require('https');

function getPositions(address) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      type: 'clearinghouseState',
      user: address
    });

    const options = {
      hostname: 'api.hyperliquid.xyz',
      path: '/info',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// Usage
const address = '0x8e096995c3e4a3f0bc5b3ea1cba94de2aa4d70c9';

getPositions(address).then(data => {
  console.log('Account Value:', data.marginSummary.accountValue);
  console.log('Positions:');

  data.assetPositions.forEach(pos => {
    console.log(`- ${pos.position.coin}: ${pos.position.szi}`);
  });
});
```

### Step 4: Format Output

```javascript
function formatPositions(data) {
  const positions = data.assetPositions.map(asset => ({
    coin: asset.position.coin,
    size: Math.abs(parseFloat(asset.position.szi)),
    direction: parseFloat(asset.position.szi) > 0 ? 'LONG' : 'SHORT',
    value: parseFloat(asset.position.positionValue),
    pnl: parseFloat(asset.position.unrealizedPnl)
  }));

  return {
    accountValue: data.marginSummary.accountValue,
    totalPositions: positions.length,
    positions: positions
  };
}
```

### Step 5: Complete Script

```javascript
async function main() {
  const address = process.argv[2] || '0x8e096995...';

  console.log(`Fetching data for ${address}...`);

  const rawData = await getPositions(address);
  const formatted = formatPositions(rawData);

  console.log(`\nAccount Value: $${formatted.accountValue}`);
  console.log(`Total Positions: ${formatted.totalPositions}\n`);

  formatted.positions.forEach((pos, i) => {
    console.log(`${i + 1}. ${pos.coin}`);
    console.log(`   Direction: ${pos.direction}`);
    console.log(`   Size: ${pos.size}`);
    console.log(`   Value: $${pos.value}`);
    console.log(`   PnL: $${pos.pnl}\n`);
  });

  // Save to file
  saveData(formatted, `positions-${address}.json`);
}

main();
```

## Best Practices

### 1. Respect Rate Limits

```javascript
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Use between requests
await delay(1000); // Wait 1 second
```

### 2. Handle Errors Gracefully

```javascript
async function safeRequest(fn, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === retries - 1) throw error;
      await delay(1000 * (i + 1)); // Exponential backoff
    }
  }
}
```

### 3. Validate Data

```javascript
function validateResponse(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid response format');
  }
  // Add more validation
  return true;
}
```

### 4. Log Activity

```javascript
function log(message, level = 'info') {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [${level}] ${message}`);
}
```

## Troubleshooting

### Problem: No Requests Captured

**Solutions:**
- Increase wait time in config
- Check if page loaded successfully
- Try with `headless: false` to see browser

### Problem: API Requires Authentication

**Solutions:**
- Check for cookies in captured headers
- Look for authorization tokens
- May need to login first and capture session

### Problem: Different Response Format

**Solutions:**
- Compare with browser response
- Check Content-Type header
- Verify request parameters

## Conclusion

You now know how to:
1. Capture network packets automatically
2. Analyze API requests and responses
3. Build custom web crawlers
4. Handle real-world scenarios

Use this knowledge responsibly and ethically!

## Resources

- [Puppeteer Documentation](https://pptr.dev/)
- [HTTP Protocol Guide](https://developer.mozilla.org/en-US/docs/Web/HTTP)
- [API Design Patterns](https://restfulapi.net/)

---

Happy crawling!
