---
layout: edition
locale: en
lang: en-US
original_url: /posts/blog-ga4-adsense/
permalink: /en/posts/blog-ga4-adsense/
title: "GA4 and AdSense — Did readers reach the book cart article?"
description: "Check public tags against ads.txt, then use landing pages and ad reports to understand traffic and revenue."
date: 2026-12-30 19:00:00 +0900
topic: data
series: ai-tech-blog
series_order: 5
categories: [Data, DevOps]
tags: [GA4, AdSense, Jekyll, Privacy]
---

[Part 4](/en/posts/blog-ai-readable-writing/) clarified what “done” meant for the book cart. Once I share the article in an Instagram carousel, I have another question. Did readers follow the link to the article?

First I need to define a visit. Someone following an internal link from another post also adds a view. To identify **sessions that started on the article from the carousel**, I need both the landing page and the traffic source.

## What the blog actually loads

On December 30, 2026, I compared `_layouts/default.html` with the published Korean, English and Japanese HTML for part 4. Each head contained one Google tag loader, one GA4 configuration call and one AdSense script. Removing `ca-` from the ad script’s `ca-pub-…` value gave the publisher ID on the direct Google seller line in the [root ads.txt](/ads.txt).

This Python 3 check reads public files without printing identifiers. It inspects only the head so examples in the article cannot match themselves.

```python
import re
from urllib.request import urlopen

def read(path):
    with urlopen("https://www.sea4.net" + path, timeout=20) as r:
        return r.read().decode("utf-8")

head = read("/en/posts/blog-ai-readable-writing/").split("</head>")[0]
ga = re.findall(r"gtag/js\?id=(G-[A-Z0-9]+)", head)
assert len(ga) == 1 and head.count("gtag('config', '" + ga[0] + "')") == 1
ads = re.findall(r"adsbygoogle\.js\?client=ca-(pub-\d+)", head)
assert len(ads) == 1
rows = [[v.strip() for v in line.split(",")] for line in read("/ads.txt").splitlines()]
assert ["google.com", ads[0], "DIRECT", "f08c47fec0942fa0"] in rows
print("Tags and seller record match")
```

This check assumes the blog’s current tag formatting. If it fails, check the response URL and markup first. A match leaves script execution, GA4 event receipt and ad impressions unverified. The ads.txt file declares authorized sellers. Check site approval separately in the Sites section of AdSense.

## Reading the same post in two reports

By default, GA4 sends `page_view` on page load. If you also send it manually, check whether one navigation produces duplicate views.

1. Open the article once in a test browser with measurement permitted. Check the page event in GA4 Realtime. If missing, review consent, blocking extensions and the selected property.
2. In the Landing page report, find sessions that started on this article and add Session source / medium as a secondary dimension. In Traffic acquisition, start with that source and medium and add Landing page + query string.
3. Separate Korean, English and Japanese paths. Group URLs that differ only by campaign values for article totals while preserving acquisition details.

Suppose a reader opens part 4 from the carousel and continues to part 3. Both posts may receive a view in one session. Part 4 is the landing page. Counting the view of part 3 as another direct arrival from the carousel would overstate acquisition. These reports alone cannot identify everyone who saw the carousel.

## Comparing views with ad revenue

Select the same site and date range in AdSense and align time zones. Distinguish page views, ad impressions and estimated earnings. A page can show multiple ads or none.

**Page RPM = AdSense estimated earnings ÷ AdSense page views × 1,000**

Using GA4 sessions as the denominator produces a different metric. Skip the calculation when page views are zero. Applying site-wide RPM to the book cart post would give an unsupported figure. Leave article earnings unknown without page-level evidence.

## Check what happens before consent

I found no explicit `gtag('consent', …)` call in the shared layout. Static HTML cannot establish whether an external consent tool runs.

- Keep email addresses and membership numbers out of titles, URLs, campaign values and event parameters. Strip sensitive search terms from URLs before transmission or limit collection.
- Explain analytics, advertising, tools and how to change preferences in the privacy notice. Consent mode communicates choices to tags. Provide a separate interface and process for collecting them.
- Set consent defaults before measurement configuration and update choices before navigation. In fresh browser contexts compare network requests and cookies before a choice, after rejection, after acceptance and after withdrawal. Advanced consent mode can send cookieless pings when consent is denied.
- For personalized ads in the EEA, UK and Switzerland, review Google’s certified CMP and IAB TCF integration requirements.

I checked public files and code only. I did not verify account reports, earnings, approval or browser consent behavior. Next I’ll design the link from a Muse carousel to the original book cart post.

## References

- [Google · Measure pageviews](https://developers.google.com/analytics/devguides/collection/ga4/views)
- [Google · GA4 Landing page report](https://support.google.com/analytics/answer/12931766?hl=en)
- [Google · Traffic acquisition report](https://support.google.com/analytics/answer/12923437?hl=en)
- [Google · Ads.txt guide](https://support.google.com/adsense/answer/7532444?hl=en)
- [Google · Page RPM](https://support.google.com/adsense/answer/112030?hl=en)
- [Google · Best practices to avoid sending Personally Identifiable Information (PII)](https://support.google.com/analytics/answer/6366371?hl=en)
- [Google · Set up consent mode on websites](https://developers.google.com/tag-platform/security/guides/consent)
- [Google · Google consent management requirements for serving ads in the EEA, the UK, and Switzerland (for publishers)](https://support.google.com/adsense/answer/13554116?hl=en)
