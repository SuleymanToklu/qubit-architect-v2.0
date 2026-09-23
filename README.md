<div align="center">

# Qubit Architect v2.0
### Interactive Web Platform for Benchmarking Hybrid Classical & Quantum Machine Learning Circuits

[![Next.js](https://img.shields.io/badge/Next.js-14-black.svg?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue.svg?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg?style=flat-square&logo=react)](https://react.dev/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748.svg?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.3-38B2AC.svg?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Vercel Deployment](https://img.shields.io/badge/Deployed-Vercel-success.svg?style=flat-square&logo=vercel)](https://nextjsspace-delta-two.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg?style=flat-square)](LICENSE)

<p align="center">
  <strong>A high-performance cloud platform for interactive visualization, state vector simulation telemetry, and comparative performance analytics of quantum variational circuits against classical machine learning baselines.</strong>
</p>

[Live Platform](https://nextjsspace-delta-two.vercel.app) • [Architecture Overview](#architecture-overview) • [Key Features](#key-features) • [Tech Stack](#tech-stack) • [Quickstart](#quickstart)

---

</div>

## Overview

**Qubit Architect v2.0** is an interactive, full-stack analytical platform engineered to bridge theoretical quantum information science and applied machine learning benchmarking.

Designed as an exploratory workbench for researchers and engineers, the platform allows users to design, visualize, and benchmark variational quantum classifiers (VQC), quantum support vector machines (QSVM), and classical machine learning baselines across multi-domain empirical datasets.

---

## Key Features

- **Interactive Quantum Circuit Visualizer:** Construct and inspect parameterized quantum circuit layers (Pauli feature maps, hardware-efficient ansätze, entangling gates) with real-time parameter tuning.
- **Comparative Benchmark Analytics:** High-density telemetry dashboard utilizing Plotly.js, Chart.js, and Recharts to render multi-dimensional ROC curves, confusion matrices, and loss convergence landscapes.
- **Enterprise-Grade Data Persistence:** Managed data layer powered by Prisma ORM with relational schema support for experiment tracking, telemetry caching, and configuration history.
- **Secure Authentication & User Sessions:** Integrated NextAuth.js infrastructure with role-based access control and encrypted credential management.
- **Responsive CAD-Inspired Interface:** Dark-mode optimized design system built on Radix UI primitives, Lucide icon sets, and Framer Motion micro-interactions.

---

## Tech Stack

| Layer | Technology | Purpose |
|:---|:---|:---|
| **Framework** | Next.js 14 (App Router) | High-performance server-rendered and static hybrid architecture |
| **Language** | TypeScript 5.2 | Strict type safety and end-to-end data contracts |
| **Styling** | Tailwind CSS & Radix UI | Accessible, composable UI component primitives |
| **Data Layer** | Prisma ORM | Type-safe query building and database schema migrations |
| **Visualization** | Plotly.js, Chart.js, Recharts | Interactive charting, state vector density plots, and matrices |
| **State Management** | Zustand & Jotai | Atomic and decoupled clientside state distribution |
| **Authentication** | NextAuth.js | Session management and secure credential verification |
| **Deployment** | Vercel | Global edge CDN distribution with automated CI/CD pipelines |

---

## Quickstart

### 1. Prerequisites
- Node.js 18.x or higher
- Yarn or npm package manager

### 2. Installation

```bash
# Clone the repository
git clone https://github.com/SuleymanToklu/qubit-architect-v2.0.git
cd qubit-architect-v2.0

# Install dependencies
yarn install

# Initialize Prisma database schema
yarn prisma db push

# Launch development server
yarn dev
```

The application will be accessible at `http://localhost:3000`.

---

## Live Deployment

The production build is deployed and hosted live on Vercel:
**[https://nextjsspace-delta-two.vercel.app](https://nextjsspace-delta-two.vercel.app)**

---

## License

Distributed under the **MIT License**. See `LICENSE` for more information.
