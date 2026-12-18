# Radar privat · activació pendent

GitHub conserva el codi. El desplegament es fa amb Workers, sense publicar dist a Pages. Totes les peticions passen primer pel Worker. Sense configuració o sense JWT vàlid es retorna 403.

1. Connectar exclusivament educaciomanteros/radar a Workers Builds, branca main. Node 22.12 o posterior, npm ci, npx wrangler deploy. Desactivar les previsualitzacions. No publicar la carpeta dist amb cap altre servei.
2. Al domini workers.dev, activar Cloudflare Access. Configurar Google com a únic proveïdor amb el client OAuth i la redirecció de Zero Trust. Desar el secret exclusivament al proveïdor. Desactivar PIN i altres mètodes, sense bypass.
3. Aplicar una única política Allow a tot el domini amb els correus exactes d'access/google-access.json. Cap domini sencer. Verificar que la identitat prové de Google. El Worker comprova la signatura, emissor, audiència, caducitat, tipus i correu de l’afirmació d’Access. El proveïdor gestiona la verificació del correu.
4. Després de validar la política, configurar els secrets del Worker ACCESS_TEAM (nom curt sense domini) i ACCESS_AUD (etiqueta de l’aplicació). No posar-hi el secret OAuth.
5. Provar un correu autoritzat, un de no autoritzat i una finestra anònima, incloent /economia/data.json. Revisar també que no hi hagi cap ruta alternativa pública. Qualsevol canvi de persones requereix actualitzar la política i la llista del repositori.
