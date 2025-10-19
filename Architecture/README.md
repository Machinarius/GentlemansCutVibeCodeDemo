# Architecture Documentation - The Gentleman's Cut

## 📋 Documentation Overview

This directory contains comprehensive architectural and implementation documentation for "The Gentleman's Cut" barbershop booking system - a conversational AI-powered application built with Next.js, React, and TypeScript.

---

## 🗂️ Document Structure

### 1. **Overview.md** - Start Here! 🎯
**Purpose**: High-level architectural overview and key decisions  
**Read this if**: You want to understand the system architecture, technology choices, and overall design philosophy  
**Contains**:
- System architecture diagram
- Technology stack justifications
- Architectural principles
- Business rules summary
- Risk assessment

---

### 2. **QuickStart.md** - Getting Started 🚀
**Purpose**: Step-by-step guide to set up and run the application  
**Read this if**: You're ready to start building and want clear setup instructions  
**Contains**:
- Prerequisites checklist
- Initial setup commands
- Environment configuration
- Development workflow
- Troubleshooting tips

---

### 3. **ImplementationGuide.md** - Core Implementation 💻
**Purpose**: Detailed technical implementation guide with code examples  
**Read this if**: You're implementing the backend services, API routes, and business logic  
**Contains**:
- Complete project structure
- Database schema (Prisma)
- Repository layer implementations
- Service layer implementations
- API route handlers
- AI integration setup
- Constants and configuration

**This is the most comprehensive document** (~38KB) with full code examples.

---

### 4. **FrontendGuide.md** - UI Components 🎨
**Purpose**: Frontend component architecture and implementation  
**Read this if**: You're building the React components and user interface  
**Contains**:
- Component architecture
- Page component implementations
- Reusable UI components
- State management patterns
- Styling with Tailwind CSS
- Responsive design guidelines
- Accessibility considerations

---

### 5. **DataModel.md** - Database Design 🗄️
**Purpose**: Detailed database schema and data relationships  
**Read this if**: You need to understand the data model, relationships, or queries  
**Contains**:
- Entity-relationship diagram
- Table schemas
- Data types and enums
- Validation rules
- Sample data
- Common query patterns
- Performance considerations

---

### 6. **APIReference.md** - API Documentation 📡
**Purpose**: Complete REST API endpoint reference  
**Read this if**: You're integrating with the API or testing endpoints  
**Contains**:
- All API endpoints
- Request/response formats
- Query parameters
- Error codes and handling
- Example curl commands
- Testing endpoints

---

## 🛣️ Recommended Reading Path

### For New Developers
```
1. Overview.md (20 min)
   └─> Understand the big picture

2. QuickStart.md (30 min)
   └─> Set up your environment

3. ImplementationGuide.md (2-3 hours)
   └─> Implement backend services

4. FrontendGuide.md (1-2 hours)
   └─> Build UI components

5. APIReference.md (reference)
   └─> Test and integrate
```

### For Backend Developers
```
1. Overview.md
2. DataModel.md
3. ImplementationGuide.md
4. APIReference.md
```

### For Frontend Developers
```
1. Overview.md
2. APIReference.md
3. FrontendGuide.md
```

### For Architects/Reviewers
```
1. Overview.md
2. DataModel.md
3. Skim ImplementationGuide.md for patterns
```

---

## 🎯 Quick Reference

### Key Technologies
- **Framework**: Next.js 14+ (App Router)
- **Frontend**: React 18+ with TypeScript
- **Database**: PostgreSQL 14+ with Prisma ORM
- **AI**: OpenAI GPT-4 for conversational interface
- **Styling**: Tailwind CSS
- **Validation**: Zod

### Key Features
- ✅ Conversational AI booking with Reggie Trimsworth
- ✅ Real-time availability checking
- ✅ Smart barber workload balancing
- ✅ Public booking calendar
- ✅ Dummy payment processing
- ✅ British Racing Green + Lime design theme

### Important Business Rules
- 🕐 Minimum 2-hour advance booking required
- 📅 Mon-Fri: 9 AM - 7 PM (lunch break 12-1 PM)
- 📅 Sat-Sun: 9 AM - 1 PM
- ⏱️ All services are 1 hour duration
- 👥 5 barbers with equal skills but different personalities

---

## 📁 Project Context

This documentation is part of a larger project structure:

```
AIDevTraining/
├── Agents/
│   └── Architect.md              # Architect persona definition
├── Specifications/
│   ├── ProductDescription.md     # Product requirements
│   ├── UserStories.md            # User stories
│   ├── BarberProfiles.md         # Barber personas
│   ├── ConversationFlow.md       # Reggie's conversation patterns
│   └── RequirementsSummary.md    # Complete requirements
└── Architecture/                  # 👈 You are here
    ├── README.md                  # This file
    ├── Overview.md
    ├── QuickStart.md
    ├── ImplementationGuide.md
    ├── FrontendGuide.md
    ├── DataModel.md
    └── APIReference.md
```

