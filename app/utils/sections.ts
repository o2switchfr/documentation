/** Rubriques du site : accueil, 404. */
export interface Section {
  to: string
  title: string
  description: string
  icon: string
}

export const SECTIONS: Section[] = [
  { to: '/cpanel/', title: 'Hébergement web', description: 'Chaque outil cPanel documenté : emails, domaines, fichiers, bases de données, sécurité.', icon: 'i-tabler-server' },
  { to: '/nom-de-domaine/', title: 'Nom de domaine', description: 'Changer les DNS, transférer un domaine, pointer vers votre hébergement.', icon: 'i-tabler-world-www' },
  { to: '/espace-client/', title: 'Gestion administrative', description: 'L\'espace client, les commandes, la facturation et les contacts.', icon: 'i-tabler-receipt' },
  { to: '/guides/', title: 'Guides', description: 'Des tutoriels pas à pas : WordPress, migrations, Node.js, PHP, emails.', icon: 'i-tabler-book-2' },
  { to: '/questions/', title: 'Questions fréquentes', description: 'Des réponses courtes aux questions qui reviennent le plus souvent.', icon: 'i-tabler-messages' }
]

/** Pages les plus utiles : accueil et recherche vide. */
export const POPULAR_PAGES = [
  { to: '/cpanel/emails/adresse-email/', label: 'Créer une adresse email', icon: 'i-tabler-mail' },
  { to: '/cpanel/securite/certificat-ssl/', label: 'Gérer les certificats SSL', icon: 'i-tabler-lock' },
  { to: '/guides/wordpress/comment-installer-wordpress/', label: 'Installer WordPress', icon: 'i-tabler-brand-wordpress' },
  { to: '/nom-de-domaine/changer-dns/', label: 'Changer les DNS', icon: 'i-tabler-world' },
  { to: '/cpanel/fichiers/sauvegarde-jetbackup/', label: 'Restaurer une sauvegarde', icon: 'i-tabler-history' },
  { to: '/cpanel/logiciels/hebergement-php-multi-version/', label: 'Choisir la version de PHP', icon: 'i-tabler-brand-php' }
]
