#!/bin/bash
# i18n Voice Skill - Generate Translation Files
# Creates English and Urdu translation file templates (generic, app-agnostic)

set -e

echo "📝 Generating translation file templates..."

# Create locale directories if they don't exist
mkdir -p public/locales/en
mkdir -p public/locales/ur

# Generate English translations (generic template)
echo "🇺🇸 Creating English translations..."
cat > public/locales/en/common.json << 'EOF'
{
  "app": {
    "title": "{{APP_TITLE}}",
    "description": "{{APP_DESCRIPTION}}"
  },
  "nav": {
    "home": "Home",
    "dashboard": "Dashboard",
    "settings": "Settings",
    "profile": "Profile",
    "logout": "Logout",
    "login": "Login",
    "signup": "Sign Up"
  },
  "actions": {
    "create": "Create",
    "add": "Add",
    "edit": "Edit",
    "delete": "Delete",
    "save": "Save",
    "cancel": "Cancel",
    "submit": "Submit",
    "confirm": "Confirm",
    "back": "Back",
    "next": "Next",
    "done": "Done",
    "clear": "Clear"
  },
  "status": {
    "all": "All",
    "active": "Active",
    "completed": "Completed",
    "pending": "Pending",
    "archived": "Archived"
  },
  "priority": {
    "label": "Priority",
    "low": "Low",
    "medium": "Medium",
    "high": "High"
  },
  "voice": {
    "button": "Voice Input",
    "listening": "Listening...",
    "start": "Click to speak",
    "stop": "Click to stop",
    "notSupported": "Voice recognition is not supported in this browser",
    "error": "Voice recognition error",
    "permissionDenied": "Microphone access denied",
    "commands": {
      "title": "Voice Commands",
      "create": "Create [item name]",
      "update": "Update [item name]",
      "delete": "Delete [item name]",
      "list": "Show all items",
      "switchLang": "Switch to Urdu",
      "help": "Help"
    },
    "feedback": {
      "created": "Created: {{name}}",
      "updated": "Updated: {{name}}",
      "deleted": "Deleted: {{name}}",
      "notFound": "Not found: {{name}}",
      "unknownCommand": "I didn't understand that command"
    }
  },
  "language": {
    "title": "Language",
    "english": "English",
    "urdu": "اردو (Urdu)",
    "switchTo": "Switch to {{language}}"
  },
  "common": {
    "loading": "Loading...",
    "error": "An error occurred",
    "retry": "Retry",
    "close": "Close",
    "yes": "Yes",
    "no": "No",
    "ok": "OK",
    "search": "Search",
    "searchPlaceholder": "Search...",
    "noResults": "No results found",
    "empty": "Nothing here yet",
    "itemsCount": "{{count}} item",
    "itemsCount_plural": "{{count}} items"
  },
  "errors": {
    "generic": "Something went wrong. Please try again.",
    "network": "Network error. Please check your connection.",
    "notFound": "Not found",
    "unauthorized": "Please log in to continue",
    "forbidden": "You don't have permission to do this",
    "validation": "Please check your input"
  },
  "accessibility": {
    "menu": "Menu",
    "closeMenu": "Close menu",
    "toggleTheme": "Toggle theme",
    "skipToContent": "Skip to content",
    "openInNewTab": "Opens in new tab"
  }
}
EOF

