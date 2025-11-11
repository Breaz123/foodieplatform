'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRightIcon, MixerHorizontalIcon, RocketIcon } from '@radix-ui/react-icons';
import * as Tabs from '@radix-ui/react-tabs';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

const highlights = [
  {
    title: 'Ingrediëntenbibliotheek',
    description:
      'Stel kleurrijke ingrediënten samen, leg voedingswaarden vast en houd alles gesynchroniseerd met Supabase.',
    href: '/(dashboard)/ingredients'
  },
  {
    title: 'Receptenstudio',
    description:
      'Sleep, combine en remix smaken. Zie voedingsberekeningen live meekomen terwijl je creëert.',
    href: '/(dashboard)/recipes'
  },
  {
    title: "Gezinsproof PDF's",
    description:
      "Genereer watergemarkeerde recept-PDF's voor abonnees. Elke share voelt premium en beschermd.",
    href: '/recipes'
  }
];

const storyTabs = [
  {
    value: 'influencer',
    label: 'Influencermodus',
    description:
      'Plan batches met speelse storytelling en verzorgde covers. Elk recept voelt als een mini-campagne.',
    stats: ['Moodfilters', 'Cover-sjablonen', 'Uitnodigingen voor co-creators']
  },
  {
    value: 'family',
    label: 'Gezinsmodus',
    description:
      'Houd het avondeten vrolijk en stressvrij. Trixies kinderen zijn het proefpanel met haalbare voedingsdoelen.',
    stats: ['Kindvriendelijke swaps', 'Gezinsplanner', 'Wekelijkse boodschappenlijst']
  },
  {
    value: 'community',
    label: 'Communitymodus',
    description:
      'Nodig leden uit voor exclusieve drops, live cook-alongs en met liefde geschreven receptverhalen.',
    stats: ['Ledenlagen', 'Receptreacties', 'Verhalende analytics']
  }
];

const roadmap = [
  {
    title: 'Veilige Supabase-auth',
    description: 'Bescherm elke dashboardweergave met sessiegebaseerde middleware en RLS-beleid.'
  },
  {
    title: 'Ingrediënten-CRUD verfijnen',
    description: "Vereenvoudig formulieren, stel macro's voor en borg nauwkeurigheid met validatie."
  },
  {
    title: 'PDF-watermerkpijplijn',
    description: 'Lever prachtige exports met @react-pdf/renderer en edge-caching per receptversie.'
  }
];

