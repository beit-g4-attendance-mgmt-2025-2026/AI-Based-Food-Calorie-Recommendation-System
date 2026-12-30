export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'VitalityTrack API',
    version: '1.0.0',
    description:
      'OpenAPI documentation for the HTTP routes exposed by VitalityTrack (internal mutations and reads use Next.js Server Actions).',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local development server',
    },
  ],
  tags: [
    {
      name: 'Auth',
      description: 'Authentication and session endpoints powered by Auth.js.',
    },
    {
      name: 'AI Chat',
      description: 'Scoped nutrition assistant streaming endpoint.',
    },
  ],
  paths: {
    '/api/auth/signin': {
      get: {
        tags: ['Auth'],
        summary: 'Start OAuth sign-in',
        description: 'Starts the Google OAuth sign-in flow.',
        parameters: [
          {
            in: 'query',
            name: 'provider',
            required: false,
            schema: { type: 'string', enum: ['google'] },
            description: 'Authentication provider to use.',
          },
        ],
        responses: {
          '302': {
            description: 'Redirect to the provider authentication page.',
          },
        },
      },
    },
    '/api/auth/signout': {
      post: {
        tags: ['Auth'],
        summary: 'Sign out user',
        description: 'Signs the current user out and invalidates the session.',
        responses: {
          '200': { description: 'Sign-out successful' },
          '302': { description: 'Redirect after sign-out' },
        },
      },
    },
    '/api/chat': {
      post: {
        tags: ['AI Chat'],
        summary: 'Stream a nutrition assistant reply',
        description:
          'Streams an AI response scoped to nutrition, fitness, and healthy lifestyle using the authenticated user session and server-owned nutrition logs.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['messages'],
                properties: {
                  timeZone: {
                    type: 'string',
                    description:
                      'Optional IANA time zone name (e.g. Asia/Yangon). Defaults to UTC.',
                  },
                  messages: {
                    type: 'array',
                    minItems: 1,
                    maxItems: 50,
                    items: {
                      type: 'object',
                      required: ['id', 'role', 'parts'],
                      properties: {
                        id: { type: 'string' },
                        role: { type: 'string', enum: ['user', 'assistant'] },
                        parts: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              type: { type: 'string', enum: ['text'] },
                              text: { type: 'string' },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'UI message stream response' },
          '400': { description: 'Invalid request payload' },
          '401': { description: 'Authentication required' },
          '403': { description: 'User profile onboarding incomplete' },
          '429': { description: 'Rate limit exceeded' },
          '503': { description: 'Scope classifier temporarily unavailable' },
        },
      },
    },
  },
};

export const swaggerJson = JSON.stringify(swaggerSpec, null, 2);
