# Bellesmo Coffee Shop

## التشغيل (محتاج Node.js 22.13 أو أحدث)

Terminal 1:

    cd back-end
    npm install
    npm run dev

Terminal 2:

    cd front-end
    npm install
    npm run dev

افتح العنوان اللي Vite هيطبعه (غالبًا http://localhost:5173).

## عمل حساب أدمن
سجّل حساب من الموقع، وبعدين:

    cd back-end
    npm run make-admin -- your@email.com

لوحة التحكم: /#/admin (أو من صفحة حسابك).

## قاعدة البيانات
- على جهازك: ملف SQLite في back-end/data/shop.db (من غير أي حساب).
- أونلاين: Turso.
- الجداول في back-end/src/schema.sql

## النشر على Vercel + Turso
1. اعمل حساب على https://turso.tech وأنشئ Database، وخد الـ URL (بيبدأ بـ libsql://) واعمل Token.
2. انسخ back-end/.env.turso.example لملف اسمه back-end/.env.turso وحط فيه القيمتين (متترفعش على GitHub).
3. جهّز الجداول مرة واحدة:

        cd back-end
        npm install
        npm run db:setup:online

4. ارفع المشروع كله على GitHub، وفي Vercel اعمل Import للـ repo. سيب Root Directory على جذر المشروع.
5. في Settings > Environment Variables ضيف TURSO_DATABASE_URL و TURSO_AUTH_TOKEN، وبعدين Deploy.
6. عشان تبقى أدمن: سجّل حساب من الموقع المنشور، وبعدين:

        cd back-end
        npm run make-admin:online -- your@email.com

## قبل النشر
- عدّل بيانات الفروع في back-end/src/setup.js (الموجود بيانات مؤقتة) قبل خطوة db:setup:online.
- الدفع عند الاستلام فقط.

## الاختبارات

    cd back-end
    npm test
