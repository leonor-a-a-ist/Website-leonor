import type { ReactNode } from "react";
import MyDefaultPage from "@/src/components/DefaultPage";
import Image from "next/image";

const ORG = {
  name: "Associação TLMoto",
  nif: "514743018",
  cae: "94995",
  address: "Avenida Rovisco Pais, 1 1049-001\nLisboa, Portugal",
  country: "Portugal",
  contact: "218 419 556",
};

const TEAM_SITE = "https://tlmoto.tecnico.ulisboa.pt/";
const INSTITUTIONAL_DOMAIN = "tlmoto.pt";

const HISTORY_URL = `${TEAM_SITE}history`;
const NEWSLETTERS_URL = `${TEAM_SITE}news`;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-3xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="underline">
      {children}
    </a>
  );
}

const orgDetails: { label: string; value: ReactNode }[] = [
  { label: "Organization name", value: ORG.name },
  { label: "Charity ID (NIF)", value: ORG.nif },
  { label: "Economic Activity Code", value: ORG.cae },
  {
    label: "Registered address",
    value: <span className="whitespace-pre-line">{ORG.address}</span>,
  },
  { label: "Country", value: ORG.country },
  { label: "Contact", value: ORG.contact },
  {
    label: "Official team website",
    value: <ExternalLink href={TEAM_SITE}>{TEAM_SITE}</ExternalLink>,
  },
  { label: "Institutional domain", value: INSTITUTIONAL_DOMAIN },
];

