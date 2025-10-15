#!/usr/bin/env node

/**
 * Web Packet Capture Tool
 * 一键抓包工具 - 自动捕获网页请求并搜索关键词
 *
 * @author Your Name
 * @license MIT
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// 配置参数
const config = {
  url: process.argv[2] || '',
  keywords: (process.argv[3] || '').split(',').filter(k => k),
  outputDir: './captures',
  timeout: 30000, // 30秒超时
  headless: true,
  waitTime: 5000 // 等待额外异步请求的时间
};

// 存储捕获的请求
const capturedRequests = [];

/**
 * 主函数：启动抓包
 */
async function capturePackets() {
  if (!config.url) {
    console.error('❌ 错误: 请提供目标URL');
    console.log('用法: node index.js <URL> [关键词]');
    console.log('示例: node index.js https://example.com "api,data"');
    process.exit(1);
  }

  console.log('🚀 启动自动化抓包工具...\n');
  console.log(`📍 目标URL: ${config.url}`);
  if (config.keywords.length > 0) {
    console.log(`🔍 关键词: ${config.keywords.join(', ')}`);
  }
  console.log('');

  const browser = await puppeteer.launch({
    headless: config.headless,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // 启用请求拦截
  await page.setRequestInterception(false);

  // 监听所有网络请求
  page.on('request', request => {
    const requestData = {
      type: 'request',
      method: request.method(),
      url: request.url(),
      headers: request.headers(),
      postData: request.postData(),
      resourceType: request.resourceType(),
      timestamp: new Date().toISOString()
    };
    capturedRequests.push(requestData);
  });

  // 监听所有响应
  page.on('response', async response => {
    const request = response.request();
    let responseBody = null;
    let contentType = response.headers()['content-type'] || '';

    try {
      // 只捕获文本类型的响应（JSON, HTML等）
      if (contentType.includes('json') ||
          contentType.includes('text') ||
          contentType.includes('javascript')) {
        responseBody = await response.text();
      }
    } catch (e) {
      // 有些响应可能无法读取，忽略错误
    }

    const responseData = {
      type: 'response',
      status: response.status(),
      statusText: response.statusText(),
      url: response.url(),
      headers: response.headers(),
      body: responseBody,
      contentType: contentType,
      timestamp: new Date().toISOString()
    };

    capturedRequests.push(responseData);
  });

  console.log('⏳ 正在加载页面...');

  try {
    // 访问目标页面
    await page.goto(config.url, {
      waitUntil: 'networkidle2',
      timeout: config.timeout
    });

    // 等待额外的异步请求
    console.log('⏳ 等待异步请求完成...');
    await new Promise(resolve => setTimeout(resolve, config.waitTime));

  } catch (error) {
    console.error('❌ 页面加载错误:', error.message);
  }

  await browser.close();

  console.log(`\n✅ 抓包完成！共捕获 ${capturedRequests.length} 个网络请求\n`);

  // 分析和搜索关键词
  analyzeAndSearch();
}

/**
 * 分析抓包数据并搜索关键词
 */
function analyzeAndSearch() {
  if (config.keywords.length === 0) {
    console.log('💡 未指定关键词，将保存所有请求');
    saveResults([]);
    return;
  }

  console.log('🔍 开始搜索关键词...\n');

  const matchedRequests = [];

  capturedRequests.forEach((item, index) => {
    if (item.type === 'response' && item.body) {
      // 检查URL或响应体是否包含关键词
      const urlLower = item.url.toLowerCase();
      const bodyLower = item.body.toLowerCase();

      const matchedKeywords = config.keywords.filter(keyword =>
        urlLower.includes(keyword.toLowerCase()) ||
        bodyLower.includes(keyword.toLowerCase())
      );

      if (matchedKeywords.length > 0) {
        matchedRequests.push({
          index,
          url: item.url,
          status: item.status,
          contentType: item.contentType,
          matchedKeywords,
          body: item.body,
          timestamp: item.timestamp
        });
      }
    }
  });

  // 显示匹配结果
  if (matchedRequests.length === 0) {
    console.log('❌ 未找到匹配的请求');
    console.log('\n💡 提示: 尝试修改关键词或检查页面是否正确加载');
  } else {
    console.log(`✅ 找到 ${matchedRequests.length} 个匹配的请求:\n`);

    matchedRequests.forEach((match, i) => {
      console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
      console.log(`📦 匹配 #${i + 1}`);
      console.log(`🔗 URL: ${match.url}`);
      console.log(`📊 状态: ${match.status}`);
      console.log(`🏷️  类型: ${match.contentType}`);
      console.log(`🎯 匹配关键词: ${match.matchedKeywords.join(', ')}`);
      console.log(`⏰ 时间: ${match.timestamp}`);

      // 尝试解析JSON
      try {
        const json = JSON.parse(match.body);
        console.log(`📄 响应数据预览:`);
        console.log(JSON.stringify(json, null, 2).substring(0, 500) + '...');
      } catch (e) {
        console.log(`📄 响应数据预览:`);
        console.log(match.body.substring(0, 300) + '...');
      }
      console.log('');
    });
  }

  // 保存结果到文件
  saveResults(matchedRequests);
}

/**
 * 保存抓包结果到文件
 */
function saveResults(matchedRequests) {
  // 创建输出目录
  if (!fs.existsSync(config.outputDir)) {
    fs.mkdirSync(config.outputDir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

  // 保存所有请求
  const allRequestsFile = path.join(config.outputDir, `all-requests-${timestamp}.json`);
  fs.writeFileSync(allRequestsFile, JSON.stringify(capturedRequests, null, 2));

  // 保存匹配的请求
  if (matchedRequests.length > 0) {
    const matchedFile = path.join(config.outputDir, `matched-requests-${timestamp}.json`);
    fs.writeFileSync(matchedFile, JSON.stringify(matchedRequests, null, 2));

    console.log('\n💾 结果已保存:');
    console.log(`   - 所有请求: ${allRequestsFile}`);
    console.log(`   - 匹配请求: ${matchedFile}`);
  } else {
    console.log('\n💾 结果已保存:');
    console.log(`   - 所有请求: ${allRequestsFile}`);
  }
}

/**
 * 显示使用帮助
 */
function showHelp() {
  console.log(`
📦 Web Packet Capture Tool - 一键抓包工具

用法:
  node index.js <URL> [关键词]

参数:
  URL      - 要抓包的网页地址（必需）
  关键词   - 逗号分隔的搜索关键词（可选）

示例:
  # 抓取所有请求
  node index.js https://example.com

  # 搜索包含特定关键词的请求
  node index.js https://example.com "api,data,user"

  # 搜索 API 相关请求
  node index.js https://api.example.com/users "token,auth"

输出:
  - captures/all-requests-*.json     所有请求和响应
  - captures/matched-requests-*.json 匹配关键词的请求

更多信息:
  https://github.com/your-username/web-packet-capture
`);
}

// 处理命令行参数
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  showHelp();
  process.exit(0);
}

// 运行主程序
capturePackets().catch(error => {
  console.error('❌ 程序错误:', error);
  process.exit(1);
});
