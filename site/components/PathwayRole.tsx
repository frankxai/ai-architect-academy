import { APPLIED_LESSONS_LEAD, STARLIGHT_ACADEMY_URL } from '@/lib/pathway-role'

export function AppliedLessonsPointer() {
  return (
    <>
      {APPLIED_LESSONS_LEAD}{' '}
      <a className="link" href={STARLIGHT_ACADEMY_URL}>
        Starlight Academy
      </a>
      .
    </>
  )
}
