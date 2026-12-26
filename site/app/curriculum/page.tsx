import type { Metadata } from 'next'
import { CurriculumArchitectureStrip } from '@/components/CurriculumArchitectureStrip'
import { CurriculumVisualExplorer } from '@/components/CurriculumVisualExplorer'
import { SpineBlueprintGallery } from '@/components/SpineBlueprintGallery'
import { AppliedLessonsPointer } from '@/components/PathwayRole'
import { PATHWAY_ROLE } from '@/lib/pathway-role'
import curriculum from '@/data/curriculum.json'

export const metadata: Metadata = {
  title: 'Course material',
  description: 'The open repository behind the advanced pathway in AI architecture: design patterns, labs, learning paths, governance and evaluation, each linked to its source file.',
}

export default function CurriculumPage() {
  return (
    <article className="pb-20 pt-20">
      <p className="eyebrow">Course material</p>
      <h1 className="mt-4 max-w-3xl text-[clamp(2rem,5vw,3.5rem)] leading-[1.05]">
        AI architecture patterns, labs and guides you can read today
      </h1>
      <p className="measure mt-6" style={{ color: 'var(--ink-2)' }}>
        {PATHWAY_ROLE} This page lists the open repository that the pathway draws on, and each item links to its source file.{' '}
        <AppliedLessonsPointer />
      </p>
      <p className="measure mt-4" style={{ color: 'var(--ink-2)' }}>
        The list was generated from{' '}
        <a className="link" href={curriculum.repo}>
          the repository
        </a>{' '}
        on {curriculum.measuredAt}. Files may have changed since then. The counts are of the items listed here.
      </p>

      <CurriculumArchitectureStrip sections={curriculum.sections} measuredAt={curriculum.measuredAt} />

      <CurriculumVisualExplorer />
      <SpineBlueprintGallery />

      <div className="mt-14 space-y-14">
        {curriculum.sections.map((s) => (
          <section key={s.id} aria-labelledby={`sec-${s.id}`} className="rule pt-8">
            <div className="flex items-baseline justify-between gap-6">
              <h2 id={`sec-${s.id}`} className="text-2xl">
                {s.label}
              </h2>
              <span className="display text-2xl" style={{ color: 'var(--ink-3)' }}>
                {s.count}
              </span>
            </div>
            <ul className="mt-5 grid gap-x-8 gap-y-2 sm:grid-cols-2">
              {s.items.map((item) => (
                <li key={item.href}>
                  <a className="link" href={item.href}>
                    {item.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  )
}
