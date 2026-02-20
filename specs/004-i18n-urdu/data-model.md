# Data Model: Multi-Language Support (English & Urdu)

**Feature**: 004-i18n-urdu
**Date**: 2026-02-08
**Database**: PostgreSQL (Neon serverless)
**ORM**: SQLModel
**Extends**: [001-system-architecture/data-model.md](../001-system-architecture/data-model.md)

## Entity Overview

This feature adds a language preference field to the User entity and defines the structure for translation files.

## User Entity Extension

### Schema Addition

Add `language_preference` column to the existing User table:

```sql
ALTER TABLE users
ADD COLUMN language_preference VARCHAR(5) NOT NULL DEFAULT 'en';
```

### Updated Entity

```
┌─────────────────────────────────────┐
│              User                   │
├─────────────────────────────────────┤
│ PK  id: UUID                        │
│     email: VARCHAR(255) UNIQUE      │
│     password_hash: VARCHAR(255)     │
│     name: VARCHAR(100)              │
│     language_preference: VARCHAR(5) │ ← NEW
│     created_at: TIMESTAMP           │
└─────────────────────────────────────┘
```

### SQLModel Definition

```python
from sqlmodel import SQLModel, Field
from typing import Literal

LanguageCode = Literal['en', 'ur']

class User(SQLModel, table=True):
    __tablename__ = "users"

    # ... existing fields ...

    language_preference: str = Field(
        default="en",
        max_length=5,
        description="User's preferred UI language (en or ur)"
    )
```

## Language Preference Entity

### Validation Rules

| Field | Rule | Error Message |
|-------|------|---------------|
| `language_preference` | Must be 'en' or 'ur' | "Invalid language code" |
| `language_preference` | Max 5 chars | "Language code too long" |

### API Schemas

```python
class LanguagePreferenceUpdate(SQLModel):
    """Schema for updating language preference."""
    language: Literal['en', 'ur'] = Field(
        description="Language code (en or ur)"
    )

class LanguagePreferenceResponse(SQLModel):
    """Schema for language preference response."""
    language: str
    direction: Literal['ltr', 'rtl']
```

## Translation File Structure

### File Organization

```
public/locales/
├── en/
│   └── common.json
└── ur/
    └── common.json
```

### Translation Key Schema

```typescript
interface Translations {
  nav: {
    home: string
    tasks: string
    signIn: string
    signUp: string
    signOut: string
    settings: string
    language: string
  }
  tasks: {
    add: string
    title: string
    description: string
    complete: string
    incomplete: string
    delete: string
    edit: string
    save: string
    cancel: string
    empty: string
  }
  auth: {
    email: string
    password: string
    name: string
    signIn: string
    signUp: string
    createAccount: string
    alreadyHaveAccount: string
    dontHaveAccount: string
  }
  messages: {
    taskCreated: string
    taskUpdated: string
    taskDeleted: string
    confirmDelete: string
    error: string
    invalidCredentials: string
    emailExists: string
    fillRequired: string
  }
}
```

### English Translations (en/common.json)

```json
{
  "nav": {
    "home": "Home",
    "tasks": "Tasks",
    "signIn": "Sign In",
    "signUp": "Sign Up",
    "signOut": "Sign Out",
    "settings": "Settings",
    "language": "Language"
  },
  "tasks": {
    "add": "Add Task",
    "title": "Task Title",
    "description": "Task Description",
    "complete": "Complete",
    "incomplete": "Incomplete",
    "delete": "Delete",
    "edit": "Edit",
    "save": "Save",
    "cancel": "Cancel",
    "empty": "No tasks yet"
  },
  "auth": {
    "email": "Email",
    "password": "Password",
    "name": "Name",
    "signIn": "Sign In",
    "signUp": "Sign Up",
    "createAccount": "Create Account",
    "alreadyHaveAccount": "Already have an account?",
    "dontHaveAccount": "Don't have an account?"
  },
  "messages": {
    "taskCreated": "Task created successfully",
    "taskUpdated": "Task updated successfully",
    "taskDeleted": "Task deleted",
    "confirmDelete": "Are you sure?",
    "error": "Something went wrong",
    "invalidCredentials": "Invalid email or password",
    "emailExists": "Email already registered",
    "fillRequired": "Please fill all required fields"
  }
}
```

