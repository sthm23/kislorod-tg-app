# Changelog

All notable changes to the Kislorod Mini App project will be documented in this file.

---

## [1.1.0] - 2026-08-23

### 🗑️ Removed (Breaking Changes)

- **Removed mock data system**
  - Deleted `src/services/mock.data.ts`
  - Removed `VITE_USE_MOCK` environment variable
  - Removed all mock/real API switching logic
  - Application now works only with real backend API

### ✨ Added

- Full integration with Kislorod Backend API
- Telegram WebApp authentication via `initData`
- React hooks for convenient API usage:
  - `useOrders()` - manage orders list
  - `useOrder(id)` - manage single order
  - `useReport()` - get reports data
- TypeScript types for all API endpoints
- Comprehensive documentation:
  - `README_API.md` - main integration guide
  - `BACKEND_INTEGRATION.md` - quick start
  - `API_INTEGRATION.md` - full API docs
  - `EXAMPLES.md` - code examples

### 🔧 Changed

- **Order status format changed to UPPERCASE**
  - Old: `'active' | 'reserved' | 'closed'`
  - New: `'ACTIVE' | 'RESERVED' | 'CLOSED'`
- **Added `userId` field to Order interface**
- **API methods now return data directly**
  - Old: `response.data.orders`
  - New: `apiService.getMyOrders()` returns `Order[]`
- **Updated error handling**
  - Old: `if (response.error)`
  - New: `try/catch` with exceptions
- **Updated all pages for new API format**
  - OrdersPage - uses `getMyOrders()`
  - OrderDetailPage - updated status handling
  - OrderFormPage - adds `status: 'ACTIVE'` on create
  - ReportsPage - updated error handling

### 📚 Documentation

- Created comprehensive documentation suite
- Added troubleshooting guides
- Added code examples for all API methods

### 🐛 Fixed

- TypeScript types for Telegram WebApp
- Proper error handling across all pages
- Status color mapping for uppercase values

---

## [1.0.0] - 2026-08-21

### ✨ Added

- Initial release
- Basic Telegram Mini App structure
- Mock data system for development
- Orders management (CRUD)
- Reports page with statistics
- Telegram UI components integration

---

## Legend

- 🗑️ **Removed** - Deleted features
- ✨ **Added** - New features
- 🔧 **Changed** - Changed features
- 📚 **Documentation** - Documentation changes
- 🐛 **Fixed** - Bug fixes
- ⚠️ **Breaking** - Breaking changes

---

**Format:** [Semantic Versioning](https://semver.org/)
