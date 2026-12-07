# DailyFlow

App de rutinas para iPhone: Expo SDK 58, React Native y TypeScript.
Especificación: `docs/PROJECT_SPEC.md`. Decisiones técnicas: `docs/ARCHITECTURE.md`.

## Ejecutar en Windows y ver la app en el iPhone

Necesitas Node.js 24 LTS, una cuenta gratuita de Expo (https://expo.dev/signup) y la app Expo Go en el iPhone.

En PowerShell, dentro de esta carpeta:

    npm ci
    npx expo login
    npm start

En el iPhone, inicia sesión en Expo Go con la misma cuenta y escanea el QR con la cámara.

| Problema                                               | Solución                                                                                                      |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| El iPhone no encuentra el servidor                     | Usa la misma red Wi-Fi y permite Node.js en el firewall de Windows. Si sigue igual: `npx expo start --tunnel` |
| "Project is incompatible with this version of Expo Go" | Actualiza Expo Go y revisa que soporte SDK 58                                                                 |
| PowerShell bloquea `npm` o `npx`                       | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`                                                         |

## Verificar

    npm run check

Ejecuta tipos, lint y pruebas.
