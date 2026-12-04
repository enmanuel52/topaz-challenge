# BancoXYZ

[English](../README.md) · [Português (Brasil)](README.pt-BR.md)

Una app bancaria móvil hecha con React Native y Expo: iniciar sesión, ver el saldo, enviar o programar transferencias y buscar en la lista de transferencias.

## Cómo ejecutar el proyecto

Requisitos: Node 24 (ver `.nvmrc`), y Xcode 27 para iOS o JDK 17 con Android SDK 37 para Android.

```bash
npm install
npm run ios      # o: npm run android
```

La primera ejecución compila la app nativa; después alcanza con `npm start`. La app tiene módulos nativos (Face ID, MMKV), así que no corre en Expo Go.

Ingresa con `usuario@bancoxyz.com` / `BancoXYZ2026`. Solo se puede transferir a destinatarios conocidos, como `052.341.876-08`. Los demás, y cómo provocar cada error, están en [mock-api.md](mock-api.md) (en inglés).

Para probar la biometría en un simulador: Features › Face ID › Enrolled en iOS, o una huella en los ajustes del dispositivo y `adb emu finger touch 1` en Android.

### Tests y verificaciones

```bash
npm test                # Jest
npm run test:coverage   # falla por debajo del 80 % en la lógica
npm run typecheck
npm run lint
npm run format:check
```

580 tests con Jest y React Native Testing Library. Los tests de integración muestran las pantallas reales contra el servidor simulado real en un SQLite en memoria, y así cubren todo el camino desde el toque hasta la base de datos. La CI corre todas las verificaciones en cada pull request.

## Funcionalidades

