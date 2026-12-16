import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import { person, introduction } from './data'
import { External, Heading, Navbar, Photo, ResumeLinks } from './ui'
import Contact, { Footer } from './Contact'
import { Achievements, Goals, Interests } from './Sections'
import Education from './Education'
import Credentials from './Credentials.jsx'
import Experience from './Experience.jsx'
import About from './About'
import Skills from './Skills'
import Projects from './Projects'
import GitHub from './GitHub'
import { WaterRipple } from './OpticalEffects'
import { useSiteAnimation } from './animation'

function Hero() {
  const [givenName, ...surname] = person.displayName.split(' ')
  const blazerPortrait = __HERO_PORTRAIT_URL__.endsWith('/hero-portrait-blazer.jpeg')
  return <section id="home" className="hero" aria-labelledby="hero-title">
    <div className="hero-main wrap">
      <div className="hero-type">
        <p className="eyebrow hero-intro">COMPUTER SCIENCE / CLOUD / SOFTWARE</p>
        <h1 id="hero-title" aria-label={person.displayName}>
          <span className="hero-line" aria-hidden="true"><span>{givenName}</span></span>
          <span className="hero-line" aria-hidden="true"><span>{surname.join(' ')}<b>.</b></span></span>
        </h1>
        <div className="hero-copy">
          <p className="hero-role">{person.title}</p>
          <p className="hero-tagline">{person.tagline}</p>
          <p className="intro">{introduction}</p>
          <div className="actions"><a href="#projects" className="button primary">Explore My Work <ArrowUpRight size={17} aria-hidden="true" /></a><External href={person.resume} className="button hero-resume">View Resume</External></div>
        </div>
        <div className="hero-meta eyebrow"><span>Based in {person.location}</span><span>B.Tech CSE — Class of {person.graduation}</span></div>
      </div>
      {__HERO_PORTRAIT_URL__ ? <div className="hero-art hero-portrait-art">
        <div className="hero-portrait-scene">
          <div className="hero-portrait-outline" aria-hidden="true" />
          <div className="hero-portrait-panel" aria-hidden="true" />
          <div className="hero-portrait-frame">
            {__HERO_PORTRAIT_URL__.endsWith('/hero-portrait-front.webp') ? (
              <img className="hero-portrait-cutout" src={__HERO_PORTRAIT_URL__}
                alt={person.displayName + ' looking at the camera'} width="1000" height="1000" fetchPriority="high" decoding="async" />
            ) : <svg className="hero-portrait-cutout" viewBox={blazerPortrait ? '640 430 1740 1810' : '240 428 626 692'} preserveAspectRatio="xMidYMax meet"
              role="img" aria-label={person.displayName + (blazerPortrait ? ' wearing a blazer' : ' wearing glasses and a checked shirt')}>
              <defs>
                <clipPath id="hero-portrait-silhouette">
                  <path d={blazerPortrait ? `M710 2240 Q724 2030 765 1850 Q789 1650 830 1528
                    Q843 1486 891 1466 Q1024 1413 1208 1368 Q1237 1320 1290 1266
                    Q1289 1227 1277 1196 Q1250 1162 1225 1080 Q1202 1087 1197 1059
                    Q1174 1010 1174 966 Q1173 950 1183 935 Q1163 891 1151 829
                    Q1123 780 1135 721 Q1158 642 1220 590 Q1253 550 1317 520
                    Q1316 510 1292 500 Q1318 505 1334 509 Q1360 505 1380 503
                    Q1404 501 1441 508 Q1521 507 1550 544 Q1640 582 1687 675
                    Q1711 719 1707 767 Q1698 805 1677 845 L1664 914
                    Q1684 941 1669 982 Q1655 1003 1649 1030 Q1657 1049 1642 1056
                    Q1632 1062 1621 1056 Q1615 1114 1604 1154 L1608 1198
                    Q1663 1259 1682 1329 Q1847 1379 1987 1434 Q2064 1457 2089 1497
                    Q2138 1587 2184 1691 Q2234 1834 2265 2034 L2293 2240 Z` : `M324 1120 Q319 1093 324 1063 Q296 1048 269 1020
                    Q280 995 291 969 Q306 931 318 897 Q331 860 342 825 Q350 798 374 784
                    Q394 771 430 765 Q463 752 481 741 Q493 724 502 708 Q503 692 497 674
                    L493 653 Q483 652 477 640 Q465 626 465 613 Q464 601 475 599
                    Q472 571 467 547 Q457 524 465 512 Q476 492 498 480
                    Q518 470 541 469 Q565 464 586 471 Q615 477 627 500
                    Q636 514 630 533 L631 573 Q632 580 638 583 L639 591 L634 592
                    Q634 614 630 635 Q626 669 612 694 L615 705 Q625 710 630 721
                    L642 741 Q658 750 696 765 Q729 774 753 787 Q774 800 783 831
                    Q795 873 803 911 Q816 963 833 1008 L835 1018 Q813 1042 787 1059
                    Q783 1082 780 1120 Z`} />
                </clipPath>
              </defs>
              <image href={__HERO_PORTRAIT_URL__} width={blazerPortrait ? 2752 : 1066} height={blazerPortrait ? 3669 : 1600}
                clipPath="url(#hero-portrait-silhouette)" />
            </svg>}
          </div>
        </div>
      </div> : person.heroImage && <div className="hero-art"><div className="hero-image-depth"><WaterRipple><Photo image={person.heroImage} eager /></WaterRipple></div></div>}
    </div>
  </section>
}

export default function App() {
  useSiteAnimation()
  return <>
    <a href="#main" className="skip">Skip to main content</a>
    <Navbar />
    <main id="main">
      <Hero />
      <About />
      <Projects />
      <Skills />
      <Education />
      <Experience />
      <Credentials />
      <Achievements />
      <GitHub />
      <Interests />
      <Goals />
      {person.resume && <section className="section wrap" id="resume"><Heading label="RESUME" title="Resume." /><div className="actions"><ResumeLinks /></div></section>}
      <Contact />
    </main>
    <Footer />
  </>
}
