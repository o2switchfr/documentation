---
title: Outils de l'hébergement web
description: Les outils disponibles sur les hébergements mutualisés o2switch
navigation:
  title: Vue d'ensemble
image: /img/docs/cpanel/interface-o2switch-cpanel.png
updatedAt: 2026-12-22T09:04:40+01:00
seo:
  title: Les outils cPanel sur les plans d'hébergement o2switch
readingTime: 3
---

Vous retrouverez la liste de tous les outils disponibles sur l'[interface de gestion](https://www.o2switch.fr/interface/) proposée sur les plans d'hébergement web o2switch.

Les outils sont organisés en catégories et pour chaque outil, vous trouverez une description rapide ainsi qu'une page d'explication complète détaillant le fonctionnement de l'outil.

::doc-image
---
src: "/img/docs/cpanel/interface-o2switch-cpanel.png"
width: 1722
height: 1000
alt: "Capture d'écran de cPanel"
caption: "Capture d'écran de la page d'acceuil de cPanel avec les différentes catégories et outils"
title: "Page d'accueil de l'interface technique"
---
::

## Outils exclusifs

Dans cPanel, la première catégorie qui s'affiche correspond aux outils exclusifs à o2switch. Ces outils ont été developpés par o2switch pour ajouter des fonctionnalités et compléter les outils natifs de cPanel. 

:::card-group
::tool-card
---
tool: "o2switch-wp-tiger"
---
::

::tool-card
---
tool: "o2switch-multiple-accounts"
---
::

::tool-card
---
tool: "o2switch-tiger-protect"
---
::

::tool-card
---
tool: "o2switch-tigermove"
---
::

::tool-card
---
tool: "o2switch-ipxtender"
---
::

::tool-card
---
tool: "o2switch-lscache"
---
::

::tool-card
---
tool: "o2switch-tiger-cache"
---
::

::tool-card
---
tool: "o2switch-xtrem-cache"
---
::

::tool-card
---
tool: "o2switch-redis-manager"
---
::

::tool-card
---
tool: "o2switch-memcached-manager"
---
::

::tool-card
---
tool: "o2switch-pagespeed"
---
::
:::

## Domaines

Cette section de cPanel est très importante, c'est à ce niveau que vous allez gérer tout ce qui concerne vos domaines ou sous-domaines. 
Vous trouverez tous les outils permettant de configurer des noms de domaine supplémentaires sur votre hébergement web ainsi que l'éditeur de zone DNS.

:::card-group
::tool-card
---
tool: "domains"
---
::

::tool-card
---
tool: "subdomains"
---
::

::tool-card
---
tool: "zone_editor"
---
::

::tool-card
---
tool: "redirects"
---
::
:::

## Emails

Cette section permet de gérer vos comptes courriels, les redirections ainsi que les différents filtres (antispam ou autres).

:::card-group
::tool-card
---
tool: "email_accounts"
---
::

::tool-card
---
tool: "email_deliverability"
---
::

::tool-card
---
tool: "track_delivery"
---
::

::tool-card
---
tool: "autoresponders"
---
::

::tool-card
---
tool: "forwarders"
---
::

::tool-card
---
tool: "email_filters"
---
::

::tool-card
---
tool: "global_email_filters"
---
::

::tool-card
---
tool: "email_routing"
---
::

::tool-card
---
tool: "boxtrapper"
---
::

::tool-card
---
tool: "encryption"
---
::

::tool-card
---
tool: "email_disk_usage"
---
::

::tool-card
---
tool: "apache_spam_assassin"
---
::

::tool-card
---
tool: "address_importer"
---
::
:::

## Bases de données

Cette partie de cPanel permet de gérer tout ce qui est en rapport avec vos bases de données. 
Vous retrouverez tous les outils permettant de créer et administrer vos bases de données (MySQL et PostgreSQL).


:::card-group
::tool-card
---
tool: "mysql_databases"
---
::

::tool-card
---
tool: "php_my_admin"
---
::

::tool-card
---
tool: "remote_mysql"
---
::

::tool-card
---
tool: "postgresql_databases"
---
::

::tool-card
---
tool: "php_pg_admin"
---
::
:::

## Logiciels

Cette catégorie permet de gérer les différents runtimes installés sur l'hébergement, c'est-à-dire : PHP, NodeJS, Ruby et Python


:::card-group
::tool-card
---
tool: "lvephpsel"
---
::

::tool-card
---
tool: "lvenodejssel"
---
::

::tool-card
---
tool: "lvepythonsel"
---
::

::tool-card
---
tool: "lverubysel"
---
::
:::

## Sécurité

Dans cette catégorie de cPanel, vous pouvez gérer tout ce qui est relatif à la sécurité de votre espace d'hébergement. C'est-à-dire les logiciels antivirus, certificats SSL, authentification à deux facteurs et token API.

:::card-group
::tool-card
---
tool: "imunify-antivirus"
---
::

::tool-card
---
tool: "mod_security"
---
::

::tool-card
---
tool: "two_factor_authentication"
---
::

::tool-card
---
tool: "api_tokens"
---
::

::tool-card
---
tool: "tls_status"
---
::

::tool-card
---
tool: "ip_blocker"
---
::

::tool-card
---
tool: "ssl_tls"
---
::

::tool-card
---
tool: "letsencrypt-cpanel"
---
::
:::



## Fichiers

Dans cPanel, la section Fichiers vous donne accès à un gestionnaire de fichiers en ligne, permet de créer des comptes FTP et de configurer des disques web.

:::card-group
::tool-card
---
tool: "file_manager"
---
::

::tool-card
---
tool: "directory_privacy"
---
::

::tool-card
---
tool: "disk_usage"
---
::

::tool-card
---
tool: "ftp_accounts"
---
::

::tool-card
---
tool: "version_control"
---
::

::tool-card
---
tool: "jb5"
---
::
:::

## Outils

Cette catégorie regroupe l'installateur d'applications Softaculous et l'autorisation des connexions SSH.

:::card-group
::tool-card
---
tool: "softaculous"
---
::

::tool-card
---
tool: "ssh-whitelist"
---
::
:::

## Outils avancés

Dans cette section de cPanel, vous retrouvez des options avancées, notamment tout ce qui concerne le serveur web apache, les tâches planifiées (tâche cron) ainsi qu'un outil Terminal pour accéder rapidement en SSH à votre hébergement.


:::card-group
::tool-card
---
tool: "cron_jobs"
---
::

::tool-card
---
tool: "terminal"
---
::

::tool-card
---
tool: "error_pages"
---
::

::tool-card
---
tool: "indexes"
---
::
:::


## Mesures

Cette partie de cPanel permet de voir les registres d'accès et d'erreurs pour votre site internet et contient les différents outils de statistiques.



:::card-group
::tool-card
---
tool: "lveresusage"
---
::

::tool-card
---
tool: "lvexray"
---
::

::tool-card
---
tool: "raw_access"
---
::

::tool-card
---
tool: "errors"
---
::

::tool-card
---
tool: "awstats"
---
::

::tool-card
---
tool: "visitors"
---
::

::tool-card
---
tool: "bandwidth"
---
::
:::

## Préférences

Cette section permet de gérer vos coordonnées, la langue de l'interface et votre mot de passe.

:::card-group
::tool-card
---
tool: "contact_information"
---
::

::tool-card
---
tool: "change_language"
---
::

::tool-card
---
tool: "change_password"
---
::
:::