### Urdu Translations (ur/common.json)

```json
{
  "nav": {
    "home": "ہوم",
    "tasks": "کام",
    "signIn": "سائن ان",
    "signUp": "سائن اپ",
    "signOut": "سائن آؤٹ",
    "settings": "ترتیبات",
    "language": "زبان"
  },
  "tasks": {
    "add": "کام شامل کریں",
    "title": "کام کا عنوان",
    "description": "کام کی تفصیل",
    "complete": "مکمل",
    "incomplete": "نامکمل",
    "delete": "حذف کریں",
    "edit": "ترمیم",
    "save": "محفوظ کریں",
    "cancel": "منسوخ",
    "empty": "ابھی کوئی کام نہیں"
  },
  "auth": {
    "email": "ای میل",
    "password": "پاس ورڈ",
    "name": "نام",
    "signIn": "سائن ان",
    "signUp": "سائن اپ",
    "createAccount": "اکاؤنٹ بنائیں",
    "alreadyHaveAccount": "پہلے سے اکاؤنٹ ہے؟",
    "dontHaveAccount": "اکاؤنٹ نہیں ہے؟"
  },
  "messages": {
    "taskCreated": "کام کامیابی سے بنایا گیا",
    "taskUpdated": "کام کامیابی سے اپ ڈیٹ ہوا",
    "taskDeleted": "کام حذف ہو گیا",
    "confirmDelete": "کیا آپ کو یقین ہے؟",
    "error": "کچھ غلط ہو گیا",
    "invalidCredentials": "غلط ای میل یا پاس ورڈ",
    "emailExists": "ای میل پہلے سے رجسٹرڈ ہے",
    "fillRequired": "براہ کرم تمام ضروری فیلڈز بھریں"
  }
}
```

## Client-Side Storage

### localStorage Schema

```typescript
interface LocalStorageI18n {
  language: 'en' | 'ur'
}

// Key: 'language'
// Value: 'en' | 'ur'
```

### Cookie Schema

```
Name: i18next
Value: en | ur
Path: /
Max-Age: 31536000 (1 year)
SameSite: Lax
```

## State Transitions

### Language Switch Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    Language Switch Flow                       │
└──────────────────────────────────────────────────────────────┘

User clicks language selector
         │
         ▼
┌─────────────────┐
│  Update URL     │ → /en/tasks → /ur/tasks
│  (locale prefix)│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Update Cookie  │ → i18next=ur
│  + localStorage │ → language=ur
└────────┬────────┘
         │
         ▼
┌─────────────────┐     authenticated?
│  Sync to Server │ ──────────────────► API call to save
│  (if logged in) │                     preference
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Re-render UI   │ → All translations + RTL direction
│  (no page load) │
└─────────────────┘
```

### Direction State

```
Language = 'en' → Direction = 'ltr' → html dir="ltr"
Language = 'ur' → Direction = 'rtl' → html dir="rtl"
```

## Query Patterns

### Get User Language Preference

```sql
SELECT language_preference
FROM users
WHERE id = :user_id;
```

### Update User Language Preference

```sql
UPDATE users
SET language_preference = :language
WHERE id = :user_id
RETURNING language_preference;
```

## Migration

### Initial Migration

```sql
-- Add language_preference column
ALTER TABLE users
ADD COLUMN language_preference VARCHAR(5) NOT NULL DEFAULT 'en';

-- Add check constraint for valid values
ALTER TABLE users
ADD CONSTRAINT valid_language_preference
CHECK (language_preference IN ('en', 'ur'));
```

### Rollback

```sql
ALTER TABLE users
DROP CONSTRAINT valid_language_preference;

ALTER TABLE users
DROP COLUMN language_preference;
```

## Data Validation

### Translation Completeness Check

```typescript
// scripts/check-translations.ts
import en from '../public/locales/en/common.json'
import ur from '../public/locales/ur/common.json'

function getKeys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) =>
    typeof value === 'object'
      ? getKeys(value, `${prefix}${key}.`)
      : [`${prefix}${key}`]
  )
}

const enKeys = getKeys(en)
const urKeys = getKeys(ur)

const missing = enKeys.filter(k => !urKeys.includes(k))
if (missing.length > 0) {
  console.error('Missing Urdu translations:', missing)
  process.exit(1)
}
```
