import { useEffect, useRef, useState } from "react";
import { parseSvg } from "../utils/svgParser";

/**
 * Hook to load SVG and auto-extract plot bounding boxes
 * @param {string} svgUrl - URL to fetch SVG from (can be blob URL)
 * @returns {Object} - { svgContent, svgViewBox, plots, loading }
 */
export function useSvgPlots(svgUrl) {
  const [state, setState] = useState({
    svgContent: null,
    svgViewBox: null,
    plots: [],
    loading: false,
  });

  // Track last fetched URL to prevent duplicate fetches
  const lastFetchedUrl = useRef(null);

  useEffect(() => {
    // Skip if no URL or already fetched this URL
    if (!svgUrl) {
      setState((s) => ({ ...s, loading: false }));
      return;
    }

    if (svgUrl === lastFetchedUrl.current) {
      return;
    }

    let cancelled = false;
    setState((s) => ({ ...s, loading: true }));
    lastFetchedUrl.current = svgUrl;

    fetch(svgUrl)
      .then((res) => res.text())
      .then((text) => {
        if (cancelled) return;

        const { viewBox, content, plots } = parseSvg(text);

        setState({
          svgContent: content,
          svgViewBox: viewBox,
          plots,
          loading: false,
        });
      })
      .catch((err) => {
        console.error("Failed to load SVG:", err);
        if (!cancelled) {
          setState({
            svgContent: null,
            svgViewBox: null,
            plots: [],
            loading: false,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [svgUrl]);

  return state;
}
