# Escuela App

App escolar multiplataforma (iOS/Android) con React Native + Expo + TypeScript.
Tres roles — Estudiante, Profesor, Directivo — con Bottom Navigation según el rol.

## Ejecutar

```bash
npm install
npx expo start      # escanea el QR con Expo Go
```

Usuarios demo (contraseña `1234`): `estudiante@colegio.edu`, `profesor@colegio.edu`, `directivo@colegio.edu`.

## Estructura

```
App.tsx                    # providers + restauración de sesión
src/
  navigation/              # RootNavigator: Login o tabs según user.role
  screens/{auth,student,teacher,director}/
  components/ui.tsx        # Screen, Card, Button, Input, Chip
  store/auth.ts            # sesión (zustand + expo-secure-store)
  services/api.ts          # capa de datos (mock en memoria → reemplazar por HTTP)
  theme/                   # colores claro/oscuro, espaciado, sombras
  types/                   # modelos de dominio
database/schema.sql        # esquema PostgreSQL
```

## Siguiente paso: backend

`src/services/api.ts` usa datos en memoria. Para producción, implementa las mismas funciones contra
una API (o Supabase) con el esquema de `database/schema.sql`, y emite JWT reales en `login`.
Las contraseñas del mock son solo para demo.
