import path from 'path';
import type { ProjectConfig } from '../types/config.js';
import { writeFile, ensureDir } from '../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../installers/dependencyVersionMap.js';

export async function generateFrontend(config: ProjectConfig, webDir: string): Promise<void> {
  switch (config.frontend) {
    case 'nextjs':
      await generateNextjs(config, webDir);
      break;
    case 'react-vite':
      await generateReactVite(config, webDir);
      break;
    case 'vue':
      await generateVue(config, webDir);
      break;
    case 'angular':
      await generateAngular(config, webDir);
      break;
  }
}

async function generateNextjs(config: ProjectConfig, webDir: string): Promise<void> {
  await ensureDir(path.join(webDir, 'src', 'app'));
  await ensureDir(path.join(webDir, 'public'));

  await writeFile(path.join(webDir, 'package.json'), JSON.stringify({
    name: `@${config.projectName}/web`,
    version: '0.1.0',
    private: true,
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
      lint: 'next lint',
    },
    dependencies: {
      next: deps.next,
      react: deps.react,
      'react-dom': deps['react-dom'],
    },
    devDependencies: {
      '@types/node': deps['@types/node'],
      '@types/react': deps['@types/react'],
      '@types/react-dom': deps['@types/react-dom'],
      typescript: deps.typescript,
    },
  }, null, 2) + '\n');

  await writeFile(path.join(webDir, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2017',
      lib: ['dom', 'dom.iterable', 'esnext'],
      allowJs: true,
      skipLibCheck: true,
      strict: true,
      noEmit: true,
      esModuleInterop: true,
      module: 'esnext',
      moduleResolution: 'bundler',
      resolveJsonModule: true,
      isolatedModules: true,
      jsx: 'preserve',
      incremental: true,
      plugins: [{ name: 'next' }],
      paths: { '@/*': ['./src/*'] },
    },
    include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'],
    exclude: ['node_modules'],
  }, null, 2) + '\n');

  await writeFile(path.join(webDir, 'next.config.ts'), `import type { NextConfig } from 'next';

const nextConfig: NextConfig = {};

export default nextConfig;
`);

  await writeFile(path.join(webDir, 'src', 'app', 'layout.tsx'), `import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '${config.projectName}',
  description: '${config.projectDescription}',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
`);

  await writeFile(path.join(webDir, 'src', 'app', 'page.tsx'), `export default function Home() {
  return (
    <main style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontFamily: 'system-ui' }}>
      <h1>${config.projectName}</h1>
      <p>${config.projectDescription}</p>
      <p style={{ marginTop: '2rem', color: '#666' }}>
        API rodando em <a href="http://localhost:3001" style={{ color: '#0070f3' }}>http://localhost:3001</a>
      </p>
    </main>
  );
}
`);

  await writeFile(path.join(webDir, 'src', 'app', 'globals.css'), `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
}

a {
  color: inherit;
  text-decoration: none;
}
`);
}

async function generateReactVite(config: ProjectConfig, webDir: string): Promise<void> {
  await ensureDir(path.join(webDir, 'src'));
  await ensureDir(path.join(webDir, 'public'));

  await writeFile(path.join(webDir, 'package.json'), JSON.stringify({
    name: `@${config.projectName}/web`,
    version: '0.1.0',
    private: true,
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'tsc -b && vite build',
      preview: 'vite preview',
    },
    dependencies: {
      react: deps.react,
      'react-dom': deps['react-dom'],
    },
    devDependencies: {
      '@types/react': deps['@types/react'],
      '@types/react-dom': deps['@types/react-dom'],
      '@vitejs/plugin-react': '^4.3.0',
      typescript: deps.typescript,
      vite: deps.vite,
    },
  }, null, 2) + '\n');

  await writeFile(path.join(webDir, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2020',
      useDefineForClassFields: true,
      lib: ['ES2020', 'DOM', 'DOM.Iterable'],
      module: 'ESNext',
      skipLibCheck: true,
      moduleResolution: 'bundler',
      allowImportingTsExtensions: true,
      isolatedModules: true,
      noEmit: true,
      jsx: 'react-jsx',
      strict: true,
    },
    include: ['src'],
  }, null, 2) + '\n');

  await writeFile(path.join(webDir, 'vite.config.ts'), `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
});
`);

  await writeFile(path.join(webDir, 'index.html'), `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${config.projectName}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`);

  await writeFile(path.join(webDir, 'src', 'main.tsx'), `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
`);

  await writeFile(path.join(webDir, 'src', 'App.tsx'), `function App() {
  return (
    <main style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontFamily: 'system-ui' }}>
      <h1>${config.projectName}</h1>
      <p>${config.projectDescription}</p>
      <p style={{ marginTop: '2rem', color: '#666' }}>
        API rodando em <a href="http://localhost:3001" style={{ color: '#0070f3' }}>http://localhost:3001</a>
      </p>
    </main>
  );
}

export default App;
`);

  await writeFile(path.join(webDir, 'src', 'index.css'), `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
}
`);
}