**Always refer back to `/Specifications` for requirements clarification.**

---

## 🏗️ Architecture Principles

This implementation follows these core principles:

### 1. **Three-Layer Architecture**
```
Routes (Thin) → Services (Business Logic) → Repositories (Data Access)
```

### 2. **Type Safety First**
- TypeScript strict mode
- Zod runtime validation
- Prisma type-safe queries

### 3. **Separation of Concerns**
- Clear responsibility boundaries
- Independent testability
- Easy maintenance

### 4. **AI-First Design**
- OpenAI Function Calling pattern
- Personality-driven responses
- Structured data extraction

---

## 🚀 Getting Started Checklist

Before you begin implementation:

- [ ] Read **Overview.md** completely
- [ ] Review **Specifications/** folder for requirements
- [ ] Follow **QuickStart.md** setup steps
- [ ] Install all prerequisites (Node.js, PostgreSQL, etc.)
- [ ] Get OpenAI API key
- [ ] Set up development environment
- [ ] Read relevant implementation guides for your role

---

## 📊 Document Statistics

| Document | Size | Lines | Purpose |
|----------|------|-------|---------|
| Overview.md | 18KB | 450+ | Architecture overview |
| ImplementationGuide.md | 38KB | 900+ | Complete code guide |
| FrontendGuide.md | 20KB | 550+ | UI component guide |
| DataModel.md | 8.6KB | 230+ | Database schema |
| APIReference.md | 11KB | 380+ | API documentation |
| QuickStart.md | 11KB | 340+ | Setup instructions |
| **Total** | **~107KB** | **~2,850 lines** | Full implementation guide |

---

## 🎨 Design Theme

**Brand Colors:**
- **Primary**: British Racing Green (#004225)
- **Accent**: Lime Green (#BFFF00)
- **Inspiration**: British racing/automotive aesthetic

**Typography:**
- **Headings**: Playfair Display (serif)
- **Body**: Inter (sans-serif)

---

## 🧪 Testing Strategy

1. **Unit Tests**: Service layer business logic
2. **Integration Tests**: API routes end-to-end
3. **E2E Tests**: Complete booking flows
4. **Manual Testing**: AI conversation quality

---

## 🔧 Development Tools

- **Database GUI**: Prisma Studio (`npx prisma studio`)
- **API Testing**: Postman, curl, or Thunder Client
- **Code Quality**: ESLint, TypeScript compiler
- **Version Control**: Git

---

## 📞 Support & Questions

If you have questions:

1. **Requirements questions** → Check `/Specifications` folder
2. **Setup issues** → See QuickStart.md troubleshooting
3. **Implementation questions** → Reference ImplementationGuide.md
4. **API questions** → Check APIReference.md
5. **Design questions** → See FrontendGuide.md

---

## 🎯 Success Criteria

Your implementation is complete when:

- ✅ Users can book appointments through chat interface
- ✅ Reggie maintains personality throughout conversation
- ✅ 2-hour minimum booking rule is enforced
- ✅ Alternative suggestions provided for rejected bookings
- ✅ Calendar displays all bookings correctly
- ✅ Payment processing works (dummy mode)
- ✅ All business rules are enforced
- ✅ UI matches design theme
- ✅ Application is responsive and accessible

---

## 📝 Notes for Implementers

### Critical Implementation Details

1. **Reggie's Personality**: Review `Specifications/ConversationFlow.md` thoroughly
2. **Business Hours**: Implement lunch break logic correctly (Mon-Fri only)
3. **Workload Balancing**: Always suggest least busy barber
4. **Error Handling**: Maintain Reggie's character even in errors
5. **2-Hour Rule**: Enforce strictly but offer helpful alternatives

### Common Pitfalls to Avoid

- ❌ Don't put business logic in routes
- ❌ Don't put database queries in services
- ❌ Don't use `any` type unnecessarily
- ❌ Don't forget to validate input
- ❌ Don't hardcode configuration values

### Best Practices

- ✅ Use TypeScript strict mode
- ✅ Validate all inputs with Zod
- ✅ Keep routes thin
- ✅ Write descriptive error messages
- ✅ Add loading states
- ✅ Test edge cases
- ✅ Comment complex logic only

---

## 🚀 Ready to Build?

**Start with**: `QuickStart.md`

Then dive into `ImplementationGuide.md` and `FrontendGuide.md` based on your role.

Good luck, and remember: **Keep it simple, keep it clean, keep it type-safe!** 🎯

---

*Last Updated: October 19, 2025*  
*Version: 1.0*  
*Target Platform: Next.js 14+ on Clean Starter Template*
