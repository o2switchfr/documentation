<script setup lang="ts">
import type { FooterColumn } from '@nuxt/ui'

const { github, support } = useAppConfig()

// URL en chaînes simples : dans les slots de UFooter, vue-tsc type mal les objets de app.config.
const supportUrl = support.url
const githubUrl = github.url

const columns: FooterColumn[] = [{
  label: 'Rubriques',
  children: SECTIONS.map(section => ({ label: section.title, to: section.to }))
}, {
  label: 'Aide',
  children: [
    { label: 'Contacter le support', to: supportUrl, target: '_blank' },
    { label: 'Questions fréquentes', to: '/questions/' },
    { label: 'Proposer une correction', to: githubUrl, target: '_blank' }
  ]
}, {
  label: 'o2switch',
  children: [
    { label: 'Site o2switch', to: 'https://www.o2switch.fr', target: '_blank' },
    { label: 'Hébergement web', to: 'https://www.o2switch.fr/hebergement-illimite/', target: '_blank' },
    { label: 'Espace client', to: 'https://clients.o2switch.fr', target: '_blank' }
  ]
}]
</script>

<template>
  <!-- Pied de page bleu nuit uni avec le tigre en filigrane, comme l'ancien site. -->
  <UFooter
    class="dark bg-card-navy relative mt-8 after:pointer-events-none after:absolute after:inset-0 after:bg-[url('/img/misc/footer-watermark.svg')] after:bg-contain after:bg-right-bottom after:bg-no-repeat"
    :ui="{ root: '', left: 'max-lg:justify-start', right: 'max-lg:-ms-2.5 max-lg:justify-start' }"
  >
    <template #top>
      <UContainer>
        <UFooterColumns
          :columns="columns"
          :ui="{
            label: 'text-sm font-semibold text-highlighted',
            link: 'text-sm text-toned hover:text-primary max-lg:py-1.5',
            // Flèche des liens externes : sur la ligne du texte plutôt qu'en exposant, elle avance au survol.
            linkLabelExternalIcon: 'static ms-1.5 size-3.5 align-[-0.15em] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary motion-reduce:transition-none'
          }"
        >
          <template #right>
            <div class="flex flex-col items-start gap-3 lg:items-end">
              <img
                src="/brand/o2switch-logo-dark-bg.svg"
                alt="o2switch"
                width="104"
                height="24"
                class="h-6 w-auto"
              >
              <p class="max-w-xs text-sm text-muted lg:text-right">
                La documentation de l'hébergeur web français o2switch.
              </p>
            </div>
          </template>
        </UFooterColumns>
      </UContainer>
    </template>

    <template #left>
      <p class="text-sm text-muted">
        © {{ new Date().getFullYear() }} o2switch.fr - Tous droits réservés
      </p>
    </template>

    <template #right>
      <UButton
        :to="githubUrl"
        target="_blank"
        icon="i-simple-icons-github"
        color="neutral"
        variant="ghost"
        aria-label="Code source sur GitHub"
      />
    </template>
  </UFooter>
</template>
