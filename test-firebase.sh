#!/usr/bin/env bash
# Cross-platform wrapper for running the Firebase test.
# If bash is available, run the original checks. On Windows, call the PowerShell test script.

set -euo pipefail

echo "🔎 تشغيل اختبار التكامل (Cross-platform)"

# Detect platform: if running on Windows PowerShell environment, forward to the PS1 script
if [ -n "${WINDIR:-}" ] || command -v powershell >/dev/null 2>&1 || command -v pwsh >/dev/null 2>&1; then
    echo "ℹ️ بيئة Windows أو PowerShell مكتشفة — تشغيل test-firebase.ps1"
    # Prefer pwsh if available (PowerShell Core), otherwise use powershell
    if command -v pwsh >/dev/null 2>&1; then
        pwsh -NoProfile -ExecutionPolicy Bypass -File "$(dirname "$0")/test-firebase.ps1"
        exit $?
    elif command -v powershell >/dev/null 2>&1; then
        powershell -NoProfile -ExecutionPolicy Bypass -File "$(dirname "$0")/test-firebase.ps1"
        exit $?
    fi
fi

echo "🧪 بدء الاختبار (Unix shell)..."
echo ""

# 1. التحقق من وجود الملفات
echo "1️⃣ التحقق من الملفات..."
files=(
    "assets/js/firebase-config.js"
    "assets/js/firebase-auth.js"
    "assets/js/firebase-plots.js"
    "assets/js/firebase-pump.js"
    "assets/js/firebase-fertilizers.js"
    "assets/js/firebase-analytics.js"
    "index.html"
    "pages/Home.html"
    "pages/admin.html"
)

for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file"
    else
        echo "❌ $file - مفقود!"
    fi
done

echo ""

# 2. التحقق من محتوى الملفات
echo "2️⃣ التحقق من محتوى الملفات..."

if grep -q "firebase-config" assets/js/firebase-auth.js 2>/dev/null; then
    echo "✅ firebase-auth.js يستورد firebase-config"
else
    echo "❌ firebase-auth.js لا يستورد firebase-config"
fi

if grep -q "firebase-plots" pages/admin.html 2>/dev/null; then
    echo "✅ admin.html يستورد firebase-plots"
else
    echo "⚠️ admin.html قد لا يستورد firebase-plots صحيحاً"
fi

if grep -q "handleLoginFirebase" index.html 2>/dev/null; then
    echo "✅ index.html يستخدم handleLoginFirebase"
else
    echo "❌ index.html لا يستخدم handleLoginFirebase"
fi

echo ""

# 3. إحصائيات الملفات (ملفات قد لا تكون موجودة)
echo "3️⃣ إحصائيات الملفات..."
if [ -f assets/js/firebase-config.js ]; then wc -l < assets/js/firebase-config.js | awk '{print "عدد أسطر firebase-config.js: " $1}'; fi
if [ -f assets/js/firebase-auth.js ]; then wc -l < assets/js/firebase-auth.js | awk '{print "عدد أسطر firebase-auth.js: " $1}'; fi
if [ -f assets/js/firebase-plots.js ]; then wc -l < assets/js/firebase-plots.js | awk '{print "عدد أسطر firebase-plots.js: " $1}'; fi
if [ -f assets/js/firebase-pump.js ]; then wc -l < assets/js/firebase-pump.js | awk '{print "عدد أسطر firebase-pump.js: " $1}'; fi
if [ -f assets/js/firebase-fertilizers.js ]; then wc -l < assets/js/firebase-fertilizers.js | awk '{print "عدد أسطر firebase-fertilizers.js: " $1}'; fi
if [ -f assets/js/firebase-analytics.js ]; then wc -l < assets/js/firebase-analytics.js | awk '{print "عدد أسطر firebase-analytics.js: " $1}'; fi

echo ""
echo "✅ انتهى الاختبار!"
echo ""
echo "🚀 للتشغيل محلياً استخدم:"
echo "python -m http.server 8000"
echo ""
echo "ثم افتح المتصفح:"
echo "http://localhost:8000"
