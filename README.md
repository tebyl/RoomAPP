# 🏠 RoomAPP

Aplicación Android enfocada en la gestión eficiente de datos locales utilizando **Room (SQLite ORM)** bajo una arquitectura moderna, escalable y offline-first.

---

## 🚀 Descripción

**RoomAPP** es un proyecto diseñado para demostrar cómo estructurar una aplicación Android robusta utilizando:

- Persistencia local con Room
- Arquitectura limpia (Clean Architecture)
- Separación por capas (data, domain, ui)
- Manejo eficiente del estado

El objetivo es servir como **base reutilizable** para apps que requieren almacenamiento local confiable, rápido y mantenible.

---

## 🧠 Arquitectura


📦 RoomAPP
┣ 📂 data
┃ ┣ 📂 local (Room DB, DAO, Entities)
┃ ┣ 📂 repository (implementaciones)
┃
┣ 📂 domain
┃ ┣ 📂 model
┃ ┣ 📂 repository (interfaces)
┃ ┣ 📂 usecase
┃
┣ 📂 ui
┃ ┣ 📂 screens
┃ ┣ 📂 components
┃ ┣ 📂 viewmodel
┃
┗ 📂 core
┣ utilidades comunes
┣ constantes


---

## ⚙️ Tecnologías

- Kotlin
- Room (SQLite)
- MVVM
- Flow / LiveData
- Clean Architecture
- Jetpack Compose *(si aplica)*
- Coroutines

---

## 📦 Funcionalidades principales

- CRUD completo con Room
- Persistencia offline-first
- Observación reactiva de datos
- Separación clara de responsabilidades
- Escalable para múltiples entidades

---

## 🛠️ Instalación

```bash
git clone https://github.com/tebyl/RoomAPP.git

Abrir en Android Studio y ejecutar:

./gradlew assembleDebug
📊 Ejemplo de flujo
UI → ViewModel → UseCase → Repository → Room DAO → Database
🔒 Principios clave
Single Source of Truth → Room
Offline-first
Inmutabilidad en estados UI
Separación estricta de capas
Testabilidad
🧪 Testing (opcional)
Unit tests para UseCases
DAO tests con Room in-memory
ViewModel tests
🧭 Roadmap
🟢 Fase 1 – Base sólida
 Configuración Room
 DAO + Entities
 Repository pattern
 ViewModel básico
🟡 Fase 2 – Mejora arquitectura
 Implementar UseCases
 Manejo de estados UI (sealed classes)
 Inyección de dependencias (Hilt/Koin)
🔵 Fase 3 – UI avanzada
 Migración completa a Compose
 Animaciones y estados visuales
 Componentización UI
🟣 Fase 4 – Escalabilidad
 Múltiples tablas relacionadas
 Relaciones @Relation
 Migraciones de base de datos
🔴 Fase 5 – Producción
 Logging estructurado
 Manejo de errores centralizado
 Optimización performance (queries, índices)
📌 Buenas prácticas implementadas
DAO desacoplado de UI
Repository como intermediario
Uso de coroutines para operaciones async
Observables reactivos (Flow)
🧑‍💻 Autor

Esteban Rojas

📄 Licencia

MIT License

⭐ Contribuciones

Pull requests y mejoras son bienvenidas.
