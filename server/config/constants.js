module.exports = {
  jwtSecret: process.env.JWT_SECRET,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
  jwtExpire: process.env.JWT_EXPIRE || '15m',
  jwtRefreshExpire: process.env.JWT_REFRESH_EXPIRE || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  roles: ['user', 'investor', 'admin'],
  ideaCategories: [
    'fintech', 'healthtech', 'edtech', 'ecommerce', 'ai-ml',
    'saas', 'social', 'sustainability', 'logistics', 'other',
  ],
  ideaStatuses: [
    'draft', 'submitted', 'under-review', 'validated',
    'in-progress', 'launched', 'archived',
  ],
  pagination: {
    defaultPage: 1,
    defaultLimit: 12,
    maxLimit: 50,
  },
};
