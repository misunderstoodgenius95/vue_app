# CLAUDE.md - AI Assistant Guide for vue_app

This document provides comprehensive guidance for AI assistants working on this Vue.js application.

## Project Overview

**Repository**: misunderstoodgenius95/vue_app
**Type**: Vue.js Application
**Status**: New project repository

## Table of Contents

1. [Project Structure](#project-structure)
2. [Development Workflow](#development-workflow)
3. [Code Conventions](#code-conventions)
4. [Testing Strategy](#testing-strategy)
5. [Common Commands](#common-commands)
6. [AI Assistant Guidelines](#ai-assistant-guidelines)
7. [Git Workflow](#git-workflow)

---

## Project Structure

Expected structure for a Vue.js application:

```
vue_app/
├── src/
│   ├── assets/          # Static assets (images, fonts, etc.)
│   ├── components/      # Reusable Vue components
│   ├── composables/     # Vue 3 composition API composables
│   ├── views/           # Page-level components/views
│   ├── router/          # Vue Router configuration
│   ├── store/           # State management (Pinia/Vuex)
│   ├── services/        # API services and external integrations
│   ├── utils/           # Utility functions
│   ├── types/           # TypeScript type definitions
│   ├── App.vue          # Root component
│   └── main.ts          # Application entry point
├── public/              # Public static files
├── tests/               # Test files
│   ├── unit/           # Unit tests
│   ├── e2e/            # End-to-end tests
│   └── integration/    # Integration tests
├── package.json         # Dependencies and scripts
├── vite.config.ts       # Vite configuration (or vue.config.js)
├── tsconfig.json        # TypeScript configuration
└── README.md           # Project documentation
```

### Component Organization

- **components/**: Shared, reusable components
  - Use PascalCase for component filenames (e.g., `UserCard.vue`)
  - Group related components in subdirectories
  - Keep components focused and single-purpose

- **views/**: Page-level components
  - One view per route
  - Name after the route (e.g., `HomePage.vue`, `UserProfile.vue`)

- **composables/**: Reusable composition functions
  - Prefix with `use` (e.g., `useAuth.ts`, `useUserData.ts`)
  - Return reactive state and methods

---

## Development Workflow

### Initial Setup

```bash
# Install dependencies
npm install
# or
yarn install
# or
pnpm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Development Practices

1. **Component Development**:
   - Start with the smallest component first
   - Build components in isolation when possible
   - Use Composition API for Vue 3 projects
   - Leverage TypeScript for type safety

2. **State Management**:
   - Use Pinia for Vue 3 (recommended)
   - Keep store modules focused and organized
   - Use composables for local component state

3. **Routing**:
   - Define routes in `router/index.ts`
   - Use lazy loading for route components
   - Implement route guards for authentication

4. **API Integration**:
   - Centralize API calls in `services/` directory
   - Use axios or fetch with proper error handling
   - Implement request/response interceptors

---

## Code Conventions

### Vue Component Structure

```vue
<script setup lang="ts">
// 1. Imports
import { ref, computed, onMounted } from 'vue'
import type { User } from '@/types'

// 2. Props
interface Props {
  userId: string
  isActive?: boolean
}
const props = withDefaults(defineProps<Props>(), {
  isActive: true
})

// 3. Emits
const emit = defineEmits<{
  update: [user: User]
  delete: [id: string]
}>()

// 4. Reactive state
const user = ref<User | null>(null)
const loading = ref(false)

// 5. Computed properties
const displayName = computed(() => {
  return user.value ? `${user.value.firstName} ${user.value.lastName}` : ''
})

// 6. Methods
const fetchUser = async () => {
  loading.value = true
  try {
    // Fetch user logic
  } finally {
    loading.value = false
  }
}

// 7. Lifecycle hooks
onMounted(() => {
  fetchUser()
})
</script>

<template>
  <div class="user-component">
    <!-- Template content -->
  </div>
</template>

<style scoped>
/* Component-specific styles */
.user-component {
  /* Styles */
}
</style>
```

### TypeScript Guidelines

- **Use strict mode**: Enable strict TypeScript checking
- **Define interfaces**: Create clear type definitions in `types/`
- **Avoid `any`**: Use proper types or `unknown` instead
- **Generic types**: Use generics for reusable components and functions

### Naming Conventions

- **Components**: PascalCase (e.g., `UserProfile.vue`)
- **Composables**: camelCase with `use` prefix (e.g., `useAuth.ts`)
- **Files**: kebab-case for non-component files (e.g., `api-client.ts`)
- **Variables/Functions**: camelCase (e.g., `fetchUserData`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_BASE_URL`)
- **Types/Interfaces**: PascalCase (e.g., `User`, `ApiResponse`)

### Code Style

- **Indentation**: 2 spaces
- **Semicolons**: Use semicolons
- **Quotes**: Single quotes for strings (unless using template literals)
- **Line length**: 100 characters maximum
- **Comments**: Write clear comments for complex logic only

---

## Testing Strategy

### Unit Tests

- Test individual components in isolation
- Test composables and utility functions
- Use Vitest or Jest
- Aim for meaningful test coverage (70%+ for critical paths)

```typescript
// Example: tests/unit/UserCard.spec.ts
import { mount } from '@vue/test-utils'
import UserCard from '@/components/UserCard.vue'

describe('UserCard.vue', () => {
  it('renders user name correctly', () => {
    const wrapper = mount(UserCard, {
      props: {
        user: { name: 'John Doe', email: 'john@example.com' }
      }
    })
    expect(wrapper.text()).toContain('John Doe')
  })
})
```

### Integration Tests

- Test component interactions
- Test API service integrations
- Mock external dependencies

### E2E Tests

- Test critical user flows
- Use Cypress or Playwright
- Focus on happy paths and error scenarios

---

## Common Commands

### Development

```bash
npm run dev              # Start development server
npm run build            # Build for production
npm run preview          # Preview production build
npm run lint             # Run linter
npm run lint:fix         # Fix linting issues
npm run format           # Format code with Prettier
npm run type-check       # Run TypeScript type checking
```

### Testing

```bash
npm run test             # Run all tests
npm run test:unit        # Run unit tests
npm run test:e2e         # Run E2E tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Generate coverage report
```

### Git

```bash
git status              # Check current status
git add .               # Stage all changes
git commit -m "message" # Commit with message
git push -u origin <branch-name>  # Push to remote branch
```

---

## AI Assistant Guidelines

### When Working on This Project

1. **Read Before Writing**:
   - Always read existing files before making changes
   - Understand the current code structure and patterns
   - Follow existing conventions in the codebase

2. **Component Development**:
   - Prefer Composition API over Options API for Vue 3
   - Use `<script setup>` syntax for cleaner code
   - Keep components small and focused
   - Extract reusable logic into composables

3. **TypeScript Usage**:
   - Always use TypeScript for new files
   - Define proper types for props, emits, and state
   - Avoid using `any` type
   - Create shared types in `types/` directory

4. **State Management**:
   - Use local component state when possible
   - Use Pinia stores for global/shared state
   - Keep stores organized by domain (e.g., `userStore`, `authStore`)

5. **Styling**:
   - Use scoped styles in components
   - Consider CSS modules or utility frameworks (Tailwind)
   - Maintain consistent spacing and layout patterns

6. **Error Handling**:
   - Implement proper error boundaries
   - Provide user-friendly error messages
   - Log errors appropriately for debugging

7. **Performance**:
   - Use lazy loading for routes
   - Implement virtual scrolling for long lists
   - Optimize images and assets
   - Use `v-memo` and `v-once` where appropriate

8. **Accessibility**:
   - Use semantic HTML elements
   - Provide ARIA labels where needed
   - Ensure keyboard navigation works
   - Test with screen readers

9. **Security**:
   - Sanitize user input
   - Avoid XSS vulnerabilities
   - Use environment variables for sensitive data
   - Implement proper authentication/authorization

10. **Testing**:
    - Write tests for new features
    - Update tests when modifying existing features
    - Ensure tests pass before committing

### Common Tasks

#### Adding a New Component

1. Create component file in appropriate directory
2. Define props and emits with TypeScript
3. Implement component logic
4. Add styles (scoped)
5. Create unit tests
6. Update documentation if needed

#### Adding a New Route

1. Create view component in `views/`
2. Add route definition in `router/index.ts`
3. Update navigation if needed
4. Add route guards if authentication required

#### Adding API Integration

1. Create service file in `services/`
2. Define TypeScript interfaces for request/response
3. Implement API methods with error handling
4. Create unit tests with mocked responses
5. Use service in components or stores

#### Creating a Composable

1. Create file in `composables/` with `use` prefix
2. Define reactive state and methods
3. Return object with state and methods
4. Write unit tests
5. Document usage

---

## Git Workflow

### Branch Strategy

- **Feature branches**: `claude/feature-description-<session-id>`
- **Bug fixes**: `claude/fix-description-<session-id>`
- **Always develop on designated claude branches**

### Commit Messages

Follow conventional commit format:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples**:
```
feat(auth): add user login functionality
fix(cart): resolve item duplication issue
docs(readme): update setup instructions
test(user): add unit tests for UserProfile component
```

### Commit Workflow

1. Make changes and test locally
2. Stage relevant files: `git add <files>`
3. Review changes: `git diff --staged`
4. Commit with descriptive message
5. Push to designated branch: `git push -u origin <branch-name>`
6. Create pull request when ready

### Before Committing

- [ ] Code follows style guidelines
- [ ] All tests pass
- [ ] No console.log or debugging code
- [ ] TypeScript compiles without errors
- [ ] No linting errors
- [ ] Changes are focused and logical

---

## Dependencies & Package Management

### Key Dependencies (Expected)

- **Vue 3**: Progressive JavaScript framework
- **Vue Router**: Official router for Vue.js
- **Pinia**: State management library
- **TypeScript**: Static type checking
- **Vite**: Build tool and dev server

### Installing Dependencies

```bash
# Add a dependency
npm install <package-name>

# Add a dev dependency
npm install -D <package-name>

# Remove a dependency
npm uninstall <package-name>

# Update dependencies
npm update
```

### Version Control

- Lock file (`package-lock.json`) should be committed
- Keep dependencies up to date
- Review security advisories regularly

---

## Environment Variables

### Setup

Create `.env` files for different environments:

```bash
.env                # Default environment variables
.env.local          # Local overrides (git-ignored)
.env.development    # Development environment
.env.production     # Production environment
```

### Usage

```typescript
// Access environment variables
const apiUrl = import.meta.env.VITE_API_URL

// Type-safe env variables
interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_APP_TITLE: string
}
```

### Best Practices

- Prefix with `VITE_` for client-side access
- Never commit sensitive data in `.env` files
- Use `.env.local` for local development secrets
- Document required environment variables

---

## Build & Deployment

### Production Build

```bash
# Build for production
npm run build

# Output directory: dist/
```

### Build Optimization

- Enable minification
- Tree-shaking for unused code
- Code splitting for better caching
- Compress assets (images, fonts)

### Deployment Checklist

- [ ] All tests pass
- [ ] Build completes without errors
- [ ] Environment variables configured
- [ ] API endpoints point to production
- [ ] Error tracking enabled (e.g., Sentry)
- [ ] Performance monitoring configured
- [ ] Security headers configured

---

## Troubleshooting

### Common Issues

**Issue**: Build fails with TypeScript errors
**Solution**: Run `npm run type-check` to identify type issues

**Issue**: Components not updating in dev server
**Solution**: Clear Vite cache and restart dev server

**Issue**: Tests failing unexpectedly
**Solution**: Clear test cache, check for async issues

**Issue**: Import path not found
**Solution**: Check `tsconfig.json` path aliases, verify file exists

---

## Resources

### Vue.js Documentation
- [Vue 3 Official Docs](https://vuejs.org/)
- [Vue Router](https://router.vuejs.org/)
- [Pinia](https://pinia.vuejs.org/)

### Tools & Libraries
- [Vite](https://vitejs.dev/)
- [Vitest](https://vitest.dev/)
- [Vue Test Utils](https://test-utils.vuejs.org/)

### Best Practices
- [Vue.js Style Guide](https://vuejs.org/style-guide/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

---

## Changelog

### 2026-01-22
- Initial CLAUDE.md created for new vue_app repository
- Established project structure guidelines
- Defined code conventions and workflows
- Created comprehensive AI assistant guidelines

---

## Notes for Future Updates

When updating this document:
- Keep examples current with latest Vue.js practices
- Update dependency versions and recommendations
- Add project-specific patterns as they emerge
- Document common pitfalls and solutions
- Maintain clear, actionable guidance for AI assistants

---

*Last Updated: 2026-01-22*
*Repository: misunderstoodgenius95/vue_app*
*For questions or updates, refer to project maintainers*
