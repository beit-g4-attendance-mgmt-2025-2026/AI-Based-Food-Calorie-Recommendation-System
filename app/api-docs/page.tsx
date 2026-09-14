'use client';

import { swaggerSpec } from '@/lib/swagger';
import SwaggerUI from 'swagger-ui-react';
import 'swagger-ui-react/swagger-ui.css';

export default function ApiDocsPage() {
  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">API Documentation</h1>
          <p className="mt-2 text-slate-300">
            Swagger docs for the AI Food Calorie Recommendation System.
          </p>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-xl">
          <SwaggerUI spec={swaggerSpec} />
        </div>
      </div>
    </main>
  );
}