export default function OrganizationPage() {
  return (
    <>
      <MyDefaultPage>
        <div className="text-white w-full min-h-screen flex flex-col items-center">
          <div className="w-[80%] py-[20vh] md:py-[17vh] flex flex-col gap-14 text-xl leading-relaxed text-justify">
            <h1 className="text-4xl leading-tight font-bold text-center">Associação TLMoto</h1>

            <Section title="Organization Details">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-left">
                {orgDetails.map(({ label, value }) => (
                  <div
                    key={label}
                    className="flex flex-col gap-1 p-4 rounded-xl bg-white/5 border border-white/10"
                  >
                    <span className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
                      {label}
                    </span>
                    <div className="text-base font-medium break-words">{value}</div>
                  </div>
                ))}
              </div>
            </Section>

            <Section title="About">
              <p>
                TLMoto is a student engineering project based at Instituto Superior Técnico
                (University of Lisbon, Portugal). The team brings together students from diverse
                academic backgrounds to design, build, and optimize high-performance electric
                motorcycles in the international MotoStudent competition.
              </p>
              <p>
                The project offers students the opportunity to apply their academic knowledge to a
                complex engineering challenge, combining theoretical learning with practical design,
                manufacturing, testing, and project management. It operates within an academic
                environment that encourages collaboration, and innovation.
              </p>
            </Section>

            <Image
              src="/images/history/MS25/1.webp"
              alt="Team in Motostudent 2025"
              width={600}
              height={400}
              className="mx-auto rounded-lg object-cover shadow-lg"
            />

            <Section title="Mission and Objectives">
              <p>
                TLMoto&apos;s mission is to shape the professionals of the future through the
                development of electric racing motorcycles, promoting innovation and teamwork.
              </p>
              <p>
                By involving students in the entire development process, from initial concepts and
                computer-aided design to manufacturing, system integration, and testing, TLMoto
                bridges the gap between academic learning and real-world engineering. Members
                develop technical expertise, problem-solving abilities, and teamwork skills while
                contributing to advances in electric mobility.
              </p>
              <p>
                Beyond engineering and competition, TLMoto also seeks to raise awareness of social
                causes through initiatives associated with its motorcycle prototypes.
              </p>
            </Section>

            <Section title="Our Journey">
              <p>
                TLMoto was established in 2012 as a student engineering project focused on
                participating in MotoStudent. Its first prototype, the combustion-powered TLM01i,
                competed in 2014. The team later transitioned to electric mobility, progressively
                developing its expertise in battery technology, electronics, and vehicle integration
                through successive prototypes: the TLM02e, TLM03e, TLM04e, and TLM05e.
              </p>
              {/* <p>
                The team&apos;s first motorcycle, the combustion-powered TLM01i, competed in
                MotoStudent in 2014. TLMoto subsequently moved towards electric mobility,
                progressively expanding its experience in electrical and electronic systems, battery
                technology, mechanical design, and vehicle integration. This led to the development
                of the TLM02e, TLM03e, TLM04e, and TLM05e. Each generation has brought improvements
                in the design, performance, and integration of the motorcycle&apos;s systems.
              </p> */}
              <p>
                The TLM05e is the team&apos;s lightest prototype to date, designed with engineering
                reliability at its core. Each generation builds on the knowledge and experience
                gained from previous prototypes, allowing the team to refine its engineering
                solutions and improve vehicle performance and reliability.
              </p>
              {/* <p>
                The project is a continuing engineering effort in which each new team builds on the
                knowledge and experience of its predecessors.
              </p> */}
              <p>
                <ExternalLink href={HISTORY_URL}>Read more about our history</ExternalLink>
              </p>
            </Section>

            <div className="mx-auto grid w-full grid-cols-1 justify-items-center gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg shadow-lg">
                <Image
                  src="/images/history/CNV19/12.webp"
                  alt="TLM01"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg shadow-lg">
                <Image
                  src="/images/history/MS18/1.webp"
                  alt="TLM02"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg shadow-lg">
                <Image
                  src="/images/history/MS21/1.webp"
                  alt="TLM03"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg shadow-lg">
                <Image
                  src="/images/history/ACP24/2.webp"
                  alt="TLM04"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg shadow-lg">
                <Image
                  src="/images/history/MS25/3.webp"
                  alt="TLM05"
                  fill
                  className="object-cover"
                />
              </div>
            </div>

            <Section title="Activities and Programs">
              <p>
                TLMoto&apos;s activities cover the full development cycle of an electric racing
                motorcycle, alongside the continuous training of its members:
              </p>
              <ul className="list-disc pl-6 flex flex-col gap-2">
                <li>
                  <strong>Engineering design and development:</strong> Designing and refining
                  motorcycle components to meet performance, safety, and competition requirements.
                </li>
                <li>
                  <strong>Manufacturing and prototyping:</strong> Manufacturing custom components
                  in-house, giving members practical experience with production processes.
                </li>
                <li>
                  <strong>Electric mobility:</strong> Integrating high-voltage powertrains and
                  electronic control systems for electric racing.
                </li>
                <li>
                  <strong>Testing and optimization:</strong> Evaluating the motorcycle in laboratory
                  and track conditions to improve performance and reliability.
                </li>
                <li>
                  <strong>Training and workshops:</strong> Organizing technical training sessions
                  and workshops, both internally and in collaboration with industry partners.
                </li>
                <li>
                  <strong>Exhibitions & public engagement:</strong> Presenting prototypes at
                  technology events, such as Web Summit, and university fairs to promote engineering
                  and electric mobility.
                </li>
              </ul>
              <p>
                Updates on the team&apos;s activities are published in our{" "}
                <ExternalLink href={NEWSLETTERS_URL}>newsletters</ExternalLink>.
              </p>
            </Section>

            <Image
              src="/images/joinUs/management/websummit.webp"
              alt="TLM05"
              width={600}
              height={400}
              className="mx-auto rounded-lg object-cover shadow-lg"
            />

            <Section title="Impact">
              <p>
                TLMoto complements university education by giving students practical experience in
                managing complex engineering projects under real-world constraints, developing
                technical, communication, and teamwork skills that prepare them for their future
                careers.
              </p>
              <p>
                Participation in MotoStudent allows the team to measure its work against university
                teams worldwide. The TLM02e marked a milestone as the first electric motorcycle
                built by university students in Portugal, while the TLM05e achieved 20th place
                overall at MotoStudent 2025. These achievements bring recognition to Técnico and
                Portugal and inspire future generations.
              </p>
              <p>
                TLMoto welcomes students from different academic backgrounds, allowing them to apply
                their knowledge, gain hands-on experience, and contribute to meaningful results
                beyond their fields of study.
              </p>
              <p>
                The project&apos;s impact also extends to social causes. The TLM05e was associated
                with Pink October (Outubro Rosa), raising awareness of breast cancer and promoting
                prevention and early diagnosis. Through this initiative, TLMoto reinforced its
                social commitment and sought to give back to the community that supports the
                project.
              </p>
              <p>
                Ultimately, TLMoto aims to develop skilled engineers, managers, and leaders who
                combine technical expertise with social awareness and a commitment to positive
                change.
              </p>
            </Section>

            <Image
              src="/images/domainV/pinkOctober.webp"
              alt="Pink October campaign with the TLM05e"
              width={600}
              height={400}
              className="mx-auto rounded-lg object-cover shadow-lg"
            />

            <Section title="Organization and Domain">
              <p>
                Associação TLMoto is the nonprofit organization associated with the TLMoto project
                presented on this website. The team operates within the academic context of
                Instituto Superior Técnico, Universidade de Lisboa, and carries out the engineering
                activities described above.
              </p>
              <p>
                The <strong>tlmoto.pt</strong> domain was acquired and is operated by Associação
                TLMoto for institutional communication and organizational services, including Google
                Workspace and official organizational email addresses.
              </p>
              <p>
                TLMoto&apos;s public website is hosted under the Instituto Superior Técnico domain
                because the project is part of the university. The two domains therefore serve
                different purposes: <strong>tlmoto.tecnico.ulisboa.pt</strong> is the public website
                of the team, while <strong>tlmoto.pt</strong> is used for institutional services.
                Visitors to tlmoto.pt are redirected to the public website.
              </p>
            </Section>
          </div>
        </div>
      </MyDefaultPage>
    </>
  );
}
