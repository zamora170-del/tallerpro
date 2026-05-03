# TallerPro 🔧

Sistema de gestión completo para talleres de reparación de celulares.  
**100% gratuito · 100% offline · Base de datos local en el navegador**

---

## ✨ Módulos incluidos

- 📋 **Órdenes de reparación** — Flujo completo con 8 estados
- 👥 **Clientes** — CRM con validación de duplicados
- 📦 **Inventario** — Gestión de lotes + algoritmo FEFO+
- 📖 **Kardex** — Registros inmutables de inventario
- 💰 **Caja** — Movimientos contables diarios
- 📊 **Reportes** — Dashboard + exportación CSV
- 🤖 **Sugerencias IA** — Motor de alertas automáticas
- ⚙️ **Configuración** — Taller, algoritmo FEFO+, usuarios

---

## 🚀 Despliegue gratuito en Vercel (5 minutos)

### Opción A — Sin saber programar (más fácil)

1. Ve a [vercel.com](https://vercel.com) → **Sign Up** con tu cuenta de GitHub
2. En GitHub, crea un repositorio nuevo llamado `tallerpro`
3. Sube todos los archivos de esta carpeta al repositorio
4. En Vercel → **Add New Project** → selecciona tu repositorio
5. Vercel detecta automáticamente que es Vite → clic en **Deploy**
6. En ~2 minutos tienes tu URL: `https://tallerpro-xxx.vercel.app`

### Opción B — Con terminal (más rápido)

```bash
# 1. Instala Node.js desde https://nodejs.org (versión 18 o superior)

# 2. En la carpeta del proyecto:
npm install

# 3. Instala Vercel CLI
npm install -g vercel

# 4. Despliega (te pedirá login en el primer uso)
vercel --prod
```

### Opción C — Netlify (alternativa)

1. Ve a [netlify.com](https://netlify.com) → **Sign Up**
2. Arrastra la carpeta `dist/` (después de ejecutar `npm run build`) a netlify.com/drop
3. ¡Listo! Obtienes URL gratuita inmediatamente

---

## 💻 Desarrollo local

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo (http://localhost:5173)
npm run dev

# Compilar para producción
npm run build

# Vista previa del build de producción
npm run preview
```

---

## 🔐 Credenciales por defecto

| Rol | Email | Contraseña |
|-----|-------|------------|
| Administrador | admin@taller.co | admin123 |
| Contador | contadora@taller.co | admin123 |
| Técnico | tecnico@taller.co | admin123 |
| Recepcionista | recep@taller.co | admin123 |

> **Importante:** Cambia las contraseñas desde Configuración → Usuarios antes de usar en producción.

---

## 💾 Base de datos

Los datos se guardan en el **localStorage del navegador** — no hay servidor ni base de datos externa.  
Esto significa:
- ✅ Funciona sin internet
- ✅ Datos privados (solo en tu dispositivo)
- ✅ Sin costo de servidor
- ⚠️ Los datos son por dispositivo/navegador
- ⚠️ Limpiar el caché del navegador borra los datos → **haz backup desde Configuración**

---

## 🏗️ Stack tecnológico

- **React 18** + **Vite 5** — Frontend moderno y rápido
- **Tailwind CSS 3** — Estilos utilitarios
- **Lucide React** — Iconos
- **localStorage** — Persistencia local
- **PWA** — Instalable en Windows/Mac/Android/iOS

---

## 📄 Licencia

Uso libre para talleres de reparación. Modifica a tu gusto.
