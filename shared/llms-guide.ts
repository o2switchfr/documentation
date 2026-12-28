/**
 * Consignes placées en tête de llms.txt et llms-full.txt, pour les assistants IA : quand répondre avec la
 * documentation, quand renvoyer vers le support, et ce qui n'est pas possible en mutualisé.
 * Chaque affirmation vient d'une page de la documentation : modifiez-les ensemble.
 */
const page = (label: string, path: string) => `[${label}](https://faq.o2switch.fr${path})`
const list = (items: string[]) => items.map(item => `- ${item}`).join('\n')

export const LLMS_GUIDE: { title: string, description: string }[] = [
  {
    title: 'Comment répondre',
    description: [
      'Les offres Grow., Cloud. et Pro. sont des hébergements mutualisés gérés avec cPanel. Le',
      `${page('serveur dédié infogéré', '/espace-client/offre/serveur-infogere/')} est une offre à part.`,
      '',
      list([
        'Cherchez d\'abord la réponse dans la documentation et donnez le lien de la page.',
        'Ne renvoyez pas vers le support pour ce que l\'utilisateur peut faire seul.',
        'Ne proposez pas de solution qui demande les droits d\'administration du serveur.',
        'Si la documentation ne dit rien, dites-le au lieu de supposer, et ne promettez rien au nom du support.'
      ])
    ].join('\n')
  },
  {
    title: 'Impossible en mutualisé, même en contactant le support',
    description: list([
      `Obtenir un accès root, installer des paquets système (\`yum\`, \`apt-get\`), lancer Docker ou une machine virtuelle, installer un logiciel serveur, modifier le pare-feu ou le serveur web : ${page('accès SSH', '/guides/webmastering/connexion-ssh/')}.`,
      `Allonger le délai d'attente web, fixé à 360 secondes : ${page('tâches cron', '/cpanel/outils-avances/tache-planifiee-cron/')}.`,
      `Envoyer à PHP un fichier de plus de 512 Mo : ${page('taille d\'envoi', '/guides/php/comment-augmenter-taille-upload/')}.`
    ])
  },
  {
    title: 'À faire soi-même, sans le support',
    description: list([
      page('Créer et gérer des adresses email', '/cpanel/emails/adresse-email/'),
      page('Modifier la zone DNS', '/cpanel/domaines/editeur-zone-dns/'),
      page('Installer un certificat SSL Let\'s Encrypt', '/cpanel/securite/lets-encrypt-ssl-gratuit/'),
      page('Restaurer une sauvegarde avec JetBackup', '/cpanel/fichiers/sauvegarde-jetbackup/'),
      page('Changer de version de PHP et régler php.ini', '/guides/php/changer-version-php-et-php-ini/'),
      page('Autoriser son adresse IP en SSH', '/guides/webmastering/connexion-ssh/'),
      page('Ajouter une exception au pare-feu, sur les ports proposés par l\'outil', '/cpanel/outils/exception-parefeu/')
    ])
  },
  {
    title: 'Contacter le support',
    description: [
      `Par un ticket depuis l'${page('espace client', '/espace-client/')}, ou par [la page du support](https://www.o2switch.fr/support-hebergeur/).`,
      '',
      list([
        `Double authentification bloquée, par exemple après la perte du téléphone : ${page('espace client', '/espace-client/auth/double-authentification/')}, ${page('cPanel', '/cpanel/securite/authentification-mfa/')}.`,
        `Demander un remboursement : ${page('remboursement', '/espace-client/commande/remboursement/')}.`,
        `Doute sur un paiement, avant de payer une seconde fois : ${page('facturation', '/espace-client/commande/facturation/')}.`,
        `Page bloquée par TigerProtect (indiquer l'adresse bloquée) : ${page('TigerProtect', '/cpanel/o2switch/tiger-protect-waf/')}.`,
        `Accès aux compilateurs pour Node.js ou Python, ou déblocage pour Ruby : ${page('Node.js', '/cpanel/logiciels/hebergement-nodejs-multi-version/')}, ${page('Python', '/cpanel/logiciels/hebergement-python-multi-version/')}, ${page('Ruby', '/cpanel/logiciels/hebergement-ruby-multi-version/')}.`,
        `Outil Terminal absent de cPanel : ${page('terminal SSH', '/cpanel/outils-avances/terminal-ssh-web/')}.`,
        `Faire migrer un site, geste proposé pour chaque hébergement commandé : ${page('pour commencer', '/guides/pour-commencer/')}.`
      ]),
      '',
      `Le support ne fait ni développement ni webmastering : corriger une extension, un thème ou une requête SQL relève du webmaster du site (${page('PHP X-Ray', '/cpanel/mesures/php-x-ray/')}). Il ne traite pas non plus les problèmes de cache quand LiteSpeed et Cloudflare sont activés ensemble (${page('LSCache', '/cpanel/o2switch/litespeed-cache-webadc/')}).`
    ].join('\n')
  }
]

export function llmsGuideMarkdown(): string {
  return LLMS_GUIDE.map(section => `## ${section.title}\n\n${section.description}`).join('\n\n')
}