async function generateVue(config: ProjectConfig, webDir: string): Promise<void> {
  await ensureDir(path.join(webDir, 'src'));
  await ensureDir(path.join(webDir, 'public'));

  await writeFile(path.join(webDir, 'package.json'), JSON.stringify({
    name: `@${config.projectName}/web`,
    version: '0.1.0',
    private: true,
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'vue-tsc -b && vite build',
      preview: 'vite preview',
    },
    dependencies: {
      vue: deps.vue,
      'vue-router': deps['vue-router'],
    },
    devDependencies: {
      '@vitejs/plugin-vue': deps['@vitejs/plugin-vue'],
      typescript: deps.typescript,
      vite: deps.vite,
      'vue-tsc': '^2.1.0',
    },
  }, null, 2) + '\n');

  await writeFile(path.join(webDir, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2020',
      module: 'ESNext',
      lib: ['ES2020', 'DOM', 'DOM.Iterable'],
      skipLibCheck: true,
      moduleResolution: 'bundler',
      allowImportingTsExtensions: true,
      isolatedModules: true,
      noEmit: true,
      jsx: 'preserve',
      strict: true,
    },
    include: ['src/**/*.ts', 'src/**/*.vue'],
  }, null, 2) + '\n');

  await writeFile(path.join(webDir, 'vite.config.ts'), `import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 3000,
  },
});
`);

  await writeFile(path.join(webDir, 'index.html'), `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${config.projectName}</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`);

  await writeFile(path.join(webDir, 'src', 'main.ts'), `import { createApp } from 'vue';
import App from './App.vue';
import './style.css';

createApp(App).mount('#app');
`);

  await writeFile(path.join(webDir, 'src', 'App.vue'), `<template>
  <main class="container">
    <h1>${config.projectName}</h1>
    <p>${config.projectDescription}</p>
    <p class="api-link">
      API rodando em <a href="http://localhost:3001">http://localhost:3001</a>
    </p>
  </main>
</template>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  font-family: system-ui;
}
.api-link {
  margin-top: 2rem;
  color: #666;
}
.api-link a {
  color: #42b883;
}
</style>
`);

  await writeFile(path.join(webDir, 'src', 'style.css'), `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
}
`);

  await writeFile(path.join(webDir, 'env.d.ts'), `/// <reference types="vite/client" />
`);
}

async function generateAngular(config: ProjectConfig, webDir: string): Promise<void> {
  await ensureDir(path.join(webDir, 'src', 'app'));

  await writeFile(path.join(webDir, 'package.json'), JSON.stringify({
    name: `@${config.projectName}/web`,
    version: '0.1.0',
    private: true,
    scripts: {
      dev: 'ng serve --port 3000',
      build: 'ng build',
      lint: 'ng lint',
    },
    dependencies: {
      '@angular/animations': deps['@angular/core'],
      '@angular/common': deps['@angular/core'],
      '@angular/compiler': deps['@angular/core'],
      '@angular/core': deps['@angular/core'],
      '@angular/forms': deps['@angular/core'],
      '@angular/platform-browser': deps['@angular/core'],
      '@angular/platform-browser-dynamic': deps['@angular/core'],
      '@angular/router': deps['@angular/core'],
      rxjs: deps.rxjs,
      'zone.js': '^0.15.0',
    },
    devDependencies: {
      '@angular/cli': deps['@angular/cli'],
      '@angular/compiler-cli': deps['@angular/core'],
      typescript: deps.typescript,
    },
  }, null, 2) + '\n');

  await writeFile(path.join(webDir, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2022',
      module: 'ES2022',
      lib: ['ES2022', 'dom'],
      skipLibCheck: true,
      moduleResolution: 'bundler',
      strict: true,
      noEmit: false,
      declaration: false,
      experimentalDecorators: true,
      emitDecoratorMetadata: true,
      outDir: './dist',
    },
    include: ['src/**/*.ts'],
  }, null, 2) + '\n');

  await writeFile(path.join(webDir, 'angular.json'), JSON.stringify({
    $schema: './node_modules/@angular/cli/lib/config/schema.json',
    version: 1,
    newProjectRoot: 'projects',
    projects: {
      web: {
        projectType: 'application',
        root: '',
        sourceRoot: 'src',
        architect: {
          build: {
            builder: '@angular-devkit/build-angular:application',
            options: {
              outputPath: 'dist',
              index: 'src/index.html',
              browser: 'src/main.ts',
              tsConfig: 'tsconfig.json',
            },
          },
          serve: {
            builder: '@angular-devkit/build-angular:dev-server',
            configurations: {
              development: { buildTarget: 'web:build' },
            },
            defaultConfiguration: 'development',
          },
        },
      },
    },
  }, null, 2) + '\n');

  await writeFile(path.join(webDir, 'src', 'index.html'), `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${config.projectName}</title>
  </head>
  <body>
    <app-root></app-root>
  </body>
</html>
`);

  await writeFile(path.join(webDir, 'src', 'main.ts'), `import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent).catch((err) => console.error(err));
`);

  await writeFile(path.join(webDir, 'src', 'app', 'app.component.ts'), `import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  standalone: true,
  template: \`
    <main style="display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; font-family: system-ui;">
      <h1>${config.projectName}</h1>
      <p>${config.projectDescription}</p>
      <p style="margin-top: 2rem; color: #666;">
        API rodando em <a href="http://localhost:3001" style="color: #dd0031;">http://localhost:3001</a>
      </p>
    </main>
  \`,
})
export class AppComponent {}
`);

  await writeFile(path.join(webDir, 'src', 'styles.css'), `* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  -webkit-font-smoothing: antialiased;
}
`);
}