# Generate Urdu translations (generic template)
echo "🇵🇰 Creating Urdu translations..."
cat > public/locales/ur/common.json << 'EOF'
{
  "app": {
    "title": "{{APP_TITLE_UR}}",
    "description": "{{APP_DESCRIPTION_UR}}"
  },
  "nav": {
    "home": "گھر",
    "dashboard": "ڈیش بورڈ",
    "settings": "ترتیبات",
    "profile": "پروفائل",
    "logout": "لاگ آؤٹ",
    "login": "لاگ ان",
    "signup": "اکاؤنٹ بنائیں"
  },
  "actions": {
    "create": "بنائیں",
    "add": "شامل کریں",
    "edit": "ترمیم",
    "delete": "حذف کریں",
    "save": "محفوظ کریں",
    "cancel": "منسوخ",
    "submit": "جمع کرائیں",
    "confirm": "تصدیق",
    "back": "واپس",
    "next": "اگلا",
    "done": "مکمل",
    "clear": "صاف کریں"
  },
  "status": {
    "all": "سب",
    "active": "فعال",
    "completed": "مکمل شدہ",
    "pending": "زیر التواء",
    "archived": "محفوظ شدہ"
  },
  "priority": {
    "label": "ترجیح",
    "low": "کم",
    "medium": "درمیانی",
    "high": "زیادہ"
  },
  "voice": {
    "button": "آواز سے لکھیں",
    "listening": "سن رہا ہوں...",
    "start": "بولنے کے لیے دبائیں",
    "stop": "رکنے کے لیے دبائیں",
    "notSupported": "اس براؤزر میں آواز کی شناخت دستیاب نہیں",
    "error": "آواز کی شناخت میں خرابی",
    "permissionDenied": "مائیکروفون کی اجازت نہیں دی گئی",
    "commands": {
      "title": "آواز کے حکم",
      "create": "بنائیں [نام]",
      "update": "اپ ڈیٹ [نام]",
      "delete": "حذف [نام]",
      "list": "سب دکھائیں",
      "switchLang": "انگریزی میں بدلو",
      "help": "مدد"
    },
    "feedback": {
      "created": "بن گیا: {{name}}",
      "updated": "اپ ڈیٹ ہو گیا: {{name}}",
      "deleted": "حذف ہو گیا: {{name}}",
      "notFound": "نہیں ملا: {{name}}",
      "unknownCommand": "میں یہ حکم سمجھ نہیں سکا"
    }
  },
  "language": {
    "title": "زبان",
    "english": "English (انگریزی)",
    "urdu": "اردو",
    "switchTo": "{{language}} میں بدلیں"
  },
  "common": {
    "loading": "لوڈ ہو رہا ہے...",
    "error": "ایک خرابی ہو گئی",
    "retry": "دوبارہ کوشش کریں",
    "close": "بند کریں",
    "yes": "ہاں",
    "no": "نہیں",
    "ok": "ٹھیک ہے",
    "search": "تلاش",
    "searchPlaceholder": "تلاش کریں...",
    "noResults": "کوئی نتیجہ نہیں ملا",
    "empty": "یہاں ابھی کچھ نہیں",
    "itemsCount": "{{count}} آئٹم",
    "itemsCount_plural": "{{count}} آئٹمز"
  },
  "errors": {
    "generic": "کچھ غلط ہو گیا۔ براہ کرم دوبارہ کوشش کریں۔",
    "network": "نیٹ ورک کی خرابی۔ براہ کرم اپنا کنکشن چیک کریں۔",
    "notFound": "نہیں ملا",
    "unauthorized": "جاری رکھنے کے لیے لاگ ان کریں",
    "forbidden": "آپ کو یہ کرنے کی اجازت نہیں",
    "validation": "براہ کرم اپنا ان پٹ چیک کریں"
  },
  "accessibility": {
    "menu": "مینو",
    "closeMenu": "مینو بند کریں",
    "toggleTheme": "تھیم تبدیل کریں",
    "skipToContent": "مواد پر جائیں",
    "openInNewTab": "نئی ٹیب میں کھلے گا"
  }
}
EOF

echo "✅ Translation file templates created!"
echo ""
echo "Files created:"
echo "  - public/locales/en/common.json (English)"
echo "  - public/locales/ur/common.json (Urdu)"
echo ""
echo "⚠️  Replace placeholders with your app-specific values:"
echo "  - {{APP_TITLE}} / {{APP_TITLE_UR}}"
echo "  - {{APP_DESCRIPTION}} / {{APP_DESCRIPTION_UR}}"
echo ""
echo "📝 To add domain-specific translations, create additional namespace files:"
echo "  - public/locales/en/[namespace].json"
echo "  - public/locales/ur/[namespace].json"
echo ""
echo "Usage in components:"
echo "  import { useTranslation } from 'react-i18next'"
echo "  const { t } = useTranslation()"
echo "  <p>{t('actions.create')}</p>"
EOF
