import Image from "next/image";
import { tornEdge, TEAR_HEIGHT, TEAR_WIDTH } from "@/components/tear";

/** Runs before first paint: the opening plays once per visit, on a fresh landing only. */
export const openingGate = `try{var d=document.documentElement;if(sessionStorage.getItem("kxp-opened")||location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches)d.dataset.opened="";sessionStorage.setItem("kxp-opened","1")}catch(e){document.documentElement.dataset.opened=""}`;

const SEED = 11;

/**
 * The pouch label, full screen. It rips along its own printed tear: the yellow
 * field falls away and the white band slides up to become the site header.
 * CSS only, never takes pointer events, and removes itself.
 */
export function Opening() {
  return (
    <div className="opening" aria-hidden="true">
      <div className="opening-field">
        <div className="opening-stock">
          <div className="halftone" />
        </div>
        <svg
          viewBox={`0 0 ${TEAR_WIDTH} ${TEAR_HEIGHT}`}
          preserveAspectRatio="xMidYMax slice"
          className="opening-lip"
        >
          <pattern id="opening-dots" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="5" cy="5" r="2.3" />
          </pattern>
          <Lip lift={-2} />
        </svg>
        <svg
          viewBox={`0 0 ${TEAR_WIDTH} ${TEAR_HEIGHT}`}
          preserveAspectRatio="xMidYMax slice"
          className="opening-lip opening-fibre"
        >
          <path d={tornEdge(SEED, -2, TEAR_HEIGHT)} fill="#fff" />
          <Lip lift={9} />
        </svg>
      </div>
      <div className="opening-band">
        <svg
          viewBox={`0 0 ${TEAR_WIDTH} ${TEAR_HEIGHT}`}
          preserveAspectRatio="xMidYMax slice"
          className="opening-edge"
        >
          <path d={tornEdge(SEED, 0)} fill="currentColor" />
        </svg>
      </div>
      <Image
        src="/images/studio/logo-clean.png"
        alt=""
        width={883}
        height={456}
        sizes="420px"
        preload
        className="opening-logo"
      />
    </div>
  );
}

/** Yellow label stock below the tear, with its printed dots. */
function Lip({ lift }: { lift: number }) {
  const edge = tornEdge(SEED, lift, TEAR_HEIGHT);
  return (
    <>
      <path d={edge} className="opening-lip-stock" />
      <path d={edge} fill="url(#opening-dots)" />
    </>
  );
}
