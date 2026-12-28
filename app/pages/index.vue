<script setup lang="ts">
type Tile = {
  to: string
  title: string
  description: string
  icon: string
  /** Tuile bleu nuit pour les outils développés par o2switch. */
  dark?: boolean
}

// Les rubriques viennent de app/utils/sections.ts, comme la recherche et la 404.
const TILES: Tile[] = [
  ...SECTIONS,
  {
    to: '/cpanel/o2switch/',
    title: 'Outils exclusifs o2switch',
    description: 'WPTiger, TigerProtect, LSCache, XtremCache : inclus dans l\'hébergement.',
    icon: 'i-tabler-sparkles',
    dark: true
  }
]

const CPANEL_SHORTCUTS = [
  'email_accounts',
  'domains',
  'zone_editor',
  'file_manager',
  'softaculous',
  'mysql_databases',
  'lvephpsel',
  'ssl_tls'
].map(getCpanelTool)

// Étapes tirées du guide « Pour commencer » (content/04.guides/01.pour-commencer.md).
const FIRST_STEPS = [
  { to: '/guides/cpanel/comment-se-connecter/', label: 'Se connecter à cPanel' },
  { to: '/guides/pour-commencer/#découverte-de-cpanel', label: 'Découvrir cPanel' },
  { to: '/guides/pour-commencer/#mettre-en-ligne-votre-site-internet', label: 'Mettre en ligne votre site internet' },
  { to: '/guides/pour-commencer/#créer-des-comptes-emails', label: 'Créer des comptes emails' }
]

// Questions posées le plus souvent au support, proposées avant de le contacter.
const HELP_QUESTIONS = [
  { to: '/questions/heberger-plusieurs-sites/', label: 'Puis-je héberger plusieurs sites sur la même offre\u00A0?' },
  { to: '/questions/comment-installer-certificat-lets-encrypt/', label: 'Comment installer un certificat SSL Let\'s Encrypt\u00A0?' },
  { to: '/questions/recuperer-domaine-offert/', label: 'Comment commander mon nom de domaine offert\u00A0?' },
  { to: '/questions/serveurs-dns-o2swich/', label: 'Quels sont les serveurs DNS d\'o2switch\u00A0?' }
]

const { support } = useAppConfig()

useSeoMeta({
  titleTemplate: '',
  title: 'Bienvenue sur la documentation o2switch',
  ogTitle: 'Documentation o2switch',
  description: 'Documentation technique des services d\'hébergement de l\'hébergeur web français o2switch.',
  ogDescription: 'Outils cPanel, domaines, emails : tout est expliqué pas à pas.'
})
</script>

<template>
  <div>
    <HomeHero />

    <UContainer class="max-w-7xl space-y-12 pt-10 pb-16">
      <section aria-labelledby="rubriques">
        <h2
          id="rubriques"
          class="mb-4 text-xl font-extrabold text-highlighted"
        >
          Rubriques
        </h2>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <NuxtLink
            v-for="tile in TILES"
            :key="tile.to"
            :to="tile.to"
            class="group flex flex-col justify-between rounded-xl p-6 outline-primary hover:outline-2 focus-visible:outline-2"
            :class="tile.dark ? 'dark navy-band navy-duo navy-stars navy-stars-sparse relative' : 'bg-white dark:bg-elevated/60'"
          >
            <span class="flex items-start justify-between">
              <UIcon
                :name="tile.icon"
                class="size-7 text-primary"
              />
              <UIcon
                name="i-tabler-arrow-up-right"
                class="size-5 text-dimmed transition-colors group-hover:text-primary motion-reduce:transition-none"
              />
            </span>
            <span class="mt-8 block">
              <span class="block text-lg font-semibold text-highlighted">
                {{ tile.title }}
              </span>
              <span class="mt-2 block min-h-12 text-sm/6 text-muted">
                {{ tile.description }}
              </span>
            </span>
          </NuxtLink>
        </div>
      </section>

      <section aria-labelledby="bien-demarrer">
        <div class="mb-4 flex items-baseline justify-between gap-4">
          <h2
            id="bien-demarrer"
            class="text-xl font-extrabold text-highlighted"
          >
            Bien <span class="text-primary">démarrer</span>
          </h2>
          <NuxtLink
            to="/guides/pour-commencer/"
            class="text-sm font-semibold text-primary hover:underline"
          >
            Lire le guide complet
          </NuxtLink>
        </div>

        <ol class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <li
            v-for="step in FIRST_STEPS"
            :key="step.to"
          >
            <NuxtLink
              :to="step.to"
              class="flex h-full items-center justify-between gap-3 rounded-xl bg-white p-4 text-sm font-semibold text-highlighted ring-primary hover:ring-2 focus-visible:outline-2 focus-visible:outline-primary dark:bg-elevated/60"
            >
              {{ step.label }}
              <UIcon
                name="i-tabler-arrow-right"
                class="size-4 shrink-0 text-primary"
              />
            </NuxtLink>
          </li>
        </ol>
      </section>

      <section aria-labelledby="outils-cpanel">
        <div class="mb-4 flex items-baseline justify-between gap-4">
          <h2
            id="outils-cpanel"
            class="text-xl font-extrabold text-highlighted"
          >
            Outils <span class="text-primary">cPanel</span>
          </h2>
          <NuxtLink
            to="/cpanel/"
            class="text-sm font-semibold text-primary hover:underline"
          >
            Tous les outils
          </NuxtLink>
        </div>

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          <NuxtLink
            v-for="tool in CPANEL_SHORTCUTS"
            :key="tool.icon"
            :to="tool.to"
            class="flex flex-col items-center gap-3 rounded-xl bg-white p-4 text-center text-xs font-semibold text-highlighted ring-primary hover:ring-2 focus-visible:outline-2 focus-visible:outline-primary dark:bg-elevated/60"
          >
            <span class="cpanel-tile flex size-14 items-center justify-center rounded-lg">
              <CpanelIcon
                :tool="tool.icon"
                :title="tool.name"
              />
            </span>
            {{ tool.name }}
          </NuxtLink>
        </div>
      </section>

      <section
        aria-labelledby="aide"
        class="grid gap-8 pt-8 lg:grid-cols-2 lg:items-center lg:gap-16"
      >
        <div class="flex flex-col items-start">
          <h2
            id="aide"
            class="text-3xl font-extrabold tracking-tight text-balance text-highlighted sm:text-4xl"
          >
            Besoin <span class="text-primary">d'aide</span>&nbsp;?
          </h2>
          <p class="mt-3 max-w-md text-base/7 text-pretty text-muted">
            Vous ne trouvez pas la réponse dans la documentation&nbsp;? L'équipe o2switch vous répond.
          </p>
          <UButton
            :to="support.url"
            target="_blank"
            label="Contacter le support"
            trailing-icon="i-tabler-arrow-up-right"
            size="lg"
            class="mt-6"
          />
        </div>

        <div>
          <ul>
            <li
              v-for="question in HELP_QUESTIONS"
              :key="question.to"
            >
              <NuxtLink
                :to="question.to"
                class="group flex items-center justify-between gap-4 py-3 text-base font-semibold text-highlighted outline-primary hover:text-primary focus-visible:outline-2"
              >
                {{ question.label }}
                <UIcon
                  name="i-tabler-arrow-right"
                  class="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                />
              </NuxtLink>
            </li>
          </ul>
          <NuxtLink
            to="/questions/"
            class="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
          >
            Toutes les questions fréquentes
          </NuxtLink>
        </div>
      </section>
    </UContainer>
  </div>
</template>
