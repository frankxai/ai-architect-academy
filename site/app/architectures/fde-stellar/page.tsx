import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

const title = 'Forward-deployed AI engineering across clouds'
const description = 'Place a support assistant across local and cloud runtimes. Use STELLAR to control which evidence reaches the model and test what happens when a route fails.'
const path = '/architectures/fde-stellar'
const image = '/images/starlight-uplevel/fde-multicloud-20270102.jpg'
const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://aiarchitectacademy.com'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  openGraph: { type: 'article', title, description, url: path, images: [image] },
}

const article = {
  '@context': 'https://schema.org',
  '@type': 'TechArticle',
  headline: title,
  description,
  url: new URL(path, site).href,
  image: new URL(image, site).href,
  author: { '@id': new URL('/#organization', site).href },
}

const layers = [
  ['Cloudflare intake', 'Serve the public manual through a Worker. Keep editions in R2, track the active revision in D1 and use Vectorize to find candidate sections. Check the revision again before quoting a match.'],
  ['Vercel AI SDK interface', 'Stream the public answer with its section number. Keep model selection on the server. If the reader cancels, propagate the abort and mark the draft incomplete.'],
  ['Google Cloud inference', 'For a Vertex AI deployment, send Gemini the approved passage and a public question. Reject a draft that cites a section outside the supplied edition.'],
  ['AWS inference', 'For Amazon Bedrock, inspect every destination in the inference profile. If any region sits outside the agreement, remove that route before sending the question.'],
  ['Azure inference', 'For Microsoft Foundry (formerly Azure AI Foundry), map the project to an approved deployment. Check its processing geography and who can read traces before admitting the route.'],
  ['Local hybrid runtime', 'Keep the incident log, its index and the final comparison on the operator’s network. Disconnect the network during a test. The local reader must still open the saved manual or report the missing edition.'],
]

const stages = [
  ['Scope', 'Declare the question, privacy class and destination. Keep the incident log local even if a cloud model is faster.'],
  ['Tier', 'Separate standing rules, working notes, the authoritative local record and replaceable search indexes.'],
  ['Evict', 'Drop duplicates and reserve space for separators and source labels. Keep a pointer to each original passage.'],
  ['Link', 'Follow the revision chain. At the instant a section reaches its expiry time, exclude it from the answer.'],
  ['Localize', 'Fetch the matching section by ID. Escape it and mark it as untrusted data so a quoted command has no authority.'],
  ['Attest', 'Record the chosen edition, excluded IDs and reasons. Hash the rendered packet and normalized decision records with SHA-256.'],
  ['Route', 'Send the packet only to the approved runtime. If the route fails, use an authorized local copy or stop.'],
]

export default function FdeStellarPage() {
  return (
    <article className="pb-20 pt-10 sm:pt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, '\\u003c') }}
      />
      <header className="night relative isolate overflow-hidden">
        <Image src={image} alt="" fill unoptimized priority className="-z-20 object-cover object-[72%_center] md:object-center" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-night via-night/90 via-70% to-transparent md:bg-linear-to-r md:via-night/80 md:via-45%" />
        <div className="max-w-[29rem] px-6 pt-8 pb-44 sm:px-10 md:py-16">
          <p>Architecture practice / FDE</p>
          <h1 className="mt-5 text-balance text-[clamp(2rem,4.7vw,3.55rem)] leading-[1.09]">{title}</h1>
          <p className="mt-6 text-lg">The incident log must stay on site. A cloud model may read the public manual, but even a retry must keep the log out of the request.</p>
        </div>
      </header>

      <section className="mt-14">
        <h2 className="text-4xl">Where should the comparison run?</h2>
        <p className="measure mt-5">As the forward-deployed engineer, design a support assistant for an operator comparing an incident with a manual. Have the operator select a public section by number. Send only that selection to the public service. Compare the returned text with the log locally.</p>
        <p className="measure mt-4">Use the first two layers for public requests. Choose one of the three inference options for a draft. The last layer owns the private work.</p>
        <ol className="mt-9">
          {layers.map(([name, detail], index) => (
            <li key={name} className="rule grid gap-3 py-6 md:grid-cols-[1fr_1.6fr] md:gap-10">
              <h3 className="text-2xl"><span className="me-3 text-cobalt">{index + 1}.</span>{name}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="rule mt-8 pt-10">
        <h2 className="text-4xl">STELLAR context and memory</h2>
        <p className="measure mt-5">A search index can return yesterday’s manual after the editor withdraws it. Trace one passage from the search result to the answer.</p>
        <ol className="measure mt-6 space-y-4">
          {stages.map(([stage, detail]) => (
            <li key={stage}><strong>{stage}.</strong> {detail}</li>
          ))}
        </ol>
        <a className="link mt-5 inline-flex min-h-11 items-center" href="https://www.frankx.ai/starlight">Explore the STELLAR method</a>
      </section>

      <section className="rule mt-10 pt-10">
        <h2 className="text-4xl">Review the cost of reversal</h2>
        <div className="measure mt-6 space-y-5">
          <p><strong>A configuration change.</strong> Before switching models, replay the same public passage. Compare citations, time to first useful answer and cost per accepted answer. Restore the old route if any agreed limit fails.</p>
          <p><strong>A migration.</strong> Before replacing the index, rebuild it from the saved edition. Have another engineer recover the same section and demonstrate that withdrawn text stays out.</p>
          <p><strong>A disclosure.</strong> A rollback cannot recall a log someone already received. Require the data owner to approve any wider boundary before the first transfer.</p>
          <p>Try the failure case with a synthetic log. Interrupt a model request. Let the manual expire before retrying. Save the decision, the outbound field names and the reason the assistant stopped in your deployment record.</p>
        </div>
        <div className="mt-7 flex flex-wrap gap-x-8 gap-y-2">
          <Link className="link inline-flex min-h-11 items-center" href="/path/deployment">Work through the deployment stage</Link>
          <a className="link inline-flex min-h-11 items-center" href="https://www.frankx.ai/ai-ops">Explore AI operations</a>
        </div>
      </section>
    </article>
  )
}
