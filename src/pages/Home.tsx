import Hero from '../components/sections/hero/Hero';
import SkillsMarquee from '../components/sections/skills/SkillsMarquee';
import Contact from '../components/sections/contact/Contact';
import Projects from '../components/sections/projects/Projects';
import Journey from '../components/sections/timeline/Journey';
import { usePageMeta } from '../hooks/usePageMeta';

/** Home page: the cinematic hero, the skills marquee, selected
 * projects, journey, contact. */
export default function Home() {
  usePageMeta(
    'Alexander Nzaywa — Data engineer & software developer',
    'Alexander Mutsala Nzaywa — data engineer who builds software, from pipelines to production APIs. Kenya, open to remote.',
  );

  return (
    <>
      <Hero />
      <SkillsMarquee />
      <Projects />
      <Journey />
      <Contact />
    </>
  );
}