- **Inicio de sesión** con correo y contraseña, y **desbloqueo con Face ID o huella digital** en iOS y Android.
- **Bloqueo automático** (inmediato, después de 1 minuto o de 5) que conserva lo que estabas haciendo.
- **Saldo** que se puede ocultar, en USD, BRL o UYU.
- **Transferencias** para ahora o para otra fecha, en cualquiera de las tres monedas.
- **Movimientos** con búsqueda por nombre y filtros por monto y por **una fecha o un rango de fechas**.
- **Idiomas:** español (por defecto), portugués (Brasil) e inglés.
- **Tema claro y oscuro**, o el del dispositivo.
- **Diseño totalmente nuevo**, hecho para este proyecto: el [canvas de diseño](https://claude.ai/artifact/C6ug1GkbP64UkJFrAPvTwT).
- **Aspecto nativo en cada plataforma:** pestañas Liquid Glass en iOS y Material 3 en Android.
- **Accesible:** etiquetas para lectores de pantalla, texto al 200 % y movimiento reducido.

## Estructura

<img src="images/architecture.png" alt="Arquitectura en capas: las rutas de src/app importan las funciones de src/features, que importan las entidades de src/entities, que importan el código común de src/shared. src/api.ts conecta un Transport con el servidor simulado y su base SQLite." width="100%">

Feature-Sliced Design, en cuatro capas: `app` (rutas), `features` (auth, home, movements, transfers, settings), `entities` (session, balance, transfer) y `shared`. El código importa solo de las capas debajo de la suya, nunca de otro slice de su misma capa, y solo a través del `index.ts` de cada slice. Lo que necesitan dos funciones, como la sesión, la consulta y la tarjeta del saldo o la fila de una transferencia, vive en una entidad; lo que necesita una sola se queda en ella. ESLint hace cumplir estas reglas.

## Flujos principales

Grabados en el simulador de iOS y el emulador de Android. Los diálogos de huella de Android son capturas fijas, porque la grabación de pantalla los muestra en negro.

### Inicio de sesión y desbloqueo

| iOS                                                                                | Android                                                                                    |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| <img src="gifs/ios-auth.gif" alt="Inicio de sesión y desbloqueo, iOS" width="240"> | <img src="gifs/android-auth.gif" alt="Inicio de sesión y desbloqueo, Android" width="240"> |

### Transferencias y filtros (iOS)

| Transferir ahora                                                     | Programar una transferencia                                                     | Filtrar los movimientos                                                   |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| <img src="gifs/ios-transfer.gif" alt="Transferir ahora" width="240"> | <img src="gifs/ios-schedule.gif" alt="Programar una transferencia" width="240"> | <img src="gifs/ios-filter.gif" alt="Filtrar los movimientos" width="240"> |

## Cómo se ve

Las imágenes de iOS son capturas de la app en un simulador de iPhone 17, en español y en dólares. Las de Android y la pantalla de confirmación son mockups del [lienzo de diseño](https://claude.ai/artifact/C6ug1GkbP64UkJFrAPvTwT), no capturas de la app: muestran reales y no tienen los selectores de moneda que la app agrega.

### Inicio de sesión y desbloqueo

| Pantalla         | iOS                                                                      | Android                                                                          |
| ---------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Inicio de sesión | <img src="images/ios-login.png" alt="Inicio de sesión, iOS" width="240"> | <img src="images/android-login.png" alt="Inicio de sesión, Android" width="240"> |
| Desbloqueo       | <img src="images/ios-unlock.png" alt="Desbloqueo, iOS" width="240">      | <img src="images/android-unlock.png" alt="Desbloqueo, Android" width="240">      |

### Inicio y saldo

| Pantalla | iOS                                                           | Android                                                               |
| -------- | ------------------------------------------------------------- | --------------------------------------------------------------------- |
| Inicio   | <img src="images/ios-home.png" alt="Inicio, iOS" width="240"> | <img src="images/android-home.png" alt="Inicio, Android" width="240"> |

### Transferencias

| Pantalla                         | iOS                                                                            | Android                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| Nueva transferencia              | <img src="images/ios-transfer.png" alt="Nueva transferencia, iOS" width="240"> | <img src="images/android-transfer.png" alt="Nueva transferencia, Android" width="240"> |
| Selector de fecha                | <img src="images/ios-datepicker.png" alt="Selector de fecha, iOS" width="240"> | <img src="images/android-datepicker.png" alt="Selector de fecha, Android" width="240"> |
| Confirmación (ambas plataformas) | <img src="images/shared-success.png" alt="Confirmación" width="240">           |                                                                                        |

### Movimientos y filtros

| Pantalla    | iOS                                                                     | Android                                                                         |
| ----------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Movimientos | <img src="images/ios-movements.png" alt="Movimientos, iOS" width="240"> | <img src="images/android-movements.png" alt="Movimientos, Android" width="240"> |
| Filtros     | <img src="images/ios-filters.png" alt="Filtros, iOS" width="240">       | <img src="images/android-filters.png" alt="Filtros, Android" width="240">       |

### Ajustes

| Pantalla | iOS                                                                | Android                                                                    |
| -------- | ------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Ajustes  | <img src="images/ios-settings.png" alt="Ajustes, iOS" width="240"> | <img src="images/android-settings.png" alt="Ajustes, Android" width="240"> |

### Tema oscuro

| Pantalla            | iOS                                                                                  | Android                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| Inicio, oscuro      | <img src="images/ios-home-dark.png" alt="Inicio, oscuro, iOS" width="240">           | <img src="images/android-home-dark.png" alt="Inicio, oscuro, Android" width="240">           |
| Movimientos, oscuro | <img src="images/ios-movements-dark.png" alt="Movimientos, oscuro, iOS" width="240"> | <img src="images/android-movements-dark.png" alt="Movimientos, oscuro, Android" width="240"> |

## Stack

| Área                | Elección                                                                          |
| ------------------- | --------------------------------------------------------------------------------- |
| App                 | React Native 0.88, React 19, Expo SDK 58 (development build), TypeScript estricto |
| Navegación          | Expo Router con pestañas nativas                                                  |
| Estado del servidor | TanStack Query                                                                    |
| Estado del cliente  | Zustand, con Immer para los filtros                                               |
| Formularios         | React Hook Form y Zod                                                             |
| Estilos             | Uniwind (Tailwind CSS 4), Expo UI para los controles nativos, Reanimated          |
| Listas              | FlashList                                                                         |
| Seguridad           | expo-secure-store, expo-local-authentication                                      |
| Preferencias        | MMKV                                                                              |
| Idiomas             | i18next, expo-localization                                                        |
| Servidor simulado   | SQLite (expo-sqlite) y Drizzle                                                    |
| Tests               | Jest, React Native Testing Library, better-sqlite3                                |
| Calidad             | ESLint, Prettier, Husky, lint-staged, GitHub Actions                              |

## Decisiones

- **Un servidor simulado dentro de la app.** La API del desafío corre detrás de un `HttpClient`, en su propia base SQLite. Nada fuera de `src/mock-server` puede leer esa base, y usar una API real es reemplazar un transporte.
- **Sin paginación en las transferencias.** `/transferlist` no la soporta, así que está fuera del alcance del proyecto. Los filtros corren en memoria y FlashList dibuja solo las filas visibles.
- **Un agregado al contrato:** cada transferencia de la lista tiene un `id`, que necesitan la pantalla de detalle y las claves de la lista.
- **El estado está separado por tipo.** TanStack Query guarda lo que viene de la API, Zustand la sesión, las preferencias y los filtros, y `useState` el resto.
- **El dinero en centavos enteros**, con decimales solo en la API. La cuenta está en USD y la moneda preferida solo cambia cómo se muestran los montos. Las cotizaciones son fijas, para que los resultados se puedan repetir.
- **Las fechas son días locales** (`YYYY-MM-DD`), nunca interpretadas como UTC, que las movería un día en Sudamérica. Los tests también pasan en las zonas horarias de Auckland y Montevideo.
- **Una fecha o un rango.** El filtro tiene los dos modos, con el selector de fecha de cada plataforma y opciones rápidas para hoy, los últimos 7 días y este mes.
- **Las transferencias programadas se debitan en su día.** Si el saldo no alcanza ese día, no se ejecutan y salen de la lista.
- **Las transferencias nunca se reintentan solas.** La API no tiene clave de idempotencia, y un reintento podría pagar dos veces. Si se pierde una respuesta, se vuelve a leer la lista.
- **Biometría sin el PIN del dispositivo.** Activada, el token se guarda en Keychain o Keystore, solo en este dispositivo. Desactivada, queda en memoria y un bloqueo termina la sesión.
- **El bloqueo cubre todo, incluidos los modales**, y por eso una transferencia a medio escribir sigue ahí al desbloquear. Ingresar con otro usuario la borra.
- **Español por defecto.** La app empieza en el idioma del dispositivo si es español, portugués o inglés, y si no en español. Las claves de traducción tienen tipos, y un test comprueba que cada idioma las tenga todas.
- **Los temas son tokens.** Un solo conjunto de nombres con valores por plataforma y tema, para que los componentes no tengan condiciones de tema.
- **Un código, dos aspectos.** Los componentes siguen las convenciones de cada plataforma. La navegación, los selectores de fecha, los interruptores y los controles segmentados son nativos.
- **Un formateador de dinero propio.** `Intl` escribe `1250,00 BRL` en español, y el diseño necesita `R$ 1.250,00`.

### Seguridad

La guía fue [OWASP MASVS](https://mas.owasp.org/MASVS/):

- **Almacenamiento:** el token solo en Keychain o Keystore, o en memoria. Nada sensible en preferencias ni en registros, y sin copia de seguridad de Android.
- **Autenticación:** bloqueo, intentos de inicio de sesión limitados y errores que no revelan qué correos existen. Cerrar sesión borra el token, los datos en caché, los filtros y la elección de biometría.
- **Código:** Zod comprueba cada respuesta de la API y cada formulario, el repositorio no tiene secretos y la CI corre `npm audit`.

Límites conocidos: la verificación biométrica no detecta huellas o rostros agregados después (un token ligado a una clave sí lo haría); el servidor no puede revocar un token; la base simulada, con datos inventados, no está cifrada; y no hay pantalla de privacidad en el selector de apps, bloqueo de capturas ni detección de root.

## Qué haría con más tiempo

- **Diseños adaptables** a pantalla horizontal y a tablets. Están diseñados y todavía no construidos; la app es solo vertical. El plan para una rama `feature/responsive`:
  - Un hook `useBreakpoint`, con cortes en 600 y 840.
  - Orientación horizontal en teléfonos.
  - Un riel de navegación propio en Android y una barra lateral en iPad.
  - En pantallas anchas, los movimientos como lista junto al detalle, con un panel de filtros que se aplica al instante.
  - Formularios presentados como hojas.
- **Un token ligado a una clave**, que deje de servir cuando se agrega biometría nueva.
- **Las brechas de seguridad de arriba:** pantalla de privacidad, bloqueo de capturas, detección de root y certificate pinning con una API real.
- **Paginación**, cuando la API la soporte, junto con filtros en el servidor.
- **Una clave de idempotencia** para las transferencias, para reintentar sin riesgo, y una forma de cancelar las programadas.
- **Cotizaciones en vivo**, con la cotización confirmada antes de enviar.
- **Refresh tokens**, y notificaciones push cuando una transferencia programada se ejecuta o falla.
- **Tests de punta a punta** con Maestro en las dos plataformas, y tests de regresión visual.
- **Monitoreo de errores**, y builds firmados entregados por la CI.

## Cómo usé IA

- **Plan mode:** aunque SDD (Spec-Driven Development) es mi metodología preferida para proyectos AI-first, elegí plan mode en **Claude** porque era más que suficiente para el tamaño de este proyecto.
- **Claude-interview** para cubrir los casos borde, refinar las especificaciones iniciales y resolver ambigüedades y contradicciones: qué significa "hoy" para una transferencia, qué saldo limita una programada, cuándo se bloquea la app o qué hace la lista sin paginación. Terminó en un plan detallado con las decisiones, las reglas para los vacíos y las ramas a construir paso a paso.
- **Prompting:** listé todas las funcionalidades que tendría el proyecto, además del desafío: desbloqueo con Face ID o huella en Android e iOS, filtro por fecha o rango, Jest, un diseño totalmente nuevo, paginación (descartada, porque la API no la soporta), tres idiomas, tema oscuro y el stack. Destaco el uso de la terminología correcta para activar skills.
- **Git:** tengo una skill que define cómo se aplica Gitflow: una rama por funcionalidad, el formato de los mensajes y commits de cambios modulares y funcionales. Así la implementación paso a paso planificada antes queda registrada con **claude-code**. Al terminar cada rama se detiene, informa qué verificó y qué no, y yo decido si abrir un pull request o hacer merge.
- **Skills:** la de Gitflow de arriba. Las reglas de arquitectura, calidad de código y tests fueron parte del plan.
- **Verificación:** antes de cada commit, tipos, lint, formato y tests. Antes de cada pull request con pantallas, la app en un simulador de iOS y un emulador de Android contra el diseño.
