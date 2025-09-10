#!/usr/bin/env node

/**
 * Shopify Blog Connection Debugger
 * 
 * This script tests the connection to your Shopify store and debugs
 * blog post fetching issues step by step.
 */

const axios = require('axios');
require('dotenv').config();

const SHOPIFY_DOMAIN = process.env.SHOPIFY_STORE_DOMAIN;
const ACCESS_TOKEN = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
const API_VERSION = process.env.SHOPIFY_API_VERSION || '2025-01';

async function testShopifyConnection() {
  console.log('🔍 Shopify Blog Connection Debugger\n');
  
  // Step 1: Validate environment variables
  console.log('📋 Step 1: Validating Configuration');
  console.log('='.repeat(40));
  
  if (!SHOPIFY_DOMAIN) {
    console.error('❌ SHOPIFY_STORE_DOMAIN is not set');
    return false;
  }
  console.log(`✅ Store Domain: ${SHOPIFY_DOMAIN}`);
  
  if (!ACCESS_TOKEN) {
    console.error('❌ SHOPIFY_ADMIN_ACCESS_TOKEN is not set');
    return false;
  }
  console.log(`✅ Access Token: ${ACCESS_TOKEN.substring(0, 10)}...`);
  console.log(`✅ API Version: ${API_VERSION}\n`);

  // Step 2: Test basic shop connection
  console.log('🏪 Step 2: Testing Shop Connection');
  console.log('='.repeat(40));
  
  try {
    const shopUrl = `https://${SHOPIFY_DOMAIN}/admin/api/${API_VERSION}/shop.json`;
    console.log(`🔄 Testing: ${shopUrl}`);
    
    const shopResponse = await axios.get(shopUrl, {
      headers: {
        'X-Shopify-Access-Token': ACCESS_TOKEN,
        'Content-Type': 'application/json'
      },
      timeout: 15000
    });

    if (shopResponse.data.shop) {
      const shop = shopResponse.data.shop;
      console.log(`✅ Shop Connection Successful!`);
      console.log(`   Shop Name: ${shop.name}`);
      console.log(`   Domain: ${shop.domain}`);
      console.log(`   Plan: ${shop.plan_name || 'Unknown'}`);
      console.log(`   Country: ${shop.country_name || 'Unknown'}\n`);
    }
  } catch (error) {
    console.error('❌ Shop Connection Failed:', error.response?.data || error.message);
    return false;
  }

  // Step 3: Test blogs endpoint
  console.log('📚 Step 3: Testing Blogs Endpoint');
  console.log('='.repeat(40));
  
  try {
    const blogsUrl = `https://${SHOPIFY_DOMAIN}/admin/api/${API_VERSION}/blogs.json`;
    console.log(`🔄 Testing: ${blogsUrl}`);
    
    const blogsResponse = await axios.get(blogsUrl, {
      headers: {
        'X-Shopify-Access-Token': ACCESS_TOKEN,
        'Content-Type': 'application/json'
      },
      timeout: 15000
    });

    const blogs = blogsResponse.data.blogs || [];
    console.log(`✅ Found ${blogs.length} blog(s):`);
    
    if (blogs.length === 0) {
      console.log('⚠️ No blogs found in your store. You may need to create a blog first.');
      return false;
    }

    blogs.forEach((blog, index) => {
      console.log(`   ${index + 1}. "${blog.title}" (ID: ${blog.id}, Handle: ${blog.handle})`);
    });
    console.log('');

    // Step 4: Test blog articles for each blog
    console.log('📰 Step 4: Testing Blog Articles');
    console.log('='.repeat(40));
    
    for (const blog of blogs) {
      try {
        const articlesUrl = `https://${SHOPIFY_DOMAIN}/admin/api/${API_VERSION}/blogs/${blog.id}/articles.json`;
        console.log(`🔄 Testing articles for blog "${blog.title}": ${articlesUrl}`);
        
        const articlesResponse = await axios.get(articlesUrl, {
          headers: {
            'X-Shopify-Access-Token': ACCESS_TOKEN,
            'Content-Type': 'application/json'
          },
          params: {
            limit: 5,
            published_status: 'published',
            fields: 'id,title,summary,published_at,author,handle'
          },
          timeout: 15000
        });

        const articles = articlesResponse.data.articles || [];
        console.log(`✅ Blog "${blog.title}": Found ${articles.length} article(s)`);
        
        if (articles.length > 0) {
          articles.forEach((article, index) => {
            console.log(`   ${index + 1}. "${article.title}" by ${article.author || 'Unknown'}`);
            console.log(`      Published: ${article.published_at || 'Unknown'}`);
            console.log(`      Handle: ${article.handle}`);
          });
          console.log('');
          
          // Test fetching full article content
          const firstArticle = articles[0];
          console.log(`📄 Step 5: Testing Full Article Content for "${firstArticle.title}"`);
          console.log('='.repeat(60));
          
          const articleUrl = `https://${SHOPIFY_DOMAIN}/admin/api/${API_VERSION}/blogs/${blog.id}/articles/${firstArticle.id}.json`;
          console.log(`🔄 Testing: ${articleUrl}`);
          
          const articleResponse = await axios.get(articleUrl, {
            headers: {
              'X-Shopify-Access-Token': ACCESS_TOKEN,
              'Content-Type': 'application/json'
            },
            params: {
              fields: 'id,title,body_html,summary,published_at,created_at,updated_at,tags,handle,author'
            },
            timeout: 15000
          });

          const fullArticle = articleResponse.data.article;
          if (fullArticle) {
            console.log(`✅ Full Article Retrieved Successfully!`);
            console.log(`   Title: ${fullArticle.title}`);
            console.log(`   Author: ${fullArticle.author || 'Unknown'}`);
            console.log(`   Published: ${fullArticle.published_at}`);
            console.log(`   Tags: ${fullArticle.tags || 'None'}`);
            console.log(`   Content Length: ${fullArticle.body_html?.length || 0} characters`);
            console.log(`   Summary Length: ${fullArticle.summary?.length || 0} characters`);
            
            return {
              success: true,
              blogId: blog.id,
              blogTitle: blog.title,
              articleCount: articles.length,
              sampleArticle: fullArticle
            };
          }
        } else {
          console.log(`⚠️ Blog "${blog.title}" has no published articles`);
        }
      } catch (error) {
        console.error(`❌ Error fetching articles for blog "${blog.title}":`, error.response?.data || error.message);
      }
    }

  } catch (error) {
    console.error('❌ Blogs Endpoint Failed:', error.response?.data || error.message);
    return false;
  }

  return false;
}

async function main() {
  try {
    const result = await testShopifyConnection();
    
    if (result && result.success) {
      console.log('\n🎉 SUCCESS! Your Shopify blog connection is working!');
      console.log('='.repeat(50));
      console.log(`✅ Recommended Blog ID: ${result.blogId}`);
      console.log(`✅ Blog Title: ${result.blogTitle}`);
      console.log(`✅ Available Articles: ${result.articleCount}`);
      console.log('\n📝 Update your .env file:');
      console.log(`SHOPIFY_BLOG_ID=${result.blogId}`);
      console.log(`SHOPIFY_API_VERSION=${API_VERSION}`);
      console.log('\n🚀 You can now enable real API calls in shopifyAdminService.js!');
    } else {
      console.log('\n❌ Connection test failed. Please check your configuration and try again.');
    }
  } catch (error) {
    console.error('\n💥 Script error:', error.message);
  }
}

// Run the debug test
main();
