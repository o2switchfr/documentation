// Tags autorisés (repris de l'ancienne documentation).
export type Tag = {
  slug: string
  label: string
  description: string
}

export const TAGS: Tag[] = [
  {
    slug: 'antispam',
    label: 'Antispam et filtres',
    description: 'Protéger vos boîtes email o2switch du spam : fonctionnement de l\'antispam, BoxTrapper, filtres de messagerie et réaction face au phishing.'
  },
  {
    slug: 'bases-de-donnees',
    label: 'Bases de données',
    description: 'Créer et administrer vos bases de données MySQL et PostgreSQL chez o2switch : phpMyAdmin, phpPgAdmin, accès distant et import de grosses bases.'
  },
  {
    slug: 'cache',
    label: 'Cache',
    description: 'Accélérer votre site avec le cache chez o2switch : LiteSpeed Cache, XtremCache (Varnish), Redis, Memcached, PageSpeed et OPcache.'
  },
  {
    slug: 'titulaire',
    label: 'Changement de titulaire',
    description: 'Changer le titulaire d\'une prestation o2switch : cession d\'un hébergement ou d\'un nom de domaine et vérification du titulaire de domaine.'
  },
  {
    slug: 'migration',
    label: 'Changer d\'hébergeur',
    description: 'Changer d\'hébergeur pour o2switch : migrer un site web, ses emails et son nom de domaine, et tester le site avant la bascule avec le fichier hosts.'
  },
  {
    slug: 'commande-facturation',
    label: 'Commande et facturation',
    description: 'Commandes et facturation chez o2switch : factures, renouvellement automatique, remboursement, changement d\'offre et renouvellement des domaines.'
  },
  {
    slug: 'logiciel-messagerie',
    label: 'Configurer sa messagerie',
    description: 'Configurer votre adresse email o2switch sur Outlook, Thunderbird, Mail, iPhone ou Android, et choisir entre POP et IMAP, avec ou sans SSL/TLS.'
  },
  {
    slug: 'connexion',
    label: 'Connexion et compte',
    description: 'Se connecter à l\'espace client et à l\'hébergement o2switch : inscription, authentification à deux facteurs et récupération du mot de passe.'
  },
  {
    slug: 'contacts',
    label: 'Contacts du compte',
    description: 'Gérer les contacts de votre compte o2switch : contact administratif, contact technique et informations de contact de cPanel.'
  },
  {
    slug: 'dns',
    label: 'DNS',
    description: 'Configurer les DNS d\'un domaine pour o2switch : serveurs DNS à renseigner chez OVH, Gandi, Ionos ou Online, éditeur de zone DNS et Cloudflare.'
  },
  {
    slug: 'domaines',
    label: 'Domaines et sous-domaines',
    description: 'Gérer les domaines de votre hébergement o2switch : ajouter un domaine, créer un sous-domaine, redirections web et héberger plusieurs sites.'
  },
  {
    slug: 'email',
    label: 'Emails',
    description: 'Créer et gérer vos adresses email o2switch : webmail, redirecteurs, réponses automatiques, filtres, antispam, SPF/DKIM et espace disque des boîtes.'
  },
  {
    slug: 'delivrabilite',
    label: 'Envoi et délivrabilité des emails',
    description: 'Améliorer l\'envoi de vos emails chez o2switch : SPF et DKIM, serveurs SMTP, routage, MX Google Workspace et résolution des problèmes d\'envoi.'
  },
  {
    slug: 'fichiers-ftp',
    label: 'Fichiers et FTP',
    description: 'Gérer les fichiers de votre site chez o2switch : comptes FTP, configuration de FileZilla ou Cyberduck, gestionnaire de fichiers et restauration JetBackup.'
  },
  {
    slug: 'logs-erreurs',
    label: 'Logs et erreurs',
    description: 'Diagnostiquer les erreurs de votre site chez o2switch : registre des erreurs, logs d\'accès, pages d\'erreur personnalisées, page blanche et erreur 500.'
  },
  {
    slug: 'mot-de-passe',
    label: 'Mot de passe',
    description: 'Changer ou récupérer un mot de passe chez o2switch : espace client, cPanel et WordPress, avec les procédures en cas de mot de passe perdu.'
  },
  {
    slug: 'nodejs',
    label: 'Node.js',
    description: 'Héberger une application Node.js chez o2switch : déploiement, commandes node, npm et yarn, applications React, Wiki.js et Etherpad.'
  },
  {
    slug: 'offres',
    label: 'Offres et hébergement',
    description: 'Les offres d\'hébergement o2switch : caractéristiques de l\'Offre Unique (Pro., Grow., Cloud.), serveur dédié infogéré, domaine offert et engagement.'
  },
  {
    slug: 'pare-feu',
    label: 'Pare-feu',
    description: 'Le pare-feu de l\'hébergement o2switch : liste blanche SSH, blocage d\'adresses IP, TigerProtect, ModSecurity et accès des robots d\'IA.'
  },
  {
    slug: 'performances',
    label: 'Performances et ressources',
    description: 'Surveiller les ressources de votre hébergement o2switch : consommation CPU, mémoire et IO, bande passante, espace disque et lenteurs PHP.'
  },
  {
    slug: 'php',
    label: 'PHP',
    description: 'Configurer PHP sur l\'hébergement o2switch : version et php.ini, limites d\'upload et d\'exécution, affichage des erreurs, OPcache, Composer et Symfony.'
  },
  {
    slug: 'python-ruby',
    label: 'Python et Ruby',
    description: 'Héberger une application Python ou Ruby on Rails chez o2switch : déploiement, outils de gestion des langages et langages supportés.'
  },
  {
    slug: 'securite',
    label: 'Sécurité',
    description: 'Sécuriser votre hébergement o2switch : authentification à deux facteurs, antivirus Imunify, ModSecurity, TigerProtect, blocage d\'IP et jetons d\'API.'
  },
  {
    slug: 'ssh',
    label: 'SSH, Git et tâches cron',
    description: 'Utiliser la ligne de commande chez o2switch : connexion SSH, terminal web, autorisation dans le pare-feu, dépôts Git, tâches cron et WP-CLI.'
  },
  {
    slug: 'ssl',
    label: 'SSL et HTTPS',
    description: 'Activer le HTTPS sur votre site chez o2switch : certificat SSL gratuit Let\'s Encrypt, gestion et statut des certificats, redirection HTTPS forcée.'
  },
  {
    slug: 'statistiques',
    label: 'Statistiques de visites',
    description: 'Suivre la fréquentation de votre site chez o2switch : statistiques Awstats, dernières visites, logs d\'accès bruts et bande passante.'
  },
  {
    slug: 'transfert-domaine',
    label: 'Transfert de nom de domaine',
    description: 'Transférer un nom de domaine vers o2switch : récupérer le code de transfert chez OVH, Gandi, Ionos, Online ou Wix et comprendre la procédure.'
  },
  {
    slug: 'wordpress',
    label: 'WordPress',
    description: 'Installer et gérer WordPress chez o2switch : installation avec Softaculous, outils WPTiger, HTTPS, changement d\'adresse, WP-CLI et migration.'
  }
]
