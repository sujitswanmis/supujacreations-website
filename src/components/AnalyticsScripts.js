'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import {
  GA_MEASUREMENT_ID,
  CLARITY_PROJECT_ID,
  generateUuid,
  getVisitorIdentity,
  sendTrackPayload,
  trackEvent,
} from '../lib/analytics';

export default function AnalyticsScripts() {
  const pathname = usePathname() || '/';
  const activeStateRef = useRef({
    viewId: '',
    pagePath: '',
    activeSeconds: 0,
    lastSentSeconds: 0,
    maxScrollPercent: 0,
  });
  const lastPageviewRef = useRef({ path: '', ts: 0 });

  // Delegated high-value CTA click tracking
  useEffect(() => {
    function handleClick(event) {
      const anchor = event.target?.closest?.('a[href]');
      if (!anchor) return;

      const href = anchor.getAttribute('href') || '';
      const linkText = (
        anchor.textContent ||
        anchor.getAttribute('aria-label') ||
        ''
      )
        .trim()
        .slice(0, 80);
      const pagePath = window.location.pathname;

      if (href.includes('wa.me') || href.includes('api.whatsapp.com')) {
        trackEvent('whatsapp_click', {
          link_url: href,
          link_text: linkText,
          page_path: pagePath,
        });
      } else if (href.startsWith('tel:')) {
        trackEvent('phone_click', {
          link_url: href,
          link_text: linkText,
          page_path: pagePath,
        });
      } else if (href.startsWith('mailto:')) {
        trackEvent('email_click', {
          link_url: href,
          link_text: linkText,
          page_path: pagePath,
        });
      } else if (
        href.includes('spc.supujacreations.com') ||
        href.includes('app.supujacreations.com')
      ) {
        trackEvent('workspace_app_click', {
          link_url: href,
          link_text: linkText,
          page_path: pagePath,
        });
      }
    }

    document.addEventListener('click', handleClick, { passive: true });
    return () => document.removeEventListener('click', handleClick);
  }, []);

  // 1st-party pageview, active dwell duration, and scroll depth tracking
  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    if (typeof navigator !== 'undefined' && navigator.webdriver === true) return;

    const nowMs = Date.now();
    if (
      lastPageviewRef.current.path === pathname &&
      nowMs - lastPageviewRef.current.ts < 2500
    ) {
      return;
    }
    lastPageviewRef.current = { path: pathname, ts: nowMs };

    const flushDuration = (useBeacon = false, minDelta = 1) => {
      const state = activeStateRef.current;
      if (!state.viewId) return;
      const delta = state.activeSeconds - state.lastSentSeconds;
      if (delta < minDelta && state.maxScrollPercent === 0) return;

      state.lastSentSeconds = state.activeSeconds;
      sendTrackPayload(
        {
          type: 'duration',
          viewId: state.viewId,
          pagePath: state.pagePath,
          durationSeconds: state.activeSeconds,
          deltaSeconds: Math.max(0, delta),
          maxScrollPercent: state.maxScrollPercent,
        },
        useBeacon
      );
    };

    const viewId = generateUuid();
    activeStateRef.current = {
      viewId,
      pagePath: pathname,
      activeSeconds: 0,
      lastSentSeconds: 0,
      maxScrollPercent: 0,
    };

    const { isNewSession } = getVisitorIdentity();
    const searchParams = new URLSearchParams(window.location.search || '');
    const screenSize =
      typeof window.screen !== 'undefined'
        ? `${window.screen.width}x${window.screen.height}`
        : '';

    sendTrackPayload({
      type: 'pageview',
      viewId,
      pagePath: pathname,
      pageTitle: document.title || '',
      referrer: document.referrer || '',
      utmSource: searchParams.get('utm_source') || '',
      utmMedium: searchParams.get('utm_medium') || '',
      utmCampaign: searchParams.get('utm_campaign') || '',
      screenSize,
      isNewSession,
    });

    const handleScroll = () => {
      const docEl = document.documentElement;
      const scrollTop = window.scrollY || docEl.scrollTop || 0;
      const maxScrollable = Math.max(
        1,
        (docEl.scrollHeight || 0) - window.innerHeight
      );
      const pct = Math.min(
        100,
        Math.max(0, Math.round((scrollTop / maxScrollable) * 100))
      );
      if (pct > activeStateRef.current.maxScrollPercent) {
        activeStateRef.current.maxScrollPercent = pct;
      }
    };

    const intervalId = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      activeStateRef.current.activeSeconds += 1;
      const unsent =
        activeStateRef.current.activeSeconds -
        activeStateRef.current.lastSentSeconds;
      if (unsent >= 15) {
        flushDuration(false, 5);
      }
    }, 1000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushDuration(true, 1);
      }
    };

    const handlePageHide = () => {
      flushDuration(true, 1);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      flushDuration(true, 1);
    };
  }, [pathname]);

  return (
    <>
      {GA_MEASUREMENT_ID ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}');
            `}
          </Script>
        </>
      ) : null}

      {CLARITY_PROJECT_ID ? (
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "${CLARITY_PROJECT_ID}");
          `}
        </Script>
      ) : null}
    </>
  );
}
