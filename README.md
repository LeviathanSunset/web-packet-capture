# Web Packet Capture Tool

> A powerful automated web packet capture tool that captures network requests and searches by keywords.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)](https://nodejs.org)

## Features

- Automated browser-based packet capture using Puppeteer
- Capture all HTTP/HTTPS requests and responses
- Search and filter by keywords
- Automatic saving to JSON files
- Support for custom URLs and keywords
- Beautiful command-line output
- No manual browser DevTools needed

## Installation

```bash
# Clone the repository
git clone https://github.com/your-username/web-packet-capture.git
cd web-packet-capture

# Install dependencies
npm install
```

## Quick Start

### Basic Usage

```bash
# Capture all requests from a website
node index.js https://example.com

# Capture and search for specific keywords
node index.js https://example.com "api,data,user"
```

### Real-World Example

```bash
# Find API endpoints related to "perps" or "perpetual"
node index.js https://hypurrscan.io/address/0x123... "perps,perpetual"

# Search for specific transaction or data
node index.js https://api.example.com "6754160"
```

## Usage

### Command Syntax

```bash
node index.js <URL> [keywords]
```

**Parameters:**
- `URL` - The target website URL (required)
- `keywords` - Comma-separated keywords to search for (optional)

### Examples

#### Example 1: Capture All Requests

```bash
node index.js https://github.com
```

This will capture all network requests made by the GitHub homepage.

#### Example 2: Find API Endpoints

```bash
node index.js https://example.com "api,graphql,rest"
```

This will search for requests containing "api", "graphql", or "rest".

#### Example 3: Analyze Cryptocurrency Data

```bash
node index.js https://hypurrscan.io/address/0x8e096995... "LAUNCHCOIN,6754160"
```

This will find requests related to LAUNCHCOIN or the specific amount.

## Output

### Console Output

The tool provides real-time feedback:

```
🚀 启动自动化抓包工具...

📍 目标URL: https://example.com
🔍 关键词: api, data

⏳ 正在加载页面...
⏳ 等待异步请求完成...

✅ 抓包完成！共捕获 42 个网络请求

🔍 开始搜索关键词...

✅ 找到 3 个匹配的请求:

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📦 匹配 #1
🔗 URL: https://api.example.com/data
📊 状态: 200
🏷️  类型: application/json
🎯 匹配关键词: api, data
📄 响应数据预览:
{
  "status": "success",
  "data": [...]
}
```

### File Output

Two JSON files are created in the `captures/` directory:

#### 1. all-requests-*.json
Contains all captured requests and responses:

```json
[
  {
    "type": "request",
    "method": "GET",
    "url": "https://api.example.com/data",
    "headers": {...},
    "timestamp": "2025-10-15T..."
  },
  {
    "type": "response",
    "status": 200,
    "url": "https://api.example.com/data",
    "body": "{...}",
    "contentType": "application/json",
    "timestamp": "2025-10-15T..."
  }
]
```

#### 2. matched-requests-*.json
Contains only requests matching your keywords:

```json
[
  {
    "url": "https://api.example.com/data",
    "status": 200,
    "matchedKeywords": ["api", "data"],
    "body": "{...}",
    "timestamp": "2025-10-15T..."
  }
]
```

## Use Cases

### 1. API Discovery

Find hidden API endpoints that a website uses:

```bash
node index.js https://app.example.com "api,graphql,endpoint"
```

### 2. Reverse Engineering

Understand how a web application fetches data:

```bash
node index.js https://trading.example.com "price,balance,position"
```

### 3. Data Collection

Identify data sources for web scraping projects:

```bash
node index.js https://news.example.com "article,content,json"
```

### 4. Security Analysis

Analyze network traffic for security research (ethical use only):

```bash
node index.js https://example.com "token,auth,session"
```

## Configuration

You can modify the configuration in `index.js`:

```javascript
const config = {
  outputDir: './captures',  // Output directory
  timeout: 30000,           // Page load timeout (ms)
  headless: true,           // Run browser in headless mode
  waitTime: 5000            // Wait time for async requests (ms)
};
```

## Troubleshooting

### No Matching Requests Found?

- Check if keywords are correct (case-insensitive)
- Increase `waitTime` for slow-loading pages
- Check `all-requests-*.json` to manually search
- Some sites may use WebSocket or other protocols

### Page Load Failed?

- Check network connection
- Some sites have anti-bot protection
- Try setting `headless: false` to see browser behavior

### Missing Some Requests?

- Requests may be triggered after page load
- Add page interaction (scroll, click) in the code
- Increase the wait time

## Advanced Usage

### Adding Page Interactions

Modify the code to add interactions after page load:

```javascript
await page.goto(config.url, { waitUntil: 'networkidle2' });

// Scroll to trigger lazy loading
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await new Promise(resolve => setTimeout(resolve, 2000));

// Click specific elements
await page.click('.load-more-button');
await new Promise(resolve => setTimeout(resolve, 2000));
```

### Filtering Specific Request Types

```javascript
page.on('response', async response => {
  const url = response.url();
  // Only capture API requests
  if (url.includes('/api/') || url.includes('/graphql')) {
    // Process response
  }
});
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Disclaimer

This tool is for educational and research purposes only. Always respect website terms of service and robots.txt. Use responsibly and ethically.

## Support

If you find this project helpful, please give it a star!

For issues and questions, please open an issue on GitHub.

---

Made with ❤️ for the developer community