export default function HomePage() {
  return (
    <div className="space-y-24">
      <section className="grid gap-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center">
        <div className="space-y-10">
          <div className="space-y-4">
            <Badge>Vrolijke foodtech</Badge>
            <motion.h2
              className="font-display text-4xl font-semibold leading-tight sm:text-5xl"
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.45, 0, 0.15, 1] }}
            >
              Voed je community met recepten die sprankelen, koesteren en als thuiskomen aanvoelen.
            </motion.h2>
            <motion.p
              className="max-w-xl text-lg leading-relaxed text-ink/80"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
            >
              Trixie brengt liefde, familie en influencer-magie in elk gerecht. Dit platform houdt haar
              georganiseerd met speelse flows, veilige sharing en data-gedragen vertrouwen.
            </motion.p>
          </div>
          <motion.div
            className="flex flex-wrap gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Button asChild>
              <Link href="/(dashboard)/recipes">
                Begin met recepten maken <ArrowRightIcon className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/recipes">
                Ontdek openbare recepten <MixerHorizontalIcon className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
          <motion.div
            className="flex flex-col gap-3 rounded-3xl border border-white/70 bg-white/80 p-5 shadow-[inset_0_1px_16px_rgba(166,233,245,0.35)] sm:flex-row sm:items-center sm:justify-between"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="space-y-1">
              <p className="text-sm font-semibold uppercase tracking-wider text-ink/70">
                Waarom creators ervan houden
              </p>
              <p className="text-sm text-ink/80">
                Gemaakt voor mama's, makers en multitaskers. Houd je merk warm terwijl alles veilig en
                geautomatiseerd blijft.
              </p>
            </div>
            <Badge variant="leaf">Supabase + Vercel-workflow</Badge>
          </motion.div>
        </div>

        <motion.div
          className="relative flex h-full justify-center"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, ease: [0.6, 0, 0.2, 1] }}
        >
          <div className="relative w-full max-w-md space-y-4">
            <motion.div
              className="relative overflow-hidden rounded-[2.5rem] border border-white/80 bg-white shadow-[0_30px_60px_rgba(255,102,196,0.18)]"
              animate={{
                y: [0, -12, 0]
              }}
              transition={{
                repeat: Infinity,
                duration: 6,
                ease: 'easeInOut'
              }}
            >
              <div className="space-y-6 p-6">
                <div className="flex items-center justify-between">
                  <Badge variant="leaf">Vandaag</Badge>
                  <span className="rounded-full bg-brand/15 px-3 py-1 text-xs font-medium text-brand-dark">
                    Trixie&apos;s Kitchen
                  </span>
                </div>
                <div className="space-y-3">
                  <p className="font-display text-2xl font-semibold text-ink">
                    Blije buikjes, blije harten
                  </p>
                  <p className="text-sm text-ink/70">
                    Plan de drop van de &ldquo;Berry Bliss Smoothie Bowl&rdquo;. Genereer automatisch een
                    PDF, deel met leden en voeg een lief bericht toe.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-sky-light/40 p-4 text-center text-xs font-medium text-ink/80">
                    Extra eiwitten
                  </div>
                  <div className="rounded-2xl bg-brand/10 p-4 text-center text-xs font-medium text-brand-dark">
                    Roze gloed
                  </div>
                  <div className="rounded-2xl bg-leaf/20 p-4 text-center text-xs font-medium text-leaf-dark">
                    Gezinsproof
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="ml-auto w-[75%] rounded-[2rem] border border-white/70 bg-white/90 p-5 shadow-[0_24px_48px_rgba(93,199,219,0.2)] backdrop-blur"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
            >
              <p className="text-xs uppercase tracking-widest text-ink/60">Analytics pulse</p>
              <div className="mt-3 space-y-2">
                <p className="font-display text-lg font-semibold text-ink">+32% glimlachende abonnees</p>
                <p className="text-sm text-ink/70">
                  Recepten met familieverhalen converteren het best. Blijf de liefde delen!
        </p>
      </div>
            </motion.div>

            <motion.div
              className="relative -ml-12 w-[70%] rounded-[2rem] border border-white/60 bg-white/80 p-4 shadow-[0_18px_36px_rgba(255,102,196,0.16)] backdrop-blur"
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-brand/20" />
                <div>
                  <p className="text-sm font-semibold text-ink">Volgende: lunchvoorbereiding kids</p>
                  <p className="text-xs text-ink/70">Maak ingrediëntbundle • Herinnering om 12:30 u</p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      <section className="space-y-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <Badge variant="leaf">Creator hoogtepunten</Badge>
            <h3 className="font-display text-3xl font-semibold text-ink">
              Een studio die net zo vriendelijk voelt als Trixies keuken.
            </h3>
            <p className="max-w-2xl text-base text-ink/80">
              Duik in de productzones die haar merk laten zoemen. Soepele flows, veilige data en magische
              details bij elke stap.
            </p>
          </div>
          <Button variant="ghost" asChild className="font-semibold text-brand">
            <Link href="/(dashboard)">
              Bekijk dashboard-roadmap <RocketIcon className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {highlights.map((card, index) => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: index * 0.05 }}
            >
              <Card className="flex h-full flex-col justify-between gap-6 bg-white">
                <div className="space-y-4">
                  <h4 className="font-display text-xl text-ink">{card.title}</h4>
                  <p className="text-sm text-ink/75">{card.description}</p>
                </div>
                <Link
                  href={card.href}
                  className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-brand-dark"
                >
                  Ontdekken <ArrowRightIcon className="h-4 w-4" />
          </Link>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
        <motion.div
          className="rounded-[2.5rem] border border-white/60 bg-white/90 p-8 shadow-[0_30px_70px_rgba(164,233,245,0.28)] backdrop-blur"
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <Tabs.Root defaultValue={storyTabs[0]?.value ?? 'influencer'} className="space-y-6">
            <Tabs.List className="flex flex-wrap gap-3">
              {storyTabs.map((tab) => (
                <Tabs.Trigger
                  key={tab.value}
                  value={tab.value}
                  className="rounded-full border border-transparent bg-white px-4 py-2 text-sm font-semibold text-ink/70 transition data-[state=active]:border-brand/40 data-[state=active]:bg-brand/10 data-[state=active]:text-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {tab.label}
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            {storyTabs.map((tab) => (
              <Tabs.Content
                key={tab.value}
                value={tab.value}
                className="space-y-5 focus-visible:outline-none"
              >
                <p className="font-display text-2xl font-semibold text-ink">{tab.label}</p>
                <p className="text-sm text-ink/80">{tab.description}</p>
                <div className="flex flex-wrap gap-3">
                  {tab.stats.map((stat) => (
                    <span
                      key={stat}
                      className="rounded-2xl bg-sky-light/40 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-ink/70"
                    >
                      {stat}
                    </span>
        ))}
      </div>
              </Tabs.Content>
            ))}
          </Tabs.Root>
        </motion.div>

        <motion.div
          className="space-y-6"
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="space-y-3">
            <Badge variant="brand">Kloppend hart van creators</Badge>
            <h3 className="font-display text-3xl font-semibold text-ink">
              Breng influencer-glans in balans met gezinshartelijkheid.
            </h3>
            <p className="text-base text-ink/80">
              Bouw een plek waar Trixies merk consistent voelt in launches, mealplanning en community-updates.
              Elke module brengt helderheid, zorg en een vleugje sparkle.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {roadmap.map((step, index) => (
              <Card key={step.title} className="h-full space-y-3 bg-white/70">
                <p className="text-xs uppercase tracking-wide text-ink/60">Stap {index + 1}</p>
                <p className="font-display text-lg font-semibold text-ink">{step.title}</p>
                <p className="text-sm text-ink/75">{step.description}</p>
              </Card>
            ))}
      </div>
        </motion.div>
    </section>
    </div>
  );
}

