export default defineAppConfig({
  ui: {
    colors: {
      primary: 'orange',
      neutral: 'navy',
      info: 'cyan',
      success: 'teal',
      warning: 'amber',
      error: 'red'
    },
    // Icônes Tabler partout, y compris celles des composants Nuxt UI (Lucide par défaut).
    icons: {
      arrowDown: 'i-tabler-arrow-down',
      arrowLeft: 'i-tabler-arrow-left',
      arrowRight: 'i-tabler-arrow-right',
      arrowUp: 'i-tabler-arrow-up',
      caution: 'i-tabler-circle-x',
      check: 'i-tabler-check',
      chevronDoubleLeft: 'i-tabler-chevrons-left',
      chevronDoubleRight: 'i-tabler-chevrons-right',
      chevronDown: 'i-tabler-chevron-down',
      chevronLeft: 'i-tabler-chevron-left',
      chevronRight: 'i-tabler-chevron-right',
      chevronUp: 'i-tabler-chevron-up',
      close: 'i-tabler-x',
      copy: 'i-tabler-copy',
      copyCheck: 'i-tabler-copy-check',
      dark: 'i-tabler-moon',
      drag: 'i-tabler-grip-vertical',
      ellipsis: 'i-tabler-dots',
      error: 'i-tabler-circle-x',
      external: 'i-tabler-arrow-up-right',
      eye: 'i-tabler-eye',
      eyeOff: 'i-tabler-eye-off',
      file: 'i-tabler-file',
      folder: 'i-tabler-folder',
      folderOpen: 'i-tabler-folder-open',
      hash: 'i-tabler-hash',
      info: 'i-tabler-info-circle',
      light: 'i-tabler-sun',
      loading: 'i-tabler-loader-2',
      menu: 'i-tabler-menu-2',
      minus: 'i-tabler-minus',
      panelClose: 'i-tabler-layout-sidebar-left-collapse',
      panelOpen: 'i-tabler-layout-sidebar-left-expand',
      plus: 'i-tabler-plus',
      reload: 'i-tabler-rotate',
      search: 'i-tabler-search',
      star: 'i-tabler-star',
      stop: 'i-tabler-square',
      success: 'i-tabler-circle-check',
      system: 'i-tabler-device-desktop',
      tip: 'i-tabler-circle-check',
      upload: 'i-tabler-upload',
      warning: 'i-tabler-alert-circle'
    },
    // Recherche : fenêtre plus haute sur fond flouté, résultats sans icône sur trois lignes
    // (fil d'Ariane, titre, extrait), résultat actif teinté d'orange, aide clavier en pied.
    contentSearch: {
      slots: {
        modal: 'sm:rounded-xl sm:shadow-2xl bg-default',
        // Champ de l'ancienne recherche : fond blanc, anneau orange, marges dans la fenêtre.
        input: 'mx-3 mt-3 mb-1 rounded-lg bg-white ring-2 ring-primary dark:bg-navy-700 [&>input]:h-11 [&>input]:text-base [&>input]:placeholder:text-muted'
      },
      // La taille vient de la variante fullscreen (false par défaut) : c'est elle qu'il faut surcharger.
      variants: {
        fullscreen: {
          false: {
            modal: 'sm:max-w-3xl sm:h-[min(42rem,85vh)]'
          }
        }
      }
    },
    // Résultats en liste épurée (façon DocSearch) : lignes sans filet, resserrées, icône discrète
    // page ou section, titre puis chemin ; résultat actif sur fond orange doux avec ↵ à droite.
    commandPalette: {
      slots: {
        // Le pied (aide clavier) reste en bas de la fenêtre, même sans résultat.
        root: 'divide-y-0 h-full',
        content: 'flex-1',
        group: 'px-2 py-1.5',
        label: 'px-3 pt-2 pb-1 text-xs font-semibold text-muted',
        item: [
          'relative rounded-lg before:hidden transition-colors duration-100 motion-reduce:transition-none',
          'after:hidden',
          'data-highlighted:not-data-disabled:bg-primary/10 dark:data-highlighted:not-data-disabled:bg-navy-700/70'
        ].join(' '),
        itemLeadingIcon: 'size-4.5 mt-px text-dimmed group-data-highlighted:text-primary!',
        itemTrailing: 'self-center',
        itemLabel: 'flex flex-col gap-0.5 space-x-0',
        itemLabelPrefix: 'order-2 truncate text-[13px] text-muted',
        itemLabelBase: 'order-1 block truncate font-semibold text-highlighted [&>mark]:bg-transparent [&>mark]:text-primary',
        itemLabelSuffix: 'order-3 line-clamp-2 whitespace-normal sm:line-clamp-1 text-[13px] text-muted [&>mark]:bg-transparent [&>mark]:text-primary',
        itemDescription: 'hidden',
        empty: 'flex-1 py-12 text-sm',
        footer: 'px-4 py-2.5 border-t border-default'
      },
      // La taille md impose son propre padding aux résultats : on le surcharge ici.
      variants: {
        size: {
          md: {
            item: 'px-3 py-2.5 gap-3',
            label: 'px-3 pt-2 pb-1'
          }
        }
      }
    },

    // La couleur du voile vient de la variante overlay : posée sur le slot, elle serait écrasée.
    modal: {
      variants: {
        overlay: {
          true: {
            overlay: 'bg-navy-950/40 backdrop-blur-sm'
          }
        }
      }
    },
    // Boutons : jamais de bordure. soft pour les actions (orange si principale, neutre sinon),
    // ghost pour les utilitaires (icônes, liens d'aide). Forme pilule partout, 48 px de haut en lg (design system o2switch).
    button: {
      slots: {
        base: 'rounded-full'
      },
      // Boutons plus grands, avec plus d'air à l'intérieur.
      variants: {
        size: {
          sm: { base: 'px-3.5 py-2 text-sm gap-2' },
          md: { base: 'px-4 py-2.5 text-sm gap-2' },
          lg: { base: 'h-12 px-6 text-base gap-2.5' }
        }
      },
      compoundVariants: [
        // Action principale : orange plein à texte blanc, comme les boutons de o2switch.fr.
        {
          color: 'primary',
          variant: ['solid', 'soft'],
          class: 'bg-orange-500 font-semibold text-white hover:bg-orange-600 focus-visible:bg-orange-500 active:bg-orange-700'
        },
        { size: 'sm', square: true, class: 'p-2' },
        { size: 'md', square: true, class: 'p-2.5' },
        { size: 'lg', square: true, class: 'p-3' }
      ]
    },
    // Toasts : pastille bleu nuit compacte, sans barre de progression.
    toast: {
      slots: {
        root: 'dark rounded-full bg-navy-900 ring-0 shadow-lg shadow-navy-950/20 px-4 py-2.5 gap-2 items-center',
        icon: 'size-4 text-primary',
        title: 'text-sm font-medium',
        description: 'hidden',
        progress: 'hidden',
        close: 'hidden'
      }
    },
    pageCard: {
      slots: {
        leadingIcon: 'text-primary'
      }
    },
    pageHeader: {
      slots: {
        root: 'border-b-0 pt-4 pb-2',
        title: 'text-3xl sm:text-4xl font-semibold text-balance',
        description: 'text-lg/8 text-muted'
      }
    },
    // Barre latérale : titres longs sur deux lignes plutôt que tronqués, chevrons discrets.
    contentNavigation: {
      slots: {
        // Cibles tactiles plus hautes sous lg (tiroir de navigation sur mobile et tablette).
        link: 'items-start max-lg:py-2.5',
        linkTitle: 'whitespace-normal text-pretty text-start',
        listWithChildren: 'ms-5 ps-1 border-s border-default',
        linkTrailingIcon: 'size-4 mt-0.5 text-dimmed'
      },
      // Rubrique ouverte : icône orange. Page active : texte orange et filet de 2 px sur la ligne de guidage, comme le sommaire.
      compoundVariants: [
        { active: false, class: { linkLeadingIcon: 'group-data-[state=open]:text-primary' } },
        { variant: 'link', active: true, class: { link: 'font-medium after:absolute after:inset-y-1 after:-start-px after:w-0.5 after:rounded-full after:bg-primary' } }
      ]
    },
    // Sommaire : une ligne par entrée (titres tronqués), pour que le filet de position reste aligné.
    contentToc: {
      slots: {
        title: 'text-sm font-semibold text-highlighted',
        link: 'text-[13px]/5 py-1',
        linkText: 'truncate'
      },
      compoundVariants: [
        // Filet de position un peu plus épais (2 px) que la ligne grise, centré dessus.
        { highlight: true, highlightVariant: 'straight', class: { indicator: 'w-0.5 ms-[9.5px]' } }
      ]
    },
    // Page précédente / suivante : cartes soft, sans bordure.
    contentSurround: {
      slots: {
        link: 'border-0 rounded-xl bg-elevated/50 hover:bg-elevated px-5 py-5',
        linkLeading: 'bg-default ring-0 group-hover:bg-primary/10 mb-3',
        linkLeadingIcon: 'text-primary',
        linkTitle: 'text-base'
      }
    },
    prose: {
      img: {
        slots: {
          // Fond du zoom sans flou : le backdrop-filter plein écran coûtait une image perdue au premier agrandissement.
          overlay: 'fixed inset-0 bg-default/90'
        }
      },
      // Icône des en-têtes de blocs de code, par titre (Terminal, .htaccess…) ou par extension de fichier.
      codeIcon: {
        'terminal': 'i-tabler-terminal-2',
        'sh': 'i-tabler-terminal-2',
        '.htaccess': 'i-tabler-server',
        'htaccess': 'i-tabler-server',
        'conf': 'i-tabler-server',
        'php': 'i-tabler-brand-php',
        'php.ini': 'i-tabler-settings',
        'ini': 'i-tabler-settings',
        'json': 'i-tabler-braces',
        'yaml': 'i-tabler-braces',
        'yml': 'i-tabler-braces',
        'javascript': 'i-tabler-brand-javascript',
        'js': 'i-tabler-brand-javascript',
        'sql': 'i-tabler-database',
        'html': 'i-tabler-brand-html5',
        'csv': 'i-tabler-table',
        'txt': 'i-tabler-file-text',
        'bashrc': 'i-tabler-terminal-2',
        // Titres en forme de phrase : le point qu'ils contiennent les fait lire comme un nom de fichier.
        'php 8.5': 'i-tabler-server',
        'directive pour obtenir un php.ini personnalisé': 'i-tabler-server',
        'exemple de changement de version de php vers php 5.4': 'i-tabler-server',
        'php.ini pour php inférieur ou égal à  5.6': 'i-tabler-settings',
        'php.ini pour php supérieur à 5.6': 'i-tabler-settings',
        'modification du .bashrc pour inclure nodejs dans le path': 'i-tabler-terminal-2',
        'hapi.js avec passenger': 'i-tabler-brand-javascript'
      },
      // Liens : orange plus soutenu pour le contraste sur le crème, orange clair en sombre.
      a: {
        base: 'text-primary-700 hover:border-primary-700 dark:text-primary-500 dark:hover:border-primary-500'
      },
      // h2 : un filet au-dessus rythme les longs guides, l'ancre apparaît en orange au survol.
      h2: {
        slots: {
          // Filet en pseudo-élément (pas de padding) : l'ancre # reste alignée sur la ligne du titre.
          base: 'text-2xl font-semibold mt-20 mb-5 before:absolute before:inset-x-0 before:-top-10 before:border-t before:border-default first:mt-0 first:before:hidden',
          leading: 'top-1',
          leadingIcon: 'text-primary'
        }
      },
      h3: {
        slots: {
          base: 'text-lg font-semibold mt-10 mb-3',
          leading: 'top-0.5',
          leadingIcon: 'text-primary'
        }
      },
      // Citations (messages d'erreur, sorties de terminal, courriers reproduits) : présentées comme un message
      // recopié, en chasse fixe sur le fond des blocs de code, sans filet ni italique.
      blockquote: {
        base: 'my-6 rounded-xl border-0 bg-elevated/60 px-5 py-4 font-mono text-[13px]/6 not-italic text-highlighted wrap-anywhere *:my-0 [&>p+p]:mt-3 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[1em]'
      },
      code: {
        base: 'rounded-sm border-0 bg-elevated/60 px-1 py-px text-highlighted text-[0.85em] font-medium'
      },
      pre: {
        slots: {
          root: 'my-6',
          header: 'border-0 bg-elevated rounded-t-xl',
          filename: 'text-muted font-medium',
          base: 'border-0 bg-elevated/60 rounded-xl',
          // Bouton de copie : simple icône à coins doux (pas de pilule ni de contour), centrée sur la première
          // ligne ou sur le bandeau du nom de fichier, tous deux hauts de 48 px.
          copy: 'top-2 end-2 rounded-md bg-transparent ring-0 hover:bg-accented'
        }
      },
      table: {
        slots: {
          root: 'my-6 rounded-xl ring ring-default'
        }
      },
      // Tableaux doux : en-tête teinté, séparations horizontales seulement, lignes alternées légères.
      thead: {
        base: 'bg-elevated'
      },
      th: {
        base: 'border-0 border-b border-default text-highlighted'
      },
      td: {
        base: 'border-0 border-b border-default'
      },
      tr: {
        base: 'even:bg-elevated/40 [&:last-child>td]:border-b-0'
      },
      // Cartes de sous-pages (::card-group, couleur primary) : variante soft, anneau orange au survol.
      card: {
        slots: {
          base: 'rounded-xl border-0 bg-elevated/50',
          icon: 'text-primary',
          title: 'text-base'
        },
        variants: {
          color: {
            primary: { base: 'hover:bg-elevated hover:ring-2 hover:ring-primary/60' }
          }
        }
      },
      tabs: {
        slots: {
          root: 'my-6'
        }
      }
    }
  },
  seo: {
    siteName: 'Documentation o2switch'
  },
  github: {
    url: 'https://github.com/o2switchfr/documentation'
  },
  support: {
    url: 'https://www.o2switch.fr/support-hebergeur/'
  },
  toc: {
    title: 'Sur cette page'
  }
})
