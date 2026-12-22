<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
<xsl:output method="html" encoding="UTF-8"/>
<xsl:template match="/">
<html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1"/>
<title><xsl:value-of select="rss/channel/title"/> — RSS feed</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;background:#faf6f1;color:#22303c;margin:0;padding:24px 16px 48px}.wrap{max-width:720px;margin:0 auto}.brand{font-weight:800;font-size:22px}.brand span{color:#e4572e}h1{font-size:30px;line-height:1.2;margin:18px 0 8px}.note{background:#fff;border:1.5px solid #ead9c8;border-radius:16px;padding:18px 20px;line-height:1.6}.note b{color:#b3401f}code{background:#f3e9dc;padding:2px 8px;border-radius:8px;word-break:break-all}.item{background:#fff;border:1.5px solid #eee2d4;border-radius:16px;padding:18px 20px;margin:14px 0}.item a{color:#22303c;text-decoration:none;font-size:20px;font-weight:750;line-height:1.3}.item p{color:#5a6a76;line-height:1.6;margin:8px 0 0}.date{color:#8a97a2;font-size:14px;margin-top:10px}.back{display:inline-block;margin-top:22px;background:#e4572e;color:#fff;text-decoration:none;font-weight:750;padding:12px 22px;border-radius:999px}</style>
</head><body><div class="wrap">
<div class="brand"><span>M</span> Miroriva</div>
<h1><xsl:value-of select="rss/channel/title"/></h1>
<div class="note">This is an <b>RSS feed</b> — a subscription link for feed-reader apps, not a normal web page. To follow new stories, copy this page's address from your browser and paste it into your feed reader. Or simply read the latest stories below.</div>
<xsl:for-each select="rss/channel/item">
<div class="item"><a><xsl:attribute name="href"><xsl:value-of select="link"/></xsl:attribute><xsl:value-of select="title"/></a>
<p><xsl:value-of select="description"/></p><div class="date"><xsl:value-of select="pubDate"/></div></div>
</xsl:for-each>
<a class="back" href="https://miroriva.com/">← Back to Miroriva</a>
</div></body></html>
</xsl:template>
</xsl:stylesheet>
