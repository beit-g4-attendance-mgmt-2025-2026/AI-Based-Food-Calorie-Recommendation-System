export const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'AI Food Calorie Recommendation System API',
    version: '1.0.0',
    description:
      'Swagger documentation for the authentication and food tracking endpoints used by the AI-based food calorie recommendation system.',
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
      description: 'Authentication and session endpoints powered by NextAuth.',
    },
    {
      name: 'Users',
      description: 'User profile and health data endpoints.',
    },
    {
      name: 'Food Logs',
      description: 'Meal tracking endpoints.',
    },
    {
      name: 'Water Logs',
      description: 'Hydration tracking endpoints.',
    },
  ],
  paths: {
    // '/api/health': {
    //   get: {
    //     tags: ['Health'],
    //     summary: 'Health check',
    //     description:
    //       'Returns the API health status for monitoring and smoke tests.',
    //     responses: {
    //       '200': {
    //         description: 'Service is healthy',
    //         content: {
    //           'application/json': {
    //             example: {
    //               success: true,
    //               data: { status: 'ok' },
    //             },
    //           },
    //         },
    //       },
    //     },
    //   },
    // },
    '/api/auth/signin': {
      get: {
        tags: ['Auth'],
        summary: 'Start OAuth sign-in',
        description:
          'Starts the OAuth sign-in flow using the configured provider.',
        parameters: [
          {
            in: 'query',
            name: 'provider',
            required: false,
            schema: { type: 'string', enum: ['github', 'google'] },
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
          '200': {
            description: 'Sign-out successful',
          },
          '302': {
            description: 'Redirect to sign-out confirmation page',
          },
        },
      },
    },
    // '/api/auth/providers': {
    //   get: {
    //     tags: ['Auth'],
    //     summary: 'List configured providers',
    //     description: 'Returns metadata for the configured OAuth providers.',
    //     responses: {
    //       '200': {
    //         description: 'Provider configuration map',
    //       },
    //     },
    //   },
    // },
    // '/api/auth/callback/{provider}': {
    //   get: {
    //     tags: ['Auth'],
    //     summary: 'OAuth callback',
    //     description:
    //       'Handles the OAuth callback from a configured authentication provider.',
    //     parameters: [
    //       {
    //         in: 'path',
    //         name: 'provider',
    //         required: true,
    //         schema: { type: 'string', enum: ['github', 'google'] },
    //         description: 'Provider name returned by the OAuth flow.',
    //       },
    //     ],
    //     responses: {
    //       '302': {
    //         description:
    //           'Redirect back to the application after callback processing.',
    //       },
    //     },
    //   },
    // },
    '/api/users': {
      get: {
        tags: ['Users'],
        summary: 'List users',
        description: 'Retrieves the registered users in the system.',
        responses: {
          '200': {
            description: 'User list',
            content: {
              'application/json': {
                example: {
                  success: true,
                  data: [
                    {
                      id: 'cuid_123',
                      name: 'Jane Doe',
                      email: 'jane@example.com',
                    },
                  ],
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Users'],
        summary: 'Create user',
        description: 'Creates a new user profile or onboarding record.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  gender: { type: 'string', enum: ['male', 'female'] },
                  age: { type: 'integer', minimum: 0 },
                  height: { type: 'number' },
                  weight: { type: 'number' },
                  activityLevel: {
                    type: 'string',
                    enum: [
                      'sedentary',
                      'lightly_active',
                      'moderately_active',
                      'very_active',
                    ],
                  },
                  dailyGoal: { type: 'integer' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'User created',
          },
        },
      },
    },
    '/api/users/{id}': {
      get: {
        tags: ['Users'],
        summary: 'Get user by ID',
        description: 'Gets a single user profile and health statistics.',
        parameters: [
          {
            in: 'path',
            name: 'id',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': {
            description: 'User detail',
          },
          '404': {
            description: 'User not found',
          },
        },
      },
      patch: {
        tags: ['Users'],
        summary: 'Update user profile',
        description:
          'Updates the user profile, health metrics, or daily calorie goal.',
        parameters: [
          {
            in: 'path',
            name: 'id',
            required: true,
            schema: { type: 'string' },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  age: { type: 'integer' },
                  height: { type: 'number' },
                  weight: { type: 'number' },
                  gender: { type: 'string', enum: ['male', 'female'] },
                  activityLevel: {
                    type: 'string',
                    enum: [
                      'sedentary',
                      'lightly_active',
                      'moderately_active',
                      'very_active',
                    ],
                  },
                  dailyGoal: { type: 'integer' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'User updated' },
        },
      },
    },
    '/api/food-logs': {
      get: {
        tags: ['Food Logs'],
        summary: 'List food logs',
        description: 'Returns meal entries for the current user or all users.',
        responses: {
          '200': {
            description: 'Food log list',
          },
        },
      },
      post: {
        tags: ['Food Logs'],
        summary: 'Create food log',
        description:
          'Creates a meal log entry with nutrition totals and optional meal image.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['userId', 'mealType', 'totalCal'],
                properties: {
                  userId: { type: 'string' },
                  mealType: {
                    type: 'string',
                    enum: ['breakfast', 'lunch', 'dinner', 'snack'],
                  },
                  totalCal: { type: 'integer' },
                  imageUrl: { type: 'string', format: 'uri', nullable: true },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Food log created' },
        },
      },
    },
    '/api/food-logs/{id}': {
      get: {
        tags: ['Food Logs'],
        summary: 'Get food log',
        description:
          'Returns a single food log with its associated food items.',
        parameters: [
          {
            in: 'path',
            name: 'id',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': { description: 'Food log data' },
          '404': { description: 'Food log not found' },
        },
      },
      delete: {
        tags: ['Food Logs'],
        summary: 'Delete food log',
        description: 'Deletes a meal log and its related food items.',
        parameters: [
          {
            in: 'path',
            name: 'id',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': { description: 'Food log deleted' },
        },
      },
    },
    '/api/foods': {
      post: {
        tags: ['Food Logs'],
        summary: 'Create food item',
        description: 'Creates a food entry belonging to a specific meal log.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: [
                  'foodLogId',
                  'name',
                  'calories',
                  'protein',
                  'carbs',
                  'fats',
                  'weightG',
                ],
                properties: {
                  foodLogId: { type: 'string' },
                  name: { type: 'string' },
                  calories: { type: 'integer' },
                  protein: { type: 'number' },
                  carbs: { type: 'number' },
                  fats: { type: 'number' },
                  weightG: { type: 'number' },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Food item created' },
        },
      },
    },
    '/api/water-logs': {
      get: {
        tags: ['Water Logs'],
        summary: 'List water logs',
        description: 'Returns the hydration logs for a user.',
        responses: {
          '200': { description: 'Water log list' },
        },
      },
      post: {
        tags: ['Water Logs'],
        summary: 'Create water log',
        description: 'Records the amount of water consumed by the user.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['userId', 'amountMl'],
                properties: {
                  userId: { type: 'string' },
                  amountMl: { type: 'integer', minimum: 1 },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Water log created' },
        },
      },
    },
    '/api/recommendations': {
      get: {
        tags: ['Users'],
        summary: 'Recommend food plan',
        description:
          'Generates a calorie and food recommendation based on the user profile and goals.',
        parameters: [
          {
            in: 'query',
            name: 'userId',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': {
            description: 'Food recommendation output',
          },
        },
      },
    },
  },
};

export const swaggerJson = JSON.stringify(swaggerSpec, null, 2);
