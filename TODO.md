# À faire

Note interne : pages à compléter, sujets à documenter et idées. Cochez une ligne dans la pull request qui la traite.

- [Cache LiteSpeed](#cache-litespeed)
- [Espace client](#espace-client)
- [Emails](#emails)
- [Après la mise en ligne](#après-la-mise-en-ligne)

## Cache LiteSpeed

Page à compléter : [LSCache](content/01.cpanel/01.o2switch/06.litespeed-cache-webadc.md). Elle explique déjà
l'activation, le test du cache et les erreurs courantes.

**Régler et vérifier**

- [ ] Présenter les réglages de l'extension WordPress, dont le cache objet avec Redis ou Memcached.
- [ ] Montrer comment lire les en-têtes HTTP pour savoir si une page vient du cache, en plus de l'outil de test.
- [ ] Expliquer comment mesurer que le cache est réellement efficace sur un site.
- [ ] Présenter l'outil de diagnostic de LiteSpeed pour comprendre pourquoi une page n'est pas mise en cache, ainsi que
      la constante `DONOTCACHEPAGE` de WordPress.

**Comprendre**

- [ ] Expliquer les notions générales : en-têtes de cache, cookies et ESI.
- [ ] Présenter QUIC.cloud et dire s'il est nécessaire.
- [ ] Décrire les services complémentaires de LiteSpeed, comme l'optimisation des images.

## Espace client

- [ ] Documenter l'association et la dissociation d'un domaine.
- [ ] Documenter le parrainage et le renouvellement gratuit.
- [ ] Expliquer à quoi servent les « domaines configurés » de l'espace client, à ne pas confondre avec l'outil cPanel
      [Domaines Configurés](content/01.cpanel/02.domaines/01.configuration-domaine.md).
- [ ] Décider s'il faut présenter le tarif dégressif au renouvellement d'un hébergement.
- [ ] Décider si une page « Comment commander », comme dans l'ancienne FAQ, est utile.

## Emails

**[Logiciels de messagerie](content/04.guides/05.emails/01.client)**

- [ ] Ajouter la configuration de BlueMail pour Android et iOS.
- [ ] Décider s'il faut ajouter Spark, et sur quelles plateformes.

**[Webmail](content/04.guides/05.emails/02.webmail)**

- [ ] Expliquer la gestion des identités.
- [ ] Expliquer l'ajout d'une signature.

## Après la mise en ligne

- [ ] Essayer les raccourcis de la recherche au clavier sur macOS et Firefox.
- [ ] Vérifier sur le site en ligne les redirections, la page 404 et le sitemap.
- [ ] Contrôler les liens externes avec `npm run check:links`.
