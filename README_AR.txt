M CHAT — تسجيل دخول برقم الهاتف ومفتاح الدولة
================================================

التعديل:
- اختيار مفتاح الدولة من القائمة، ومصر (+20) محددة افتراضياً.
- إدخال رقم الهاتف المحلي.
- إرسال كود OTP عبر Firebase Phone Authentication.
- تأكيد الكود قبل إنشاء جلسة المستخدم.
- استعادة جلسة Firebase عند إعادة فتح الموقع.
- زر الإعدادات أصبح لتسجيل الخروج، ولا يسمح بتغيير رقم الحساب دون تحقق.

خطوات تفعيل SMS الحقيقي:
1) أنشئ مشروعاً في Firebase Console.
2) أضف تطبيق Web وانسخ firebaseConfig.
3) افتح app.js واستبدل القيم الوهمية في firebaseConfig ببيانات مشروعك:
   apiKey, authDomain, projectId, appId.
4) من Authentication > Sign-in method فعّل Phone.
5) من Authentication > Settings أضف الدومين الذي ستنشر عليه الموقع إلى Authorized domains.
6) اختبر أولاً بأرقام اختبار Firebase من Authentication > Phone numbers for testing.
7) انشر الموقع على HTTPS. Firebase سيستخدم reCAPTCHA للتحقق من طلب إرسال SMS.

مهم:
- لا يمكن إرسال SMS حقيقي قبل إدخال بيانات مشروع Firebase وتفعيل Phone provider.
- لا تضع Service Account أو مفاتيح خاصة في ملفات الواجهة.
- هذه الحزمة تربط تسجيل الدخول بـ Firebase Phone Auth فقط.
- واجهة المحادثات الموجودة ما زالت تجريبية ومحلية؛ الرسائل والجروبات لم تُربط بعد بـ Firestore، ولا يوجد تشفير طرف لطرف.
- ملف firestore.rules الحالي مغلق افتراضياً، وهذا آمن كبداية لكنه يمنع القراءة والكتابة حتى تصميم قواعد العضوية واختبارها.

التشغيل:
- افتح المجلد في استضافة محلية تدعم ES Modules أو انشره على HTTPS.
- لا تفتح index.html مباشرة عبر file:// لأن استيراد Firebase modules يحتاج خادماً.
